import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { settingsSchema } from "@/lib/validation";
import { error, json, parseJson, safeError } from "@/lib/api";

export async function GET() {
  try {
    const settings = await prisma.restaurantSettings.findUnique({ where: { id: "main" } });
    return json({ settings });
  } catch (cause) {
    return safeError(cause, "Unable to load settings");
  }
}

export async function PUT(request) {
  const auth = requireAuth(request, ["ADMIN"]);
  if (auth.error) return error(auth.error, auth.status);
  const parsed = settingsSchema.safeParse(await parseJson(request));
  if (!parsed.success) {
    return error("Invalid restaurant settings", 400, parsed.error.flatten());
  }
  try {
    const settings = await prisma.restaurantSettings.upsert({
      where: { id: "main" },
      update: parsed.data,
      create: { id: "main", ...parsed.data },
    });
    return json({ settings });
  } catch (cause) {
    return safeError(cause, "Unable to update settings");
  }
}
