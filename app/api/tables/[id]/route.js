import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { tableSchema } from "@/lib/validation";
import { error, json, parseJson, safeError } from "@/lib/api";

export async function PUT(request, context) {
  const auth = requireAuth(request, ["ADMIN"]);
  if (auth.error) return error(auth.error, auth.status);
  const { id } = await context.params;
  const parsed = tableSchema.safeParse(await parseJson(request));
  if (!parsed.success) return error("Invalid table", 400, parsed.error.flatten());
  try {
    const table = await prisma.restaurantTable.update({ where: { id }, data: parsed.data });
    return json({ table });
  } catch (cause) {
    return safeError(cause, "Unable to update table");
  }
}

export async function DELETE(request, context) {
  const auth = requireAuth(request, ["ADMIN"]);
  if (auth.error) return error(auth.error, auth.status);
  const { id } = await context.params;
  try {
    await prisma.restaurantTable.delete({ where: { id } });
    return json({ message: "Table deleted" });
  } catch (cause) {
    return safeError(cause, "Table cannot be deleted because it has reservations");
  }
}
