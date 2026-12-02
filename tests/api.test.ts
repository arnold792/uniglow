import { test } from "node:test";
import assert from "node:assert/strict";
import { GET as catalogue } from "../src/app/api/catalogue/route";
import { POST as checkout } from "../src/app/api/checkout/route";
import { GET as bootstrap } from "../src/app/api/admin/bootstrap/route";
import {
  GET as ordersGet,
  POST as ordersPost,
} from "../src/app/api/admin/orders/route";
import { POST as saveProduct } from "../src/app/api/admin/products/route";
import { POST as importProducts } from "../src/app/api/admin/import/route";
import { POST as pos } from "../src/app/api/admin/pos/route";
import { POST as settings } from "../src/app/api/admin/settings/route";
import raw from "../data/catalogue.json";
const request = (
  path: string,
  data: unknown = {},
  origin = "http://localhost:3000",
) =>
  new Request("http://localhost:3000" + path, {
    method: "POST",
    headers: { origin, "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
test("route handlers reject unauthorized access and demo checkout", async (t) => {
  // A controlled no-credentials environment: no network or live Supabase is required.
  const envKeys = [
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    "SUPABASE_SERVICE_ROLE_KEY",
    "NEXT_PUBLIC_SITE_URL",
  ] as const;
  const saved = Object.fromEntries(envKeys.map((k) => [k, process.env[k]]));
  for (const key of envKeys) delete process.env[key];
  try {
    await t.test(
      "preview catalogue is explicitly labelled as demo",
      async () => {
        const r = await catalogue();
        assert.equal(r.status, 200);
        const d = await r.json();
        assert.equal(d.demo, true);
        assert.equal(d.products.length, 32);
        assert.equal(d.settings.whatsapp_number, "254797270017");
      },
    );
    await t.test(
      "every admin write endpoint requires authentication",
      async () => {
        for (const handler of [
          ordersPost,
          saveProduct,
          importProducts,
          pos,
          settings,
        ]) {
          const r = await handler(request("/api/admin/test"));
          assert.equal(r.status, 401);
        }
      },
    );
    await t.test("admin reads require authentication", async () => {
      for (const handler of [bootstrap, ordersGet]) {
        const r = await handler(
          new Request("http://localhost:3000/api/admin/test"),
        );
        assert.equal(r.status, 401);
      }
    });
    await t.test(
      "cross-origin state-changing requests are rejected",
      async () => {
        for (const handler of [
          checkout,
          ordersPost,
          saveProduct,
          importProducts,
          pos,
          settings,
        ])
          assert.equal(
            (
              await handler(
                request("/api/test", {}, "https://example-attacker.com"),
              )
            ).status,
            403,
          );
      },
    );
    const valid = {
      requestId: crypto.randomUUID(),
      customerName: "Test Customer",
      phone: "0797270017",
      deliveryMethod: "pickup",
      address: "",
      notes: "",
      items: [
        { productId: raw[0].id, quantity: 1, expectedPriceMinor: 265000 },
      ],
    };
    await t.test(
      "demo cannot place a real order, even by bypassing its disabled button",
      async () => {
        const r = await checkout(request("/api/checkout", valid));
        assert.equal(r.status, 503);
      },
    );
    await t.test("checkout returns useful validation errors", async () => {
      assert.equal(
        (
          await checkout(
            request("/api/checkout", { ...valid, phone: "abcdefgh" }),
          )
        ).status,
        400,
      );
      assert.equal(
        (await checkout(request("/api/checkout", { ...valid, items: [] })))
          .status,
        400,
      );
      assert.equal(
        (
          await checkout(
            request("/api/checkout", {
              ...valid,
              deliveryMethod: "delivery",
              address: "",
            }),
          )
        ).status,
        400,
      );
    });
  } finally {
    for (const key of envKeys)
      if (saved[key] === undefined) delete process.env[key];
      else process.env[key] = saved[key];
  }
});
