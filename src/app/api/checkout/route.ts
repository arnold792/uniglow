import { NextResponse } from "next/server";
import { createHmac } from "node:crypto";
import { checkoutSchema } from "@/lib/validation";
import { compactCart, normalizePhone, whatsappLink } from "@/lib/commerce";
import {
  serviceDb,
  publicDb,
  sameOrigin,
  body,
  checkDb,
  fail,
  ApiError,
} from "@/lib/server";
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    const input = checkoutSchema.parse(await body(request));
    const db = serviceDb();
    const { data: settings, error: se } = await publicDb()
      .from("store_settings")
      .select("*")
      .eq("id", 1)
      .single();
    checkDb(se);
    if (!settings)
      throw new ApiError("The shop is not ready to receive orders.", 503);
    // Hosting must overwrite x-forwarded-for; on Vercel prefer its trusted client IP header.
    const ip =
      (process.env.VERCEL
        ? request.headers.get("x-vercel-forwarded-for")
        : request.headers.get("x-forwarded-for")
      )
        ?.split(",")[0]
        .trim() || "unknown";
    const rateKey = createHmac(
      "sha256",
      process.env.RATE_LIMIT_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY!,
    )
      .update(ip)
      .digest("hex");
    const { data, error } = await db.rpc("place_online_order", {
      p_request_id: input.requestId,
      p_customer: input.customerName,
      p_phone: normalizePhone(input.phone),
      p_delivery: input.deliveryMethod,
      p_address: input.deliveryMethod === "pickup" ? "" : input.address,
      p_notes: input.notes,
      p_items: compactCart(input.items).map((line) => ({
        ...line,
        expectedPriceMinor: input.items.find(
          (i) => i.productId === line.productId,
        )!.expectedPriceMinor,
      })),
      p_rate_key: rateKey,
    });
    checkDb(error);
    return NextResponse.json(
      {
        order: data,
        whatsappUrl: whatsappLink(settings.whatsapp_number, data),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    return fail(e);
  }
}
