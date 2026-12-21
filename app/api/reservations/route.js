import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { reservationSchema } from "@/lib/validation";
import { error, json, parseJson, safeError } from "@/lib/api";

function minutes(time) {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
}

export async function GET(request) {
  const auth = requireAuth(request, ["CUSTOMER", "ADMIN"]);
  if (auth.error) return error(auth.error, auth.status);
  try {
    const reservations = await prisma.reservation.findMany({
      where: auth.auth.role === "CUSTOMER" ? { customerId: auth.auth.sub } : {},
      include: {
        table: true,
        customer: { select: { id: true, name: true, email: true, phone: true } },
      },
      orderBy: [{ date: "desc" }, { time: "desc" }],
    });
    return json({ reservations });
  } catch (cause) {
    return safeError(cause, "Unable to load reservations");
  }
}

export async function POST(request) {
  const auth = requireAuth(request, ["CUSTOMER"]);
  if (auth.error) return error(auth.error, auth.status);
  const parsed = reservationSchema.safeParse(await parseJson(request));
  if (!parsed.success) return error("Invalid reservation", 400, parsed.error.flatten());

  try {
    const date = new Date(`${parsed.data.date}T00:00:00.000Z`);
    const table = await prisma.restaurantTable.findUnique({
      where: { id: parsed.data.tableId },
    });
    if (!table?.isActive) return error("This table is unavailable", 409);
    if (parsed.data.guests > table.capacity) {
      return error(`This table can seat up to ${table.capacity} guests`, 400);
    }

    const existing = await prisma.reservation.findMany({
      where: {
        tableId: table.id,
        date,
        status: { in: ["PENDING", "APPROVED"] },
      },
    });
    const start = minutes(parsed.data.time);
    const end = start + 120;
    const overlaps = existing.some((item) => {
      const existingStart = minutes(item.time);
      const existingEnd = existingStart + 120;
      return start < existingEnd && existingStart < end;
    });
    if (overlaps) return error("This table is already reserved for that time", 409);

    const reservation = await prisma.reservation.create({
      data: {
        customerId: auth.auth.sub,
        tableId: table.id,
        date,
        time: parsed.data.time,
        guests: parsed.data.guests,
        specialRequest: parsed.data.specialRequest,
      },
      include: { table: true },
    });
    return json({ reservation }, 201);
  } catch (cause) {
    return safeError(cause, "Unable to create reservation");
  }
}
