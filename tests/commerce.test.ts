import { test } from "node:test";
import assert from "node:assert/strict";
import { compactCart, normalizePhone, whatsappLink } from "../src/lib/commerce";
import { checkoutSchema, productSchema } from "../src/lib/validation";
import catalogue from "../data/catalogue.json";
test("Kenyan phone formats route to the supplied owner number", () => {
  for (const phone of ["0797270017", "+254 797 270 017", "797270017"])
    assert.equal(normalizePhone(phone), "254797270017");
  assert.throws(() => normalizePhone("hello"));
  assert.throws(() => normalizePhone("123"));
});
test("cart quantities cannot be negative, fractional or overflow the combined limit", () => {
  assert.deepEqual(
    compactCart([
      { productId: "x", quantity: 1 },
      { productId: "x", quantity: 2 },
    ]),
    [{ productId: "x", quantity: 3 }],
  );
  for (const quantity of [0, -1, 1.2, 1000])
    assert.throws(() => compactCart([{ productId: "x", quantity }]));
  assert.throws(() =>
    compactCart([
      { productId: "x", quantity: 600 },
      { productId: "x", quantity: 600 },
    ]),
  );
});
test("WhatsApp contains reference, item quantities, customer details and unpaid status", () => {
  const url = new URL(
    whatsappLink("0797270017", {
      order_number: "UG-TEST",
      customer_name: "Test Customer",
      phone: "254700000000",
      delivery_method: "delivery",
      address: "Nairobi, test estate",
      notes: "Call first",
      total_minor: 240000,
      items: [
        {
          product_id: "x",
          sku: "UG-1",
          name: "Test item",
          quantity: 2,
          unit_price_minor: 120000,
        },
      ],
    }),
  );
  assert.equal(url.hostname, "wa.me");
  assert.equal(url.pathname, "/254797270017");
  for (const text of [
    "UG-TEST",
    "2 × Test item",
    "Nairobi",
    "Call first",
    "I have not paid yet",
  ])
    assert.ok(url.searchParams.get("text")?.includes(text));
});
test("entire starter catalogue passes validation, without real prices or stock", () => {
  const skus = new Set();
  for (const { demo_price_minor, ...p } of catalogue) {
    assert.ok(productSchema.safeParse(p).success, p.sku);
    assert.equal(p.price_minor, null);
    assert.equal(p.stock, 0);
    assert.ok(demo_price_minor > 0);
    skus.add(p.sku);
  }
  assert.equal(skus.size, 32);
});
test("checkout requires a delivery location and a quoted price per item", () => {
  const base = {
    requestId: crypto.randomUUID(),
    customerName: "Test User",
    phone: "0797270017",
    deliveryMethod: "delivery",
    address: "",
    notes: "",
    items: [
      { productId: catalogue[0].id, quantity: 1, expectedPriceMinor: 265000 },
    ],
  };
  assert.equal(checkoutSchema.safeParse(base).success, false);
  assert.equal(
    checkoutSchema.safeParse({ ...base, address: "Nairobi test estate" })
      .success,
    true,
  );
  assert.equal(
    checkoutSchema.safeParse({ ...base, deliveryMethod: "pickup" }).success,
    true,
  );
});
