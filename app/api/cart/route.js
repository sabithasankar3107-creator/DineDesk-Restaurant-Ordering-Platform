import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { cartSchema } from "@/lib/validation";
import { error, json, parseJson, safeError } from "@/lib/api";

async function getCart(userId) {
  return prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: { foodItem: { include: { category: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
  });
}

export async function GET(request) {
  const auth = requireAuth(request, ["CUSTOMER"]);
  if (auth.error) return error(auth.error, auth.status);
  try {
    const cart = await getCart(auth.auth.sub);
    return json({ cart: cart || { items: [] } });
  } catch (cause) {
    return safeError(cause, "Unable to load cart");
  }
}

export async function POST(request) {
  const auth = requireAuth(request, ["CUSTOMER"]);
  if (auth.error) return error(auth.error, auth.status);
  const parsed = cartSchema.safeParse(await parseJson(request));
  if (!parsed.success) return error("Invalid cart item", 400, parsed.error.flatten());

  try {
    const food = await prisma.foodItem.findUnique({
      where: { id: parsed.data.foodItemId },
      select: { id: true, isAvailable: true },
    });
    if (!food?.isAvailable) return error("This item is currently unavailable", 409);

    const cart = await prisma.cart.upsert({
      where: { userId: auth.auth.sub },
      update: {},
      create: { userId: auth.auth.sub },
    });
    await prisma.cartItem.upsert({
      where: { cartId_foodItemId: { cartId: cart.id, foodItemId: food.id } },
      update: { quantity: { increment: parsed.data.quantity } },
      create: { cartId: cart.id, foodItemId: food.id, quantity: parsed.data.quantity },
    });
    return json({ cart: await getCart(auth.auth.sub) }, 201);
  } catch (cause) {
    return safeError(cause, "Unable to update cart");
  }
}

export async function PATCH(request) {
  const auth = requireAuth(request, ["CUSTOMER"]);
  if (auth.error) return error(auth.error, auth.status);
  const parsed = cartSchema.safeParse(await parseJson(request));
  if (!parsed.success) return error("Invalid cart item", 400, parsed.error.flatten());

  try {
    const cart = await prisma.cart.findUnique({ where: { userId: auth.auth.sub } });
    if (!cart) return error("Cart not found", 404);
    await prisma.cartItem.update({
      where: { cartId_foodItemId: { cartId: cart.id, foodItemId: parsed.data.foodItemId } },
      data: { quantity: parsed.data.quantity },
    });
    return json({ cart: await getCart(auth.auth.sub) });
  } catch (cause) {
    return safeError(cause, "Unable to update quantity");
  }
}

export async function DELETE(request) {
  const auth = requireAuth(request, ["CUSTOMER"]);
  if (auth.error) return error(auth.error, auth.status);
  const foodItemId = new URL(request.url).searchParams.get("foodItemId");
  if (!foodItemId) return error("foodItemId is required", 400);

  try {
    const cart = await prisma.cart.findUnique({ where: { userId: auth.auth.sub } });
    if (cart) {
      await prisma.cartItem.deleteMany({
        where: { cartId: cart.id, foodItemId },
      });
    }
    return json({ cart: await getCart(auth.auth.sub) });
  } catch (cause) {
    return safeError(cause, "Unable to remove item");
  }
}
