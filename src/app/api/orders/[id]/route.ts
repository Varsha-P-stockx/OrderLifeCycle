export const runtime = "nodejs";
import { getUserfromReq } from "@/lib/auth";
import { getOrderById, cancelOrder} from "@/services/orders.services";
import { producer } from "@/lib/kafka";
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = getUserfromReq(req);

  if (!userId) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;  // Await params first
    const order = await getOrderById(Number(id), userId);
    return Response.json(order);
  } catch (e: any) {

    console.error("Error getting order:", e);

    return Response.json({ error: "Order not found" }, { status: 404 });
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = getUserfromReq(req);

  if (!userId) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;  
    const order = await cancelOrder(Number(id), userId);

    await producer.connect();
    await producer.send({
      topic: "order-events",
      messages: [
        {
          key: `order-${order.id}`,
          value: JSON.stringify({
            orderId: order.id,
            orderState: order.status, 
            userId: order.userId,
            productId: order.productId,
            timestamp: new Date().toISOString(),
          }),
        },
      ],
    });
    await producer.disconnect();
    return Response.json(order);
  } catch (e: any) {
    if (e.message === "ORDER_ALREADY_CANCELLED") {
      return Response.json(
        { error: "Order already cancelled" },
        { status: 400 }
      );
    }
    return Response.json({ error: "Order not found" }, { status: 404 });
  }
}