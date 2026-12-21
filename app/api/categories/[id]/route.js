import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { categorySchema } from "@/lib/validation";
import { slugify } from "@/lib/utils";
import { error, json, parseJson, safeError } from "@/lib/api";

export async function PUT(request, context) {
  const auth = requireAuth(request, ["ADMIN"]);
  if (auth.error) return error(auth.error, auth.status);
  const { id } = await context.params;
  const parsed = categorySchema.safeParse(await parseJson(request));
  if (!parsed.success) return error("Invalid category", 400, parsed.error.flatten());

  try {
    const category = await prisma.category.update({
      where: { id },
      data: { ...parsed.data, slug: slugify(parsed.data.name) },
    });
    return json({ category });
  } catch (cause) {
    return safeError(cause, "Unable to update category");
  }
}

export async function DELETE(request, context) {
  const auth = requireAuth(request, ["ADMIN"]);
  if (auth.error) return error(auth.error, auth.status);
  const { id } = await context.params;
  try {
    await prisma.category.delete({ where: { id } });
    return json({ message: "Category deleted" });
  } catch (cause) {
    return safeError(cause, "Category cannot be deleted because it contains items");
  }
}
