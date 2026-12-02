# Uniglow Beauty Spot

A complete Next.js + TypeScript storefront, owner dashboard and point of sale, backed by Supabase Postgres and Supabase Auth.

**Order WhatsApp: +254 797 270 017.** It is already set in `supabase/migrations/001_uniglow.sql` and can be changed in Admin → Shop settings.

## What is included

- Responsive beauty storefront with an original rose, ivory and gold visual identity, inspired by the category-led shopping on BeautyClick and Lintons.
- Product search, category and brand filters, stock filter, sorting and individual product pages.
- A beauty bag saved in the customer's browser. Customers do not need an account.
- Checkout that saves an order, builds a message using database prices, and redirects to WhatsApp. Customers must tap **Send** in WhatsApp. The website cannot automatically send their message.
- Delivery or collection details and customer consent before sharing order information.
- Secure administrator sign-in, product creation/editing, prices, stock counts, low-stock alerts and an inventory history.
- CSV export, validated preview and transactional import, matched by SKU.
- WhatsApp order management: pending → confirmed → paid → fulfilled, with cancellation before payment.
- POS with product/SKU lookup, quantity controls, cash change calculator, manually recorded payment methods and printable receipts.
- 32 prepared catalogue entries: 28 named beauty products and 4 generic Uniglow accessories. Names, categories, brands, descriptions, sizes and SKUs are populated.
- SQL migration, starter seed, CSV template, dependency lockfile and automated checks.

**Actual prices and stock start unset/zero.** Set your selling prices and physical stock in Admin. No supplier stock is imported or represented as your inventory. Without Supabase settings, the storefront is an explicitly marked, read-only preview with sample prices and stock. Preview checkout and admin writes are disabled on both the interface and the server.

The starter uses original product illustrations that work immediately; they are not manufacturer photographs. Optional HTTPS product photo URLs can replace them in Admin. Product names and pack sizes are starter metadata: match them to the exact items/shades you actually stock. There is no live supplier sync, retailer account connection or affiliation with the inspiration stores.

## 1. Install and see the storefront

Install **Node.js 22 or newer** (Node 24 LTS recommended), then unzip the project and open a terminal in the folder containing `package.json`.

```bash
npm ci
npm run dev
```

Open http://localhost:3000. You can browse the entire demo without an account or credentials. Admin setup information is at http://localhost:3000/admin.

## 2. Create and prepare Supabase

1. Create a new project at https://supabase.com/dashboard. Keep the database password private.
2. Open **SQL Editor**, paste the complete contents of `supabase/migrations/001_uniglow.sql`, and run it **once**. This creates the tables, roles/policies and transactional functions. Use a new project/schema; this migration is not intended to overwrite an existing shop.
3. Run `supabase/seed.sql` in the same SQL Editor. This loads all 32 prepared products. The seed can be rerun safely: existing SKUs are never overwritten.
4. Under **Authentication → Users**, create the owner's email/password user using the dashboard's user creation feature. Confirm the email in the dashboard if needed. No public registration is provided.
5. Copy that user's UUID and run the following in SQL Editor, replacing the example UUID:

```sql
insert into public.admin_users (user_id)
values ('YOUR_AUTH_USER_UUID_HERE')
on conflict (user_id) do nothing;
```

Only people explicitly listed in `admin_users` can access shop data and mutations. Creating a normal Auth user does **not** make them an administrator. Add additional staff by repeating this step with their Auth UUIDs. Staff on this list have the same shop-management permissions as the owner. Remove a row to revoke shop access. Administrators do not manage Supabase infrastructure through the website.

## 3. Connect the app

Copy `.env.example` to `.env.local`:

```bash
# macOS / Linux
cp .env.example .env.local
```

```powershell
# Windows PowerShell
Copy-Item .env.example .env.local
```

Replace the placeholders:

| Variable                        | Value                                                                        |
| ------------------------------- | ---------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Your project's URL from Supabase's Connect/API settings                      |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your publishable key, or the legacy anon key                                 |
| `SUPABASE_SERVICE_ROLE_KEY`     | Your server-side secret key, or legacy service_role key                      |
| `NEXT_PUBLIC_SITE_URL`          | `http://localhost:3000` locally; your exact HTTPS website origin when hosted |
| `RATE_LIMIT_SECRET`             | A long random secret, e.g. generated with the command below                  |

Generate a secret locally:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

The service/secret key stays on the server. **Never add a NEXT_PUBLIC\_ prefix to it, commit it, or put it in a frontend component.** The app's public key does not grant admin access. Table permissions and Row Level Security are defined in the migration.

Restart `npm run dev` after changing environment variables. Once valid public Supabase settings exist, the app uses the database; it will not silently substitute demo products if that database is unavailable.

## 4. Set prices and actual stock

Visit `/admin` and sign in with the owner account.

1. Open **Products & stock**.
2. Select **Edit** beside a product.
3. Set **Price (KES)**, for example `1500`, and **Items in stock**, for example `12`.
4. Save. The product is now purchasable if visible, priced and in stock.
5. Hide any products you do not stock by unchecking **Visible in shop**.
6. In **Shop settings**, confirm the WhatsApp number and enter your actual collection instructions. The store name there controls receipt/footer text; the Uniglow logo is part of the site's visual branding.

For many items, export CSV, enter `price_kes` and `stock` in a spreadsheet, and reimport it. A CSV template is also available in Admin and at `data/catalogue-template.csv`. The supplied seed means you do not have to import a CSV first.

### CSV behaviour

- Use the supplied column names. Required: `sku,slug,name,brand,category,description,size,price_kes,stock`.
- Allowed categories: `Skincare`, `Makeup`, `Haircare`, `Fragrance`, `Body care`, `Accessories`.
- Write booleans as `true` or `false`. Stock must be a non-negative whole number. Prices are KES with up to two decimals; a blank price deliberately means unpriced, never free.
- Existing SKUs are updated; new SKUs are inserted. Duplicate SKUs in the same file are rejected.
- Stock is an **absolute replacement count**, not a quantity added. Export/refresh just before importing; edits are checked against the loaded update timestamp so concurrent sales cannot be overwritten by a stale form/import.
- The preview shows the first 8 rows and the total count. Review it before applying.
- Up to 200 rows per import and 500 KB per CSV. The API also limits request bodies to 150 KB; split large files into smaller batches.
- One invalid/conflicting row rolls back the entire import. Images and catalogue source URLs are optional HTTPS URLs.
- A product URL slug uses lowercase letters, digits and hyphens, and must be unique.

## 5. Customer order flow

1. The customer selects products and quantities.
2. In the beauty bag, they enter their name, phone, delivery location or collection choice, and optional notes.
3. **Continue to WhatsApp** validates prices and stock in Postgres, saves a pending order, then opens `wa.me/254797270017` with the full message.
4. The customer taps **Send**. WhatsApp opening by itself does not send anything. If it does not open, the confirmation screen offers **Open WhatsApp again**.
5. The owner checks that the message was received, confirms availability/delivery and shares their preferred payment instructions in the conversation.
6. In Admin → Orders, **Confirm & deduct stock**, then **Mark payment received** only after independently verifying payment. Finally mark the order fulfilled.

There is no website M-PESA prompt, STK push or online payment gateway. POS can record an M-PESA payment that the owner has independently received and verified. It does not initiate or verify mobile-money payments.

Delivery charges are agreed separately on WhatsApp. The stored order and printed receipt totals are **items only**. The project does not calculate tax, produce an eTIMS invoice, book couriers, implement refunds or issue credit notes. Store receipts explicitly identify themselves as store receipts.

### How stock works

| Event                                      | Inventory change                                        |
| ------------------------------------------ | ------------------------------------------------------- |
| Customer prepares a pending WhatsApp order | None; availability is checked but stock is not reserved |
| Owner confirms an online order             | Deduct all order quantities in one transaction          |
| Owner cancels a pending order              | None                                                    |
| Owner cancels a confirmed, unpaid order    | Restore deducted quantities once                        |
| Owner records payment / fulfilment         | None; already deducted on confirmation                  |
| POS sale completes                         | Deduct quantities immediately, recording a paid sale    |
| Product stock is manually changed          | Record the difference in inventory history              |

Pending orders can exceed the remaining supply across customers. Confirmation rechecks current availability and can fail if another sale used the stock. This keeps abandoned WhatsApp drafts from blocking inventory. Prices are frozen when the order is created; price changes between browsing and submission require the customer/staff member to refresh and retry. There is no automatic expiration of pending orders; review and cancel abandoned ones in Admin.

Transactions lock affected product rows in a deterministic order. Retrying an identical order request reuses the saved order instead of deducting stock twice. The order number and request UUID are separate. A paid sale cannot be cancelled through this starter because refund handling is outside its scope.

## 6. POS

- Open **Point of sale** in Admin.
- Search by name, brand or SKU, or scan a barcode configured as the product's SKU and press Enter. Starter SKUs are internal `UG-0001` codes, not manufacturer barcodes.
- Add products and adjust quantities.
- Select the method by which payment was already received. For cash, enter cash received to calculate change. This cash amount is a change-calculation aid; the stored financial record is the item sale total and payment method.
- Complete the sale. Print the receipt or start the next sale.
- Browser printing can use a standard printer or receipt printer. Choose the correct paper size in the print dialog; the receipt content is formatted at 80 mm wide.

Today's sales use **Africa/Nairobi** and the payment-recorded date. Dashboard revenue includes paid/fulfilled item totals, excludes delivery, and is not a full accounting ledger.

## 7. Build and deploy

```bash
npm run typecheck
npm test
npm run build
npm start
```

Deploy this as a **server-capable Next.js app**, for example on Vercel or a Node.js host. A static export alone cannot run authentication, checkout or admin APIs.

For Vercel:

1. Put the project in your own private Git repository and import it into Vercel, or upload it with your normal deployment workflow.
2. Select Next.js and Node 22+ (24 recommended).
3. Set all five environment variables on the host. Set `NEXT_PUBLIC_SITE_URL` to the final website origin, e.g. `https://your-domain.example`, with no path. Supabase public settings must also be present at **build** time because Next.js embeds public variables in the browser bundle.
4. Deploy and visit the shop and `/admin`.
5. When adding a custom domain or changing public environment variables, update the exact origin and redeploy. A mismatched origin causes a deliberate 403 on writes.

No Supabase project, hosting account or real customer order was created as part of this ZIP. There are no owner passwords or real API credentials in it.

### Abuse controls and hosting

Public order creation can only call a server-held RPC; anonymous clients cannot invoke it directly in Supabase. The database limits successful new orders per phone (5 per hour, at most 3 pending), and per hashed client-IP bucket (20 per ten minutes). Retries reuse their request ID. Old rate-limit rows are cleaned during later order creation. Customer IPs are HMAC hashed before storage.

The host/reverse proxy must overwrite client-IP forwarding headers. On Vercel the route uses its forwarded-IP header; on other hosts it uses the first `x-forwarded-for` address. Do not expose a self-hosted Node server directly while trusting a client-supplied forwarding header. Add host-level rate limits/CAPTCHA if you expect significant public traffic. Auth login limits are controlled in Supabase Auth.

The API verifies administrator tokens with `auth.getUser(token)` and checks `admin_users`, then makes user-scoped Supabase calls. SQL RPCs check administrator membership again; direct stock/order writes are not granted to client roles. The only service-key operation is public order creation. Order/customer records are not publicly readable.

## Tests and verification

`npm test` runs actual route-handler tests and an embedded Postgres (PGlite) instance with test Auth roles. It checks access policies, database functions, retry protection, price/quantity validation, stock changes, cancellation restoration, atomic import rollback and checkout message composition. PGlite is a development/test dependency; it is **not** used by the running shop. Its tests are sequential; true concurrent production sessions and Supabase-hosted Auth still need deployment verification.

A production build and automated tests were run for this package. Interactive browser QA was unavailable in the creation environment because its preview launcher supplied Vite-only command flags to Next.js. The project keeps the standard `next dev` command.

Before using real customer orders, test with your connected Supabase project: set a real test product price/stock, sign in as the owner, prepare a WhatsApp order, tap Send, confirm it, verify stock, record a received payment, then test a POS sale and receipt printing on desktop and mobile. Also test a non-admin account cannot read orders or change stock. No live WhatsApp message or payment is sent by the automated tests.

## Project map

```text
src/app/                  Next.js pages, layout, CSS and API route handlers
src/components/           Storefront, cart, admin, inventory, orders, POS and receipt
src/lib/                  Types, validation, Supabase clients and commerce helpers
data/catalogue.json       Prepared metadata plus clearly separated demo prices
data/catalogue-template.csv
supabase/migrations/001_uniglow.sql
supabase/seed.sql          Import this after the migration
scripts/generate-seed.ts   Regenerate SQL and CSV from the catalogue
scripts/                  Developer helpers
tests/                    Route, Postgres and commerce tests
SOURCES.md                 Design/catalogue and technical references
```

To regenerate the seed and both CSV copies after changing the starter metadata:

```bash
npm run catalogue:generate
```

Regenerating files does not update an existing Supabase database. Use Admin/CSV for live owner changes. Never rerun the migration to update prices or stock.
