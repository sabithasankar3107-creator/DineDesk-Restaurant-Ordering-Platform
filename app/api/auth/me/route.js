import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { error, json, safeError } from "@/lib/api";

export async function GET(request) {
  const auth = requireAuth(request);
  if (auth.error) return error(auth.error, auth.status);

  try {
    const user = await prisma.user.findUnique({
      where: { id: auth.auth.sub },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        customerProfile: true,
        staffProfile: true,
      },
    });
    if (!user) return error("User not found", 404);
    return json({ user });
  } catch (cause) {
    return safeError(cause, "Unable to load profile");
  }
}
