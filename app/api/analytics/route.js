import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { error, json, safeError } from "@/lib/api";

export async function GET(request) {
  const auth = requireAuth(request, ["ADMIN"]);
  if (auth.error) return error(auth.error, auth.status);

  try {
    const [
      totalOrders,
      totalCustomers,
      totalFoodItems,
      totalReservations,
      pendingOrders,
      completedOrders,
      revenue,
      recentOrders,
      recentReservations,
      orderStatuses,
      orderItems,
    ] = await Promise.all([
      prisma.order.count(),
      prisma.user.count({ where: { role: "CUSTOMER" } }),
      prisma.foodItem.count(),
      prisma.reservation.count(),
      prisma.order.count({ where: { status: "PENDING" } }),
      prisma.order.count({ where: { status: "DELIVERED" } }),
      prisma.order.aggregate({
        where: { status: { not: "CANCELLED" } },
        _sum: { total: true },
      }),
      prisma.order.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
        include: { customer: { select: { name: true } } },
      }),
      prisma.reservation.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
        include: {
          customer: { select: { name: true } },
          table: { select: { tableNumber: true } },
        },
      }),
      prisma.order.groupBy({
        by: ["status"],
        _count: { status: true },
      }),
      prisma.orderItem.groupBy({
        by: ["foodItemId", "name"],
        _sum: { quantity: true },
        orderBy: { _sum: { quantity: "desc" } },
        take: 5,
      }),
    ]);

    return json({
      stats: {
        totalOrders,
        totalCustomers,
        totalFoodItems,
        totalReservations,
        pendingOrders,
        completedOrders,
        totalRevenue: Number(revenue._sum.total || 0),
      },
      recentOrders,
      recentReservations,
      orderStatuses,
      popularItems: orderItems,
    });
  } catch (cause) {
    return safeError(cause, "Unable to load analytics");
  }
}
