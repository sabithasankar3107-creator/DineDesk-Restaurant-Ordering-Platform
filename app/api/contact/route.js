import { prisma } from "@/lib/db";
import { contactSchema } from "@/lib/validation";
import { error, json, parseJson, safeError } from "@/lib/api";

export async function POST(request) {
  const parsed = contactSchema.safeParse(await parseJson(request));
  if (!parsed.success) {
    return error("Please check your contact details", 400, parsed.error.flatten());
  }
  try {
    await prisma.contactMessage.create({ data: parsed.data });
    return json({ message: "Your message has been sent." }, 201);
  } catch (cause) {
    return safeError(cause, "Unable to send your message");
  }
}
