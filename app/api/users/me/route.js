import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { profileSchema } from "@/lib/validation";
import { error, json, parseJson, safeError } from "@/lib/api";

export async function PATCH(request) {
  const auth = requireAuth(request, ["CUSTOMER"]);
  if (auth.error) return error(auth.error, auth.status);
  const parsed = profileSchema.safeParse(await parseJson(request));
  if (!parsed.success) {
    return error("Invalid profile", 400, parsed.error.flatten());
  }
  const body = parsed.data;
  try {
    const user = await prisma.user.update({
      where: { id: auth.auth.sub },
      data: {
        ...(body.name ? { name: body.name } : {}),
        ...(body.phone !== undefined ? { phone: body.phone } : {}),
        customerProfile: {
          upsert: {
            update: {
              ...(body.address !== undefined ? { address: body.address } : {}),
              ...(body.city !== undefined ? { city: body.city } : {}),
              ...(body.postcode !== undefined ? { postcode: body.postcode } : {}),
            },
            create: {
              address: body.address || null,
              city: body.city || null,
              postcode: body.postcode || null,
            },
          },
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        customerProfile: true,
      },
    });
    return json({ user });
  } catch (cause) {
    return safeError(cause, "Unable to update profile");
  }
}
