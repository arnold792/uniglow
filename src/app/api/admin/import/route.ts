import { NextResponse } from "next/server";
import { z } from "zod";
import { productSchema } from "@/lib/validation";
import {
  requireAdmin,
  sameOrigin,
  body,
  checkDb,
  fail,
  ApiError,
} from "@/lib/server";
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    const db = await requireAdmin(request);
    const rows = z
      .array(productSchema)
      .min(1)
      .max(200)
      .parse(await body(request));
    if (new Set(rows.map((r) => r.sku)).size !== rows.length)
      throw new ApiError("Each imported row needs a unique SKU.");
    const { data, error } = await db.rpc("import_products", { p_rows: rows });
    checkDb(error);
    return NextResponse.json({ imported: data });
  } catch (e) {
    return fail(e);
  }
}
