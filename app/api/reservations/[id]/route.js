import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { error, json, parseJson, safeError } from "@/lib/api";

export async function PATCH(request, context) {
  const auth = requireAuth(request, ["CUSTOMER", "ADMIN"]);
  if (auth.error) return error(auth.error, auth.status);
  const { id } = await context.params;
  const status = (await parseJson(request))?.status;

  if (auth.auth.role === "CUSTOMER" && status !== "CANCELLED") {
    return error("Customers can only cancel reservations", 403);
  }
  if (auth.auth.role === "ADMIN" && !["APPROVED", "REJECTED", "CANCELLED"].includes(status)) {
    return error("Invalid reservation status", 400);
  }

  try {
    const existing = await prisma.reservation.findUnique({ where: { id } });
    if (!existing) return error("Reservation not found", 404);
    if (auth.auth.role === "CUSTOMER" && existing.customerId !== auth.auth.sub) {
      return error("Reservation not found", 404);
    }
    if (auth.auth.role === "CUSTOMER" && existing.status === "CANCELLED") {
      return error("Reservation is already cancelled", 409);
    }
    const reservation = await prisma.reservation.update({
      where: { id },
      data: { status },
      include: { table: true },
    });
    return json({ reservation });
  } catch (cause) {
    return safeError(cause, "Unable to update reservation");
  }
}
