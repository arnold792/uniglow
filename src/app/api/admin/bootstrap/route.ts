import { NextResponse } from "next/server";
import { requireAdmin, checkDb, fail } from "@/lib/server";
export async function GET(request: Request) {
  try {
    const db = await requireAdmin(request);
    const products: unknown[] = [];
    let page = 0;
    while (true) {
      const { data, error } = await db
        .from("products")
        .select("*")
        .order("sku")
        .range(page * 1000, (page + 1) * 1000 - 1);
      checkDb(error);
      products.push(...data!);
      if (data!.length < 1000) break;
      page++;
    }
    const [settings, metrics, recent, movements] = await Promise.all([
      db.from("store_settings").select("*").eq("id", 1).single(),
      db.rpc("admin_metrics"),
      db
        .from("orders")
        .select(
          "id,order_number,created_at,customer_name,phone,delivery_method,address,notes,channel,status,payment_method,total_minor,items",
        )
        .order("created_at", { ascending: false })
        .limit(5),
      db
        .from("inventory_movements")
        .select("id,product_id,delta,reason,created_at")
        .order("created_at", { ascending: false })
        .limit(30),
    ]);
    for (const r of [settings, metrics, recent, movements]) checkDb(r.error);
    return NextResponse.json(
      {
        products,
        settings: settings.data,
        metrics: metrics.data,
        recent: recent.data,
        movements: movements.data,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    return fail(e);
  }
}
