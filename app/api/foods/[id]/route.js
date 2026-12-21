import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { foodSchema } from "@/lib/validation";
import { slugify } from "@/lib/utils";
import { error, json, parseJson, safeError } from "@/lib/api";

export async function GET(_request, context) {
  const { id } = await context.params;
  try {
    const item = await prisma.foodItem.findUnique({
      where: { id },
      include: { category: true },
    });
    if (!item) return error("Food item not found", 404);
    return json({ item });
  } catch (cause) {
    return safeError(cause, "Unable to load food item");
  }
}

export async function PUT(request, context) {
  const auth = requireAuth(request, ["ADMIN"]);
  if (auth.error) return error(auth.error, auth.status);
  const { id } = await context.params;
  const parsed = foodSchema.safeParse(await parseJson(request));
  if (!parsed.success) return error("Invalid food item", 400, parsed.error.flatten());

  try {
    const item = await prisma.foodItem.update({
      where: { id },
      data: { ...parsed.data, slug: slugify(parsed.data.name) },
      include: { category: true },
    });
    return json({ item });
  } catch (cause) {
    return safeError(cause, "Unable to update food item");
  }
}

export async function DELETE(request, context) {
  const auth = requireAuth(request, ["ADMIN"]);
  if (auth.error) return error(auth.error, auth.status);
  const { id } = await context.params;
  try {
    await prisma.foodItem.delete({ where: { id } });
    return json({ message: "Food item deleted" });
  } catch (cause) {
    return safeError(cause, "Food item cannot be deleted because it has order history");
  }
}
