import { prisma } from "@/lib/db";
import { hashPassword, requireAuth } from "@/lib/auth";
import { staffSchema } from "@/lib/validation";
import { error, json, parseJson, safeError } from "@/lib/api";

export async function GET(request) {
  const auth = requireAuth(request, ["ADMIN"]);
  if (auth.error) return error(auth.error, auth.status);
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
        staffProfile: true,
        customerProfile: true,
      },
      orderBy: { createdAt: "desc" },
    });
    return json({ users });
  } catch (cause) {
    return safeError(cause, "Unable to load users");
  }
}

export async function POST(request) {
  const auth = requireAuth(request, ["ADMIN"]);
  if (auth.error) return error(auth.error, auth.status);
  const parsed = staffSchema.safeParse(await parseJson(request));
  if (!parsed.success) {
    return error("Invalid staff account", 400, parsed.error.flatten());
  }
  try {
    const user = await prisma.user.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        passwordHash: await hashPassword(parsed.data.password),
        role: "STAFF",
        staffProfile: { create: { position: parsed.data.position || "Kitchen Staff" } },
      },
      select: { id: true, name: true, email: true, role: true, staffProfile: true },
    });
    return json({ user }, 201);
  } catch (cause) {
    return safeError(cause, "Unable to create staff account");
  }
}
