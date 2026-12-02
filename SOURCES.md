# Design and catalogue notes

Reviewed 2 December 2026.

## Design references

- BeautyClick: https://www.beautyclick.co.ke/ — beauty category navigation, searchable shop and personal assistance.
- Lintons Beauty World: https://www.lintonsbeauty.com/ — category-led browsing, brand presentation and product-grid structure.

Uniglow has its own layout, copy, colours, logo treatment, CSS packaging artwork and SVG product illustrations. No retailer logos, photographs, banners, reviews, delivery promises or authorisation claims were copied.

## Catalogue preparation

The seed is a **curated starter**, not a live scraping connection. It contains 28 named branded items and four generic accessory entries from the Uniglow Edit. Product descriptions were written for this project. A `source_url` field records the listing/brand reference; these references are not suppliers or stock feeds.

- CeraVe cleansers and linked product range: https://www.cerave.com/skincare/cleansers
- Garnier skin/hair collections and linked products: https://www.garnierusa.com/about-our-brands/skin-care/micellar-cleansing-water
- Maybelline product range: https://www.maybelline.com/
- Fenty, Rabanne and Lancôme names/listed variants: https://www.lintonsbeauty.com/
- Uniglow Edit accessories: generic starter entries supplied with this project; they are not imported branded listings.

Regional packaging, sizes and shade names can differ. The owner should match entries to their actual physical products. Names, descriptions and variants are editable; prices and stock are the only required commercial values to activate matching catalogue entries. No purchase/availability promise is made for seeded products.

Production seed prices are NULL and stock is zero. `demo_price_minor` values in `data/catalogue.json` are illustrative presentation values, not verified market prices, and are deliberately excluded from `seed.sql` and the blank-price CSV template. All illustrations are generic representations and not exact packaging.

## Technical references

- Next.js App Router: https://nextjs.org/docs/app
- Next.js installation/build requirements: https://nextjs.org/docs/app/getting-started/installation
- Supabase Next.js quickstart: https://supabase.com/docs/guides/getting-started/quickstarts/nextjs
- Supabase row-level security: https://supabase.com/docs/guides/database/postgres/row-level-security
- Supabase database function security: https://supabase.com/docs/guides/database/functions
- Auth token validation: https://supabase.com/docs/reference/javascript/auth-getuser
- WhatsApp message links use the standard `https://wa.me/COUNTRYCODEANDNUMBER?text=ENCODED_MESSAGE` format. A link prepares a draft; the customer sends it in WhatsApp.

Third-party packages are distributed under their own respective licenses via npm. This ZIP includes source code and a dependency lockfile; it does not bundle `node_modules`, credentials or another retailer's assets.
