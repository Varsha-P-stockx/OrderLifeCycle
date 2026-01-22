
import { startOrderDelay } from "@/lib/orderDelay";



let started = false;

export async function GET() {
    if(!started){
        startOrderDelay()
        started=true;
    }

    return Response.json({
        status:"cron started"
    })
    
}