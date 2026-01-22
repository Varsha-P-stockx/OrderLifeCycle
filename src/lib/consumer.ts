import { kafka } from "@/lib/kafka";  
import { prisma } from "@/lib/prisma";

const consumer = kafka.consumer({
    groupId: "order-group"
});

export async function startConsumer() {
    try {
       
        await consumer.connect();
        console.log("Consumer connected");
        
        await consumer.subscribe({
            topic: "order-events",
            fromBeginning: true,
        });
    

        await consumer.run({
            eachMessage: async ({ message }) => {
                if (!message.value) {
                    console.log("Received message with no value");
                    return;
                }

                try {
                    const event = JSON.parse(message.value.toString());
                    console.log("Kafka event received:", event);

                    await prisma.order.update({
                        where: { id: event.orderId },
                        data: { status: event.orderState }
                    });
                    
                    console.log(`Order ${event.orderId} updated to ${event.orderState}`);
                } catch (error) {
                    console.error("Error processing message:", error);
                }
            }
        });
        console.log("Consumer is running");
    } catch (error) {
        console.error("Failed to start consumer:", error);
        throw error;
    }
}