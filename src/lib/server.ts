import "server-only";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
export class ApiError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}
export function configured() {
  return !!(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}
export function publicDb() {
  if (!configured())
    throw new ApiError(
      "The shop is being set up. Please contact the owner on WhatsApp.",
      503,
    );
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
export function serviceDb() {
  if (!configured() || !process.env.SUPABASE_SERVICE_ROLE_KEY)
    throw new ApiError(
      "Online ordering is being set up. Please contact the owner on WhatsApp.",
      503,
    );
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
export async function requireAdmin(request: Request) {
  const token = request.headers.get("authorization")?.replace(/^Bearer /i, "");
  if (!token) throw new ApiError("Sign in to continue.", 401);
  const db = publicDb();
  const { data, error } = await db.auth.getUser(token);
  if (error || !data.user)
    throw new ApiError("Your session has expired. Sign in again.", 401);
  const scoped = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    },
  );
  const { data: membership, error: membershipError } = await scoped
    .from("admin_users")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();
  if (membershipError || !membership)
    throw new ApiError("This account does not have administrator access.", 403);
  return scoped;
}
export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const expected = process.env.NEXT_PUBLIC_SITE_URL;
  if (
    origin &&
    origin !==
      (expected ? new URL(expected).origin : new URL(request.url).origin)
  )
    throw new ApiError("This request origin is not allowed.", 403);
}
export async function body(request: Request) {
  const raw = await request.text();
  if (raw.length > 150000) throw new ApiError("Request is too large.", 413);
  try {
    return JSON.parse(raw);
  } catch {
    throw new ApiError("Invalid request body.");
  }
}
export function fail(error: unknown) {
  if (error instanceof ZodError)
    return NextResponse.json(
      { error: error.issues[0]?.message || "Check the entered details." },
      { status: 400 },
    );
  if (error instanceof ApiError)
    return NextResponse.json(
      { error: error.message },
      { status: error.status },
    );
  const msg =
    error instanceof Error ? error.message : "An unexpected error occurred.";
  // Only return intentionally raised business errors. Avoid leaking database internals.
  if (
    /^(Not enough stock|Unavailable product|Price is not set|Order is|Invalid status|Cannot cancel|Product was changed|Product price changed|Too many orders|Please wait|Cart is empty|Duplicate items|Invalid quantity|Invalid payment|Request ID conflict|Invalid product|Invalid phone|Invalid customer|Invalid address|Invalid delivery|Invalid notes|Invalid request)/.test(
      msg,
    )
  )
    return NextResponse.json({ error: msg }, { status: 409 });
  console.error("Uniglow API error:", msg);
  return NextResponse.json(
    {
      error:
        "We could not complete this request. Please try again or contact the owner.",
    },
    { status: 500 },
  );
}
export function checkDb(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}
