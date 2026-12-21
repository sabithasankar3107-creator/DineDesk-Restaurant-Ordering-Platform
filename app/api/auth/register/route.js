import { prisma } from "@/lib/db";
import { hashPassword, signToken } from "@/lib/auth";
import { registerSchema } from "@/lib/validation";
import { error, json, parseJson, safeError } from "@/lib/api";

export async function POST(request) {
  const body = await parseJson(request);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return error("Please check your registration details", 400, parsed.error.flatten());
  }

  try {
    const existing = await prisma.user.findUnique({
      where: { email: parsed.data.email },
      select: { id: true },
    });
    if (existing) return error("An account already exists with this email", 409);

    const user = await prisma.user.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        phone: parsed.data.phone,
        passwordHash: await hashPassword(parsed.data.password),
        role: "CUSTOMER",
        customerProfile: { create: {} },
      },
      select: { id: true, name: true, email: true, role: true },
    });

    return json({ token: signToken(user), user }, 201);
  } catch (cause) {
    return safeError(cause, "Registration failed");
  }
}
