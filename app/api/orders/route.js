import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { orderSchema } from "@/lib/validation";
import { orderNumber, toNumber } from "@/lib/utils";
import { error, json, parseJson, safeError } from "@/lib/api";

export async function GET(request) {
  const auth = requireAuth(request, ["CUSTOMER", "STAFF", "ADMIN"]);
  if (auth.error) return error(auth.error, auth.status);
  try {
    const where = auth.auth.role === "CUSTOMER" ? { customerId: auth.auth.sub } : {};
    const orders = await prisma.order.findMany({
      where,
      include: {
        items: true,
        payment: true,
        customer: { select: { id: true, name: true, email: true, phone: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return json({ orders });
  } catch (cause) {
    return safeError(cause, "Unable to load orders");
  }
}

export async function POST(request) {
  const auth = requireAuth(request, ["CUSTOMER"]);
  if (auth.error) return error(auth.error, auth.status);
  const parsed = orderSchema.safeParse(await parseJson(request));
  if (!parsed.success) return error("Invalid order", 400, parsed.error.flatten());
  if (parsed.data.fulfillmentType === "DELIVERY" && !parsed.data.deliveryAddress) {
    return error("A delivery address is required", 400);
  }

  try {
    const order = await prisma.$transaction(async (tx) => {
      const cart = await tx.cart.findUnique({
        where: { userId: auth.auth.sub },
        include: {
          items: { include: { foodItem: true } },
        },
      });
      if (!cart?.items.length) throw new Error("CART_EMPTY");
      if (cart.items.some((item) => !item.foodItem.isAvailable)) {
        throw new Error("ITEM_UNAVAILABLE");
      }

      const settings = await tx.restaurantSettings.findUnique({ where: { id: "main" } });
      const subtotal = cart.items.reduce(
        (sum, item) => sum + Number(item.foodItem.price) * item.quantity,
        0
      );
      const deliveryFee =
        parsed.data.fulfillmentType === "DELIVERY" ? toNumber(settings?.deliveryFee) : 0;
      const total = subtotal + deliveryFee;
      const minimumOrder = toNumber(settings?.minimumOrder);
      if (subtotal < minimumOrder) throw new Error("MINIMUM_ORDER");

      const created = await tx.order.create({
        data: {
          orderNumber: orderNumber(),
          customerId: auth.auth.sub,
          fulfillmentType: parsed.data.fulfillmentType,
          deliveryAddress: parsed.data.deliveryAddress,
          notes: parsed.data.notes,
          subtotal,
          deliveryFee,
          total,
          items: {
            create: cart.items.map((item) => ({
              foodItemId: item.foodItemId,
              name: item.foodItem.name,
              price: item.foodItem.price,
              quantity: item.quantity,
            })),
          },
          payment: {
            create: {
              method: parsed.data.paymentMethod,
              amount: total,
              status: parsed.data.paymentMethod === "DEMO_ONLINE" ? "PAID" : "PENDING",
              transactionId:
                parsed.data.paymentMethod === "DEMO_ONLINE"
                  ? `DEMO-${Date.now()}`
                  : null,
            },
          },
        },
        include: { items: true, payment: true },
      });
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
      return created;
    });
    return json({ order }, 201);
  } catch (cause) {
    if (cause?.message === "CART_EMPTY") return error("Your cart is empty", 400);
    if (cause?.message === "ITEM_UNAVAILABLE") {
      return error("An item in your cart is no longer available", 409);
    }
    if (cause?.message === "MINIMUM_ORDER") {
      return error("Minimum order amount has not been reached", 400);
    }
    return safeError(cause, "Unable to place order");
  }
}
