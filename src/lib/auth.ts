import { verifyToken } from "./jwt";

export function getUserfromReq(req : Request): number | null {
    const authHeader = req.headers.get("Authorization");
    if(!authHeader) return null;

    const token=authHeader.split(" ")[1];
    if (!token) return null;

    try{
        const payload = verifyToken(token) as {userId : number};
        return payload.userId;

    }catch{
        return null;
    }
}