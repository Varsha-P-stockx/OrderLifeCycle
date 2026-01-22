export const runtime = "nodejs";

import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { error } from "console";

export async function POST(req: Request) {
  const { email, password } = await req.json();

  if (!email || !password) {
    return Response.json(
      { error: "Email or password required" },
      { status: 400 },
    );
  }

  const hashPswd = await bcrypt.hash(password, 10);

  try {
    const user = await prisma.user.create({
      data: {
        email,
        password: hashPswd,
      },
    });
    return Response.json({ id: user.id, email: user.email });
  } catch {
    return Response.json(
      {
        error: "user exits",
      },
      { status: 400 },
    );
  }
}
