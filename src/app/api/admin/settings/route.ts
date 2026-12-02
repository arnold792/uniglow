import { NextResponse } from "next/server";
import { settingsSchema } from "@/lib/validation";
import { normalizePhone } from "@/lib/commerce";
import { requireAdmin, sameOrigin, body, checkDb, fail } from "@/lib/server";
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    const db = await requireAdmin(request);
    const p = settingsSchema.parse(await body(request));
    p.whatsapp_number = normalizePhone(p.whatsapp_number);
    const { data, error } = await db.rpc("update_store_settings", { p });
    checkDb(error);
    return NextResponse.json(data);
  } catch (e) {
    return fail(e);
  }
}
