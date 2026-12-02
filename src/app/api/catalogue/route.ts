import { NextResponse } from "next/server";
import { publicDb, configured, checkDb, fail } from "@/lib/server";
import { demoProducts } from "@/lib/catalogue";
import { defaultSettings } from "@/lib/types";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    if (!configured())
      return NextResponse.json(
        { products: demoProducts, settings: defaultSettings, demo: true },
        { headers: { "Cache-Control": "no-store" } },
      );
    const db = publicDb();
    let products: unknown[] = [];
    let page = 0;
    while (true) {
      const { data, error } = await db
        .from("products")
        .select("*")
        .eq("active", true)
        .order("sku")
        .range(page * 1000, (page + 1) * 1000 - 1);
      checkDb(error);
      products.push(...data!);
      if (data!.length < 1000) break;
      page++;
    }
    const { data: settings, error } = await db
      .from("store_settings")
      .select("*")
      .eq("id", 1)
      .single();
    checkDb(error);
    return NextResponse.json(
      { products, settings, demo: false },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    return fail(e);
  }
}
