import { startConsumer } from "@/lib/consumer";



let started = false;

export async function GET() {
    if(!started){
        startConsumer();
        started=true;
    }

    return Response.json({
        status:"consumer started"
    })
    
}