import { producer } from "@/lib/kafka";
import { time } from "console";
import { Producer } from "kafkajs";

export async function GET() {
await producer.connect();
    


await producer.send({
    topic:"order-events",
    messages:[
        {
        key:"test",
        value:JSON.stringify({
            message:"hello kafka",
            time:new Date().toISOString()

        })
        }
    ]
})

await producer.disconnect();

return Response.json({
    status:"Message sent to kafka"
})


}