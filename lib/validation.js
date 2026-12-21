import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(8).max(72),
  phone: z.string().trim().max(24).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(1).max(72),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(500).optional(),
  isActive: z.boolean().optional(),
});

export const foodSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().min(5).max(1000),
  price: z.coerce.number().positive().max(100000),
  categoryId: z.string().min(1),
  imageUrl: z.union([z.string().url(), z.literal("")]).optional(),
  isAvailable: z.boolean().optional(),
  isVegetarian: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  offerPercent: z.coerce.number().int().min(0).max(90).optional(),
});

export const cartSchema = z.object({
  foodItemId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(20),
});

export const orderSchema = z.object({
  fulfillmentType: z.enum(["DELIVERY", "TAKEAWAY"]),
  deliveryAddress: z.string().trim().max(500).optional(),
  notes: z.string().trim().max(500).optional(),
  paymentMethod: z.enum(["CASH_ON_DELIVERY", "DEMO_ONLINE"]),
});

export const reservationSchema = z.object({
  tableId: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  guests: z.coerce.number().int().min(1).max(20),
  specialRequest: z.string().trim().max(500).optional(),
});

export const tableSchema = z.object({
  tableNumber: z.string().trim().min(1).max(20),
  capacity: z.coerce.number().int().min(1).max(30),
  location: z.string().trim().max(100).optional(),
  isActive: z.boolean().optional(),
});

export const staffSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(8).max(72),
  position: z.string().trim().max(80).optional(),
});

export const settingsSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.union([z.string().trim().max(24), z.literal("")]).optional(),
  email: z.union([z.string().trim().email(), z.literal("")]).optional(),
  address: z.union([z.string().trim().max(300), z.literal("")]).optional(),
  openingHours: z.union([z.string().trim().max(100), z.literal("")]).optional(),
  deliveryFee: z.coerce.number().min(0).max(10000),
  minimumOrder: z.coerce.number().min(0).max(100000),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.union([z.string().trim().max(24), z.literal("")]).optional(),
  address: z.union([z.string().trim().max(300), z.literal("")]).optional(),
  city: z.union([z.string().trim().max(100), z.literal("")]).optional(),
  postcode: z.union([z.string().trim().max(20), z.literal("")]).optional(),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().toLowerCase(),
  message: z.string().trim().min(5).max(1000),
});
