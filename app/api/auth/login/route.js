import { prisma } from "@/lib/db";
import { signToken, verifyPassword } from "@/lib/auth";
import { loginSchema } from "@/lib/validation";
import { error, json, parseJson, safeError } from "@/lib/api";

export async function POST(request) {
  const body = await parseJson(request);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return error("Invalid login details", 400, parsed.error.flatten());
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email },
    });
    if (!user || !user.isActive || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
      return error("Email or password is incorrect", 401);
    }

    const publicUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
    return json({ token: signToken(publicUser), user: publicUser });
  } catch (cause) {
    return safeError(cause, "Login failed");
  }
}
