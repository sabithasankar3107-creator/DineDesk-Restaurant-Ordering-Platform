import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { error, json, parseJson, safeError } from "@/lib/api";

export async function PATCH(request, context) {
  const auth = requireAuth(request, ["ADMIN"]);
  if (auth.error) return error(auth.error, auth.status);
  const { id } = await context.params;
  const body = await parseJson(request);
  if (body?.role && !["CUSTOMER", "STAFF", "ADMIN"].includes(body.role)) {
    return error("Invalid role", 400);
  }
  try {
    const user = await prisma.user.update({
      where: { id },
      data: {
        ...(typeof body?.isActive === "boolean" ? { isActive: body.isActive } : {}),
        ...(body?.role ? { role: body.role } : {}),
      },
      select: { id: true, name: true, email: true, role: true, isActive: true },
    });
    return json({ user });
  } catch (cause) {
    return safeError(cause, "Unable to update user");
  }
}
