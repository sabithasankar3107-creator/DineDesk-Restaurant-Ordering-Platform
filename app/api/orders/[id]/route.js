import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { error, json, parseJson, safeError } from "@/lib/api";

const statuses = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "READY",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
];

export async function GET(request, context) {
  const auth = requireAuth(request, ["CUSTOMER", "STAFF", "ADMIN"]);
  if (auth.error) return error(auth.error, auth.status);
  const { id } = await context.params;
  try {
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        items: true,
        payment: true,
        customer: { select: { id: true, name: true, email: true, phone: true } },
      },
    });
    if (!order) return error("Order not found", 404);
    if (auth.auth.role === "CUSTOMER" && order.customerId !== auth.auth.sub) {
      return error("Order not found", 404);
    }
    return json({ order });
  } catch (cause) {
    return safeError(cause, "Unable to load order");
  }
}

export async function PATCH(request, context) {
  const auth = requireAuth(request, ["CUSTOMER", "STAFF", "ADMIN"]);
  if (auth.error) return error(auth.error, auth.status);
  const { id } = await context.params;
  const body = await parseJson(request);
  const status = body?.status;
  if (!statuses.includes(status)) return error("Invalid order status", 400);

  try {
    const existing = await prisma.order.findUnique({ where: { id } });
    if (!existing) return error("Order not found", 404);
    if (auth.auth.role === "CUSTOMER") {
      if (existing.customerId !== auth.auth.sub) return error("Order not found", 404);
      if (status !== "CANCELLED" || !["PENDING", "CONFIRMED"].includes(existing.status)) {
        return error("This order cannot be cancelled", 409);
      }
    }
    const order = await prisma.order.update({
      where: { id },
      data: { status },
      include: { items: true, payment: true },
    });
    return json({ order });
  } catch (cause) {
    return safeError(cause, "Unable to update order");
  }
}
