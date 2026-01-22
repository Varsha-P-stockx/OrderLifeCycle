import cron  from "node-cron";
import {prisma} from "@/lib/prisma"
import { producer } from "@/lib/kafka";

export function startOrderDelay() {
  cron.schedule("*/1 * * * *", async () => {
    console.log("Running cron");

    const thirtyMinutesAgo = new Date(
      Date.now() - 5 * 60 * 1000
    );


    const orders = await prisma.order.findMany({

        where:{
            status:{
                notIn:["ORDER_COMPLETED","ORDER_SHIPPED","ORDER_CANCELLED"]
            },
            createdAT:{lt:thirtyMinutesAgo}
        }
    })

    if(orders.length === 0){
        console.log("No orders delayed")
    }
    await producer.connect();

    for (const order of orders) {
      await producer.send({
        topic: "order-events",
        messages: [
          {
            key: String(order.id),
            value: JSON.stringify({
              orderId: order.id,
              orderState: "ORDER_DELAYED",
              timestamp: new Date().toISOString(),
            }),
          },
        ],
      });
    }
    await producer.disconnect();

    return Response.json({
        message:"Order Delayed"
    })




}
  )
}
