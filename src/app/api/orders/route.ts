import { getUserfromReq } from "@/lib/auth";
import { createOrder, getOrdersByUser } from "@/services/orders.services";
import { error } from "console";
import { headers } from "next/headers";
import { producer } from "@/lib/kafka";

export const runtime = "nodejs";


    

export async function POST(req: Request) {

// console.log("AUTH HEADER:",req.headers.get("authorization"))
  const userId = getUserfromReq(req);

  if (!userId) {
    return Response.json(
      {
        error: "UNAUTHORIZED",
      },
      {
        status: 401,
      },
    );
  }

  const { productId } = await req.json();

  if (!productId) {
    return Response.json(
      {
        error: "Product Id required",
      },
      { status: 400 },
    );
  }

  try {
    const order = await createOrder(userId, productId);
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
    if (e.message === "PRODUCT_NOT_FOUND") {
      return Response.json(
        {
          error: "Product not found",
        },
        {
          status: 404,
        },
      );
    }
    throw e;
  }
}

export async function GET(req: Request) {
  const userId = getUserfromReq(req);

  if (!userId) {
    return Response.json(
      {
        error: "UNATHORIZED",
      },
      {
        status: 401,
      },
    );
  }

  const orders = await getOrdersByUser(userId);
  return Response.json(orders);
}
