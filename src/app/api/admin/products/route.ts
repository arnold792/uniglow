import { NextResponse } from "next/server";
import { productSchema } from "@/lib/validation";
import { requireAdmin, sameOrigin, body, checkDb, fail } from "@/lib/server";
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    const db = await requireAdmin(request);
    const p = productSchema.parse(await body(request));
    const { data, error } = await db.rpc("save_product", { p });
    checkDb(error);
    return NextResponse.json(data);
  } catch (e) {
    return fail(e);
  }
}
