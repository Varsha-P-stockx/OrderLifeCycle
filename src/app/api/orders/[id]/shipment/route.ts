export const runtime = "nodejs";
import { getUserfromReq } from "@/lib/auth";
import { getOrderById, cancelOrder} from "@/services/orders.services";
import { producer } from "@/lib/kafka";
import { error } from "console";
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = getUserfromReq(req);

  if (!userId) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

    const { id } = await params; 
    const orderId=Number(id);

    if(isNaN(orderId)){
        return Response.json({
            error:"Invalid order id"
        },{
            status:400
        })
    }
    await producer.connect();
    await producer.send({
      topic: "order-events",
      messages: [
        {
          key: `Order-${String(orderId)}`,
          value: JSON.stringify({
            orderId: orderId,
            orderState: "ORDER_SHIPPED", 
        
            timestamp: new Date().toISOString(),
          }),
        },
      ],
    });
    await producer.disconnect();

    return Response.json({
        message:"Order shipped"
    })


   
  }
