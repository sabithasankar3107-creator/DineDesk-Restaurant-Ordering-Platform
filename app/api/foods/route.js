import { prisma } from "@/lib/db";
import { getAuth, requireAuth } from "@/lib/auth";
import { foodSchema } from "@/lib/validation";
import { slugify } from "@/lib/utils";
import { error, json, parseJson, safeError } from "@/lib/api";

export async function GET(request) {
  const auth = getAuth(request);
  const url = new URL(request.url);
  const category = url.searchParams.get("category");
  const search = url.searchParams.get("search");
  try {
    const items = await prisma.foodItem.findMany({
      where: {
        ...(auth?.role === "ADMIN" ? {} : { isAvailable: true }),
        ...(category ? { category: { slug: category } } : {}),
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: "insensitive" } },
                { description: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: { category: true },
      orderBy: [{ isFeatured: "desc" }, { name: "asc" }],
    });
    return json({ items });
  } catch (cause) {
    return safeError(cause, "Unable to load menu");
  }
}

export async function POST(request) {
  const auth = requireAuth(request, ["ADMIN"]);
  if (auth.error) return error(auth.error, auth.status);
  const parsed = foodSchema.safeParse(await parseJson(request));
  if (!parsed.success) return error("Invalid food item", 400, parsed.error.flatten());

  try {
    const item = await prisma.foodItem.create({
      data: {
        ...parsed.data,
        slug: slugify(parsed.data.name),
        price: parsed.data.price,
      },
      include: { category: true },
    });
    return json({ item }, 201);
  } catch (cause) {
    return safeError(cause, "Unable to create food item");
  }
}
