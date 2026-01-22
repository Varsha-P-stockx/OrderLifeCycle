import { signToken } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { error } from "console";
import { sign } from "crypto";

export async function POST(req: Request) {
  const { email, password } = await req.json();

  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    return Response.json(
      {
        error: "Invalid credentials",
      },
      { status: 401 },
    );
  }

  const pass = await bcrypt.compare(password, user.password);

  if (!pass) {
    return Response.json(
      {
        error: "Invalid password",
      },
      { status: 401 },
    );
  }

  const token = signToken({userId: user.id});

  return Response.json({token})
}
