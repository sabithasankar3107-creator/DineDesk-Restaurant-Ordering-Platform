import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { error, json, safeError } from "@/lib/api";

export async function GET(request) {
  const auth = requireAuth(request, ["CUSTOMER", "ADMIN"]);
  if (auth.error) return error(auth.error, auth.status);
  try {
    const payments = await prisma.payment.findMany({
      where:
        auth.auth.role === "CUSTOMER"
          ? { order: { customerId: auth.auth.sub } }
          : {},
      include: {
        order: {
          select: {
            id: true,
            orderNumber: true,
            customerId: true,
            createdAt: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    return json({ payments });
  } catch (cause) {
    return safeError(cause, "Unable to load payments");
  }
}
