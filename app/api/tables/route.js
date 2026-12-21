import { prisma } from "@/lib/db";
import { getAuth, requireAuth } from "@/lib/auth";
import { tableSchema } from "@/lib/validation";
import { error, json, parseJson, safeError } from "@/lib/api";

export async function GET(request) {
  const auth = getAuth(request);
  try {
    const tables = await prisma.restaurantTable.findMany({
      where: auth?.role === "ADMIN" ? {} : { isActive: true },
      orderBy: { tableNumber: "asc" },
    });
    return json({ tables });
  } catch (cause) {
    return safeError(cause, "Unable to load tables");
  }
}

export async function POST(request) {
  const auth = requireAuth(request, ["ADMIN"]);
  if (auth.error) return error(auth.error, auth.status);
  const parsed = tableSchema.safeParse(await parseJson(request));
  if (!parsed.success) return error("Invalid table", 400, parsed.error.flatten());
  try {
    const table = await prisma.restaurantTable.create({ data: parsed.data });
    return json({ table }, 201);
  } catch (cause) {
    return safeError(cause, "Unable to create table");
  }
}
