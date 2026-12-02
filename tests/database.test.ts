import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
const adminId = "11111111-1111-4111-8111-111111111111",
  outsiderId = "22222222-2222-4222-8222-222222222222";
test("Postgres commerce, roles and atomic inventory rules", async (t) => {
  const db = new PGlite();
  await db.exec(
    `create role anon;create role authenticated;create role service_role bypassrls;create schema auth;create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;grant usage on schema public,auth to anon,authenticated,service_role;grant execute on function auth.uid() to anon,authenticated,service_role;`,
  );
  await db.exec(readFileSync("supabase/migrations/001_uniglow.sql", "utf8"));
  await db.exec(readFileSync("supabase/seed.sql", "utf8"));
  await db.exec(
    `insert into auth.users values('${adminId}'),('${outsiderId}');insert into public.admin_users(user_id) values('${adminId}');`,
  );
  async function role(name: string, uid = "") {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claim.sub',$1,false)", [
      uid,
    ]);
    await db.exec("set role " + name);
  }
  async function scalar(sql: string, args: unknown[] = []) {
    return (await db.query<Record<string, unknown>>(sql, args)).rows[0];
  }
  const id = String(
    (await scalar("select id from public.products order by sku limit 1")).id,
  );
  const id2 = String(
    (
      await scalar(
        "select id from public.products order by sku offset 1 limit 1",
      )
    ).id,
  );
  const items = (quantity = 2, pid = id) =>
    JSON.stringify([{ productId: pid, quantity, expectedPriceMinor: 100000 }]);
  async function stock(pid = id) {
    return Number(
      (await scalar("select stock from public.products where id=$1", [pid]))
        .stock,
    );
  }
  async function online(
    req = crypto.randomUUID(),
    quantity = 2,
    pid = id,
    phone = "254700000001",
  ) {
    await role("service_role");
    return (
      await scalar(
        `select public.place_online_order($1,'Test Customer',$2,'delivery','Nairobi test estate','Test order',$3::jsonb,'abcdef1234567890abcdef1234567890') as result`,
        [req, phone, items(quantity, pid)],
      )
    ).result as Record<string, unknown>;
  }
  await t.test(
    "seed reruns preserve owner values and catalogues have 32 products",
    async () => {
      assert.equal(
        (await scalar("select count(*)::int as n from public.products")).n,
        32,
      );
      await db.exec(readFileSync("supabase/seed.sql", "utf8"));
      assert.equal(
        (await scalar("select count(*)::int as n from public.products")).n,
        32,
      );
    },
  );
  await t.test(
    "anonymous visitors cannot read orders, change stock, or call privileged RPCs",
    async () => {
      await role("anon");
      assert.equal(
        (await db.query("select id from public.products")).rows.length,
        32,
      );
      await assert.rejects(
        db.exec("select * from public.orders"),
        /permission denied/,
      );
      await assert.rejects(
        db.exec("update public.products set stock=100"),
        /permission denied/,
      );
      await assert.rejects(
        db.query("select public.save_product($1::jsonb)", ["{}"]),
        /permission denied/,
      );
      await assert.rejects(
        db.query(
          "select public.place_online_order($1,'X','254700000001','pickup','','',$2::jsonb,'1234567890abcdef')",
          [crypto.randomUUID(), items()],
        ),
        /permission denied/,
      );
    },
  );
  await t.test(
    "an authenticated non-admin has no order access or mutation privileges",
    async () => {
      await role("authenticated", outsiderId);
      assert.equal(
        (await db.query("select id from public.orders")).rows.length,
        0,
      );
      await assert.rejects(
        db.query("select public.save_product($1::jsonb)", ["{}"]),
        /Administrator access required/,
      );
      await assert.rejects(
        db.query("select public.create_pos_sale($1,$2,$3::jsonb,$4)", [
          crypto.randomUUID(),
          "Walk-in",
          items(),
          "cash",
        ]),
        /Administrator access required/,
      );
    },
  );
  await t.test(
    "owner configures actual prices and stock with audit records",
    async () => {
      await role("authenticated", adminId);
      for (const pid of [id, id2]) {
        const p = await scalar("select * from public.products where id=$1", [
          pid,
        ]);
        await db.query("select public.save_product($1::jsonb)", [
          JSON.stringify({
            ...p,
            price_minor: 100000,
            stock: 10,
            expected_updated_at: p.updated_at,
          }),
        ]);
      }
      assert.equal(await stock(), 10);
      assert.equal(
        (
          await scalar(
            "select count(*)::int as n from public.inventory_movements",
          )
        ).n,
        2,
      );
      await assert.rejects(
        db.exec("update public.products set stock=500"),
        /permission denied/,
      );
    },
  );
  let first: Record<string, unknown>;
  let requestId = crypto.randomUUID();
  await t.test(
    "WhatsApp order freezes database prices and leaves stock until confirmation",
    async () => {
      first = await online(requestId);
      assert.equal(first.status, "pending");
      assert.equal(Number(first.total_minor), 200000);
      await role("authenticated", adminId);
      assert.equal(await stock(), 10);
      assert.equal(
        (first.items as { unit_price_minor: number }[])[0].unit_price_minor,
        100000,
      );
    },
  );
  await t.test(
    "retrying the same request returns one order and rejects changed payloads",
    async () => {
      const again = await online(requestId);
      assert.equal(again.id, first.id);
      await assert.rejects(online(requestId, 3), /Request ID conflict/);
      await role("authenticated", adminId);
      assert.equal(
        (await scalar("select count(*)::int as n from public.orders")).n,
        1,
      );
    },
  );
  await t.test(
    "confirmation deducts once; cancellation restores once",
    async () => {
      await role("authenticated", adminId);
      await db.query("select public.transition_order($1,'confirmed',null)", [
        first.id,
      ]);
      assert.equal(await stock(), 8);
      await db.query("select public.transition_order($1,'confirmed',null)", [
        first.id,
      ]);
      assert.equal(await stock(), 8);
      await db.query("select public.transition_order($1,'cancelled',null)", [
        first.id,
      ]);
      assert.equal(await stock(), 10);
      await db.query("select public.transition_order($1,'cancelled',null)", [
        first.id,
      ]);
      assert.equal(await stock(), 10);
      await assert.rejects(
        db.query("select public.transition_order($1,'paid','cash')", [
          first.id,
        ]),
        /Invalid status/,
      );
    },
  );
  await t.test(
    "POS sale deducts immediately, records payment day, and is idempotent",
    async () => {
      await role("authenticated", adminId);
      const req = crypto.randomUUID();
      const args = [req, "Walk-in customer", items(3), "cash"];
      const sale = (
        await scalar(
          "select public.create_pos_sale($1,$2,$3::jsonb,$4) as sale",
          args,
        )
      ).sale as Record<string, unknown>;
      assert.equal(sale.status, "paid");
      assert.ok(sale.paid_at);
      assert.equal(await stock(), 7);
      await db.query("select public.create_pos_sale($1,$2,$3::jsonb,$4)", args);
      assert.equal(await stock(), 7);
      await assert.rejects(
        db.query("select public.transition_order($1,'cancelled',null)", [
          sale.id,
        ]),
        /Invalid status/,
      );
      await db.query("select public.transition_order($1,'fulfilled',null)", [
        sale.id,
      ]);
      assert.equal(await stock(), 7);
    },
  );
  await t.test(
    "overselling fails with no partial deductions, even for multi-item sales",
    async () => {
      await role("authenticated", adminId);
      const before = await stock();
      const mixed = JSON.stringify([
        { productId: id2, quantity: 1, expectedPriceMinor: 100000 },
        { productId: id, quantity: 999, expectedPriceMinor: 100000 },
      ]);
      await assert.rejects(
        db.query("select public.create_pos_sale($1,'Test',$2::jsonb,'cash')", [
          crypto.randomUUID(),
          mixed,
        ]),
        /Not enough stock/,
      );
      assert.equal(await stock(), before);
      assert.equal(await stock(id2), 10);
    },
  );
  await t.test(
    "client price changes, negative quantities and duplicate lines are rejected",
    async () => {
      await role("authenticated", adminId);
      const invoke = (lines: unknown) =>
        db.query("select public.create_pos_sale($1,'Test',$2::jsonb,'cash')", [
          crypto.randomUUID(),
          JSON.stringify(lines),
        ]);
      await assert.rejects(
        invoke([{ productId: id, quantity: 1, expectedPriceMinor: 1 }]),
        /Product price changed/,
      );
      await assert.rejects(
        invoke([{ productId: id, quantity: -1 }]),
        /Invalid quantity/,
      );
      await assert.rejects(
        invoke([
          { productId: id, quantity: 1 },
          { productId: id, quantity: 1 },
        ]),
        /Duplicate items/,
      );
    },
  );
  await t.test("stale inventory edits are rejected after a sale", async () => {
    await role("authenticated", adminId);
    const prior = await scalar("select * from public.products where id=$1", [
      id,
    ]);
    await db.query(
      "select public.create_pos_sale($1,'Test',$2::jsonb,'cash')",
      [crypto.randomUUID(), items(1)],
    );
    await assert.rejects(
      db.query("select public.save_product($1::jsonb)", [
        JSON.stringify({
          ...prior,
          stock: 100,
          expected_updated_at: prior.updated_at,
        }),
      ]),
      /Product was changed/,
    );
    assert.equal(await stock(), 6);
  });
  await t.test(
    "CSV imports roll back all changes when a row fails",
    async () => {
      await role("authenticated", adminId);
      const p = await scalar("select * from public.products where id=$1", [id]);
      const p2 = await scalar("select * from public.products where id=$1", [
        id2,
      ]);
      await assert.rejects(
        db.query("select public.import_products($1::jsonb)", [
          JSON.stringify([
            { ...p, stock: 50 },
            { ...p2, stock: -1 },
          ]),
        ]),
        /check constraint/,
      );
      assert.equal(await stock(), 6);
      assert.equal(await stock(id2), 10);
    },
  );
  await t.test(
    "pending order confirmation rechecks availability after POS sales",
    async () => {
      const order = await online(crypto.randomUUID(), 6);
      await role("authenticated", adminId);
      await db.query(
        "select public.create_pos_sale($1,'Test',$2::jsonb,'cash')",
        [crypto.randomUUID(), items(1)],
      );
      await assert.rejects(
        db.query("select public.transition_order($1,'confirmed',null)", [
          order.id,
        ]),
        /Not enough stock/,
      );
      assert.equal(await stock(), 5);
      assert.equal(
        (
          await scalar("select status from public.orders where id=$1", [
            order.id,
          ])
        ).status,
        "pending",
      );
    },
  );
  await t.test(
    "payment transition requires manual payment method and preserves stock",
    async () => {
      const order = await online(crypto.randomUUID(), 1, id, "254700000002");
      await role("authenticated", adminId);
      await db.query("select public.transition_order($1,'confirmed',null)", [
        order.id,
      ]);
      await assert.rejects(
        db.query("select public.transition_order($1,'paid',null)", [order.id]),
        /Invalid payment/,
      );
      await db.query("select public.transition_order($1,'paid','mpesa')", [
        order.id,
      ]);
      assert.equal(await stock(), 4);
      const paid = await scalar(
        "select paid_at,payment_method from public.orders where id=$1",
        [order.id],
      );
      assert.ok(paid.paid_at);
      assert.equal(paid.payment_method, "mpesa");
    },
  );
  await t.test(
    "phone limit blocks excessive pending orders without reducing stock",
    async () => {
      await online(crypto.randomUUID(), 1, id, "254700000003");
      await online(crypto.randomUUID(), 1, id, "254700000003");
      await online(crypto.randomUUID(), 1, id, "254700000003");
      await assert.rejects(
        online(crypto.randomUUID(), 1, id, "254700000003"),
        /Too many orders/,
      );
      await role("authenticated", adminId);
      assert.equal(await stock(), 4);
    },
  );
  await t.test(
    "public catalogue hides archived items and private records stay private",
    async () => {
      await role("authenticated", adminId);
      const p = await scalar("select * from public.products where id=$1", [
        id2,
      ]);
      await db.query("select public.save_product($1::jsonb)", [
        JSON.stringify({ ...p, active: false }),
      ]);
      await role("anon");
      assert.equal(
        (await db.query("select id from public.products where id=$1", [id2]))
          .rows.length,
        0,
      );
      await assert.rejects(
        db.exec("select * from public.inventory_movements"),
        /permission denied/,
      );
      await assert.rejects(
        db.exec("select * from public.checkout_limits"),
        /permission denied/,
      );
    },
  );
  await role("postgres");
  await db.close();
});
