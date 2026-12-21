import { prisma } from "@/lib/db";
import { getAuth, requireAuth } from "@/lib/auth";
import { categorySchema } from "@/lib/validation";
import { slugify } from "@/lib/utils";
import { error, json, parseJson, safeError } from "@/lib/api";

export async function GET(request) {
  const auth = getAuth(request);
  try {
    const categories = await prisma.category.findMany({
      where: auth?.role === "ADMIN" ? {} : { isActive: true },
      orderBy: { name: "asc" },
      include: { _count: { select: { foodItems: true } } },
    });
    return json({ categories });
  } catch (cause) {
    return safeError(cause, "Unable to load categories");
  }
}

export async function POST(request) {
  const auth = requireAuth(request, ["ADMIN"]);
  if (auth.error) return error(auth.error, auth.status);
  const body = await parseJson(request);
  const parsed = categorySchema.safeParse(body);
  if (!parsed.success) return error("Invalid category", 400, parsed.error.flatten());

  try {
    const category = await prisma.category.create({
      data: { ...parsed.data, slug: slugify(parsed.data.name) },
    });
    return json({ category }, 201);
  } catch (cause) {
    return safeError(cause, "Unable to create category");
  }
}
