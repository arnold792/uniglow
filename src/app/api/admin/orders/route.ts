import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin, sameOrigin, body, checkDb, fail } from "@/lib/server";
export async function GET(request: Request) {
  try {
    const db = await requireAdmin(request);
    const params = new URL(request.url).searchParams;
    const page = Math.max(0, Number(params.get("page")) || 0);
    const status = params.get("status");
    const channel = params.get("channel");
    let query = db
      .from("orders")
      .select(
        "id,order_number,created_at,customer_name,phone,delivery_method,address,notes,channel,status,payment_method,total_minor,items",
        { count: "exact" },
      )
      .order("created_at", { ascending: false });
    if (status && status !== "all")
      query = query.eq(
        "status",
        z
          .enum(["pending", "confirmed", "paid", "fulfilled", "cancelled"])
          .parse(status),
      );
    if (channel && channel !== "all")
      query = query.eq("channel", z.enum(["pos", "whatsapp"]).parse(channel));
    const { data, error, count } = await query.range(page * 20, page * 20 + 19);
    checkDb(error);
    return NextResponse.json(
      { orders: data, count, page },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    return fail(e);
  }
}
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    const db = await requireAdmin(request);
    const p = z
      .object({
        id: z.uuid(),
        status: z.enum(["confirmed", "paid", "fulfilled", "cancelled"]),
        paymentMethod: z
          .enum(["cash", "mpesa", "card", "other"])
          .nullable()
          .optional(),
      })
      .parse(await body(request));
    const { data, error } = await db.rpc("transition_order", {
      p_id: p.id,
      p_status: p.status,
      p_payment: p.paymentMethod || null,
    });
    checkDb(error);
    return NextResponse.json(data);
  } catch (e) {
    return fail(e);
  }
}
