import { writeFileSync, copyFileSync } from "node:fs";
import catalogue from "../data/catalogue.json";
const quote = (v: unknown) =>
  v == null
    ? "null"
    : typeof v === "boolean"
      ? String(v)
      : typeof v === "number"
        ? String(v)
        : "'" + String(v).replaceAll("'", "''") + "'";
const cols = [
  "id",
  "sku",
  "slug",
  "name",
  "brand",
  "category",
  "description",
  "size",
  "image_url",
  "source_url",
  "price_minor",
  "stock",
  "low_stock_threshold",
  "active",
  "featured",
] as const;
const values = catalogue
  .map((row) => "(" + cols.map((c) => quote(row[c])).join(",") + ")")
  .join(",\n");
writeFileSync(
  "supabase/seed.sql",
  `-- Curated starter catalogue. Real prices and stock are intentionally unset.\n-- Safe to rerun: existing SKUs are never overwritten.\nbegin;\ninsert into public.products (${cols.join(",")}) values\n${values}\non conflict (sku) do nothing;\ncommit;\n`,
);
const csvCols = [
  "sku",
  "slug",
  "name",
  "brand",
  "category",
  "description",
  "size",
  "image_url",
  "source_url",
  "price_kes",
  "stock",
  "low_stock_threshold",
  "active",
  "featured",
];
const csvCell = (v: unknown) =>
  '"' + String(v ?? "").replaceAll('"', '""') + '"';
writeFileSync(
  "data/catalogue-template.csv",
  csvCols.join(",") +
    "\n" +
    catalogue
      .map((row) =>
        csvCols
          .map((c) =>
            csvCell(c === "price_kes" ? "" : row[c as keyof typeof row]),
          )
          .join(","),
      )
      .join("\n") +
    "\n",
);
copyFileSync("data/catalogue-template.csv", "public/catalogue-template.csv");
console.log(`Generated ${catalogue.length} products and CSV template.`);
