import { NextResponse } from "next/server";
import { posSchema } from "@/lib/validation";
import { compactCart } from "@/lib/commerce";
import { requireAdmin, sameOrigin, body, checkDb, fail } from "@/lib/server";
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    const db = await requireAdmin(request);
    const p = posSchema.parse(await body(request));
    const { data, error } = await db.rpc("create_pos_sale", {
      p_request_id: p.requestId,
      p_customer: p.customerName || "Walk-in customer",
      p_items: compactCart(p.items).map((line) => ({
        ...line,
        expectedPriceMinor: p.items.find((i) => i.productId === line.productId)!
          .expectedPriceMinor,
      })),
      p_payment: p.paymentMethod,
    });
    checkDb(error);
    return NextResponse.json(data);
  } catch (e) {
    return fail(e);
  }
}
