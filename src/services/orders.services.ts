import { prisma } from "@/lib/prisma";
import { error } from "console";


export async function createOrder(userId : number,productId: number) {
    const product = await prisma.product.findUnique({
        where: {id : productId}
    });

    if(!product){
        throw new Error("PRODUCT_NOT_FOUND");
    }

    return prisma.order.create({
        data :
        {
            userId,
            productId,
            status:"ORDER_CREATED",


        },
    });

    
}


export async function getOrdersByUser(userId:number) {
    return prisma.order.findMany({
        where:{userId},
        orderBy:{createdAT:"desc"}
    });
    
}


export async function getOrderById(orderId:number,userId:number) {
    const order = await prisma.order.findUnique({
        where:{id:orderId}
    })

    if(!order || order.userId !== userId){
        throw new Error("ORDER_NOT_FOUND")
    }

    return order;
    
}

export async function cancelOrder(orderId:number,userId:number) {

    const order = await prisma.order.findUnique({
        where:{id:orderId}
    })
    if(!order || order.userId !== userId){
        throw new Error("ORDER_NOT_FOUND")
    }
    if (order.status === "ORDER_CANCELLED"){
        throw new Error("ORDER_ALREADY_CANCELLED")
    }

    return prisma.order.update({
        where:{id:orderId},
        data:{
            status:"ORDER_CANCELLED"
        }

    })

    
}