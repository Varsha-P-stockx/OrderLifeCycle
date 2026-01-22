import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET!;
export function signToken(payload: { userId: Number }) {
  return jwt.sign(payload, SECRET, { expiresIn: "2h" });
}

export function verifyToken(token: string) {
  return jwt.verify(token, SECRET) as { userId: number };
}
