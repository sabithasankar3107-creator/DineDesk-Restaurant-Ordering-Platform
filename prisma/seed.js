import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});
const prisma = new PrismaClient({ adapter });

async function main() {
  const password = await bcrypt.hash("Password123!", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@dinedesk.test" },
    update: { passwordHash: password },
    create: {
      email: "admin@dinedesk.test",
      passwordHash: password,
      name: "DineDesk Admin",
      role: "ADMIN",
    },
  });

  const staff = await prisma.user.upsert({
    where: { email: "staff@dinedesk.test" },
    update: { passwordHash: password },
    create: {
      email: "staff@dinedesk.test",
      passwordHash: password,
      name: "Kitchen Lead",
      role: "STAFF",
      staffProfile: { create: { position: "Head Chef" } },
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: "customer@dinedesk.test" },
    update: { passwordHash: password },
    create: {
      email: "customer@dinedesk.test",
      passwordHash: password,
      name: "Aarav Sharma",
      phone: "+91 98765 43210",
      role: "CUSTOMER",
      customerProfile: {
        create: {
          address: "14 Park Street",
          city: "Mumbai",
          postcode: "400001",
        },
      },
    },
  });

  const categoryData = [
    ["Starters", "Small plates to begin your meal"],
    ["Main Course", "Rich curries and hearty favourites"],
    ["South Indian", "Authentic dosas and idlis"],
    ["North Indian", "Classic tandoor and curry dishes"],
    ["Chinese", "Wok-fresh Indo-Chinese dishes"],
    ["Desserts", "Sweet endings"],
    ["Beverages", "Fresh drinks and coolers"],
  ];

  const categories = {};
  for (const [name, description] of categoryData) {
    const slug = name.toLowerCase().replaceAll(" ", "-");
    categories[slug] = await prisma.category.upsert({
      where: { slug },
      update: {},
      create: { name, slug, description },
    });
  }

  const foodData = [
    ["Paneer Tikka", "Charred cottage cheese, peppers and aromatic spices", 249, "starters", true, true],
    ["Chicken 65", "Crisp fried chicken tossed with curry leaves", 289, "starters", false, true],
    ["Butter Chicken", "Tandoori chicken in a creamy tomato gravy", 379, "main-course", false, true],
    ["Dal Makhani", "Slow-cooked black lentils with butter", 269, "main-course", true, false],
    ["Masala Dosa", "Crisp rice crepe with spiced potato filling", 179, "south-indian", true, true],
    ["Idli Sambar", "Steamed rice cakes with lentil stew", 139, "south-indian", true, false],
    ["Tandoori Roti", "Clay oven baked whole-wheat bread", 59, "north-indian", true, false],
    ["Hakka Noodles", "Wok-tossed noodles with vegetables", 219, "chinese", true, false],
    ["Gulab Jamun", "Warm milk dumplings in rose syrup", 129, "desserts", true, false],
    ["Mango Lassi", "Chilled yogurt drink with Alphonso mango", 119, "beverages", true, false],
  ];

  for (const [name, description, price, categorySlug, isVegetarian, isFeatured] of foodData) {
    const slug = name.toLowerCase().replaceAll(" ", "-");
    await prisma.foodItem.upsert({
      where: { slug },
      update: {},
      create: {
        name,
        slug,
        description,
        price,
        categoryId: categories[categorySlug].id,
        isVegetarian,
        isFeatured,
        imageUrl: `https://images.unsplash.com/photo-${isVegetarian ? "1546069901-ba9599a7e63c" : "1565299624946-b28f40a0ae38"}?auto=format&fit=crop&w=900&q=80`,
      },
    });
  }

  await prisma.restaurantTable.upsert({
    where: { tableNumber: "T1" },
    update: {},
    create: { tableNumber: "T1", capacity: 2, location: "Window" },
  });
  await prisma.restaurantTable.upsert({
    where: { tableNumber: "T2" },
    update: {},
    create: { tableNumber: "T2", capacity: 4, location: "Main Hall" },
  });
  await prisma.restaurantTable.upsert({
    where: { tableNumber: "T3" },
    update: {},
    create: { tableNumber: "T3", capacity: 6, location: "Patio" },
  });

  await prisma.restaurantSettings.upsert({
    where: { id: "main" },
    update: {},
    create: {
      id: "main",
      name: "DineDesk",
      phone: "+91 22 5555 0123",
      email: "hello@dinedesk.test",
      address: "14 Park Street, Mumbai",
      openingHours: "11:00 AM - 11:30 PM",
      deliveryFee: 49,
      minimumOrder: 299,
    },
  });

  console.log({ admin: admin.email, staff: staff.email, customer: customer.email });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => prisma.$disconnect());
