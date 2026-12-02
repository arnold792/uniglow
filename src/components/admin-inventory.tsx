"use client";
import { useRef, useState, type FormEvent } from "react";
import Papa from "papaparse";
import { Plus, Download, Upload, X, Pencil, Search } from "lucide-react";
import { categories, type Product } from "@/lib/types";
import { money } from "@/lib/commerce";
import { adminFetch } from "@/lib/supabase-browser";
import { productSchema } from "@/lib/validation";
function exportProducts(products: Product[]) {
  const csv = Papa.unparse(
    products.map((p) => ({
      sku: p.sku,
      slug: p.slug,
      name: p.name,
      brand: p.brand,
      category: p.category,
      description: p.description,
      size: p.size,
      image_url: p.image_url || "",
      source_url: p.source_url || "",
      price_kes: p.price_minor == null ? "" : p.price_minor / 100,
      stock: p.stock,
      low_stock_threshold: p.low_stock_threshold,
      active: p.active,
      featured: p.featured,
    })),
    { escapeFormulae: true },
  );
  const url = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8;" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "uniglow-products.csv";
  a.click();
  URL.revokeObjectURL(url);
}
export function AdminInventory({
  products,
  refresh,
  notify,
}: {
  products: Product[];
  refresh: () => Promise<void>;
  notify: (s: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState<Product | "new" | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [importRows, setImportRows] = useState<
    Record<string, unknown>[] | null
  >(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const shown = products.filter(
    (p) =>
      `${p.name} ${p.brand} ${p.sku}`
        .toLowerCase()
        .includes(query.toLowerCase()) &&
      (filter === "all" ||
        (filter === "low" && p.stock <= p.low_stock_threshold) ||
        (filter === "unpriced" && p.price_minor == null) ||
        (filter === "inactive" && !p.active)),
  );
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const f = new FormData(e.currentTarget);
      const prior = editing && editing !== "new" ? editing : null;
      const p = productSchema.parse({
        ...(prior
          ? { id: prior.id, expected_updated_at: prior.updated_at }
          : {}),
        sku: f.get("sku"),
        slug: f.get("slug"),
        name: f.get("name"),
        brand: f.get("brand"),
        category: f.get("category"),
        size: f.get("size"),
        description: f.get("description"),
        image_url: f.get("image_url") || null,
        source_url: f.get("source_url") || null,
        price_minor:
          f.get("price") === ""
            ? null
            : Math.round(Number(f.get("price")) * 100),
        stock: Number(f.get("stock")),
        low_stock_threshold: Number(f.get("threshold")),
        active: f.get("active") === "on",
        featured: f.get("featured") === "on",
      });
      await adminFetch("/api/admin/products", {
        method: "POST",
        body: JSON.stringify(p),
      });
      setEditing(null);
      notify("Product saved. Stock and prices are up to date.");
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save product.");
    } finally {
      setBusy(false);
    }
  }
  async function importCsv(file: File) {
    setError("");
    setImportRows(null);
    if (file.size > 500000) {
      setError("Please use a CSV file smaller than 500 KB.");
      return;
    }
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: "greedy",
      complete: (result) => {
        try {
          if (result.errors.length)
            throw new Error("CSV format error: " + result.errors[0].message);
          if (!result.data.length || result.data.length > 200)
            throw new Error("Import between 1 and 200 rows at a time.");
          const required = [
            "sku",
            "slug",
            "name",
            "brand",
            "category",
            "description",
            "size",
            "price_kes",
            "stock",
          ];
          if (required.some((h) => !result.meta.fields?.includes(h)))
            throw new Error(
              "Use the supplied CSV template, including the price_kes and stock columns.",
            );
          const bool = (v: string | undefined, fallback: boolean) => {
            if (v === undefined || v === "") return fallback;
            if (!["true", "false"].includes(v.toLowerCase()))
              throw new Error("Boolean fields must be true or false.");
            return v.toLowerCase() === "true";
          };
          const rows = result.data.map((r, index) => {
            try {
              const existing = products.find((p) => p.sku === r.sku);
              return productSchema.parse({
                ...(existing
                  ? {
                      id: existing.id,
                      expected_updated_at: existing.updated_at,
                    }
                  : {}),
                sku: r.sku,
                slug: r.slug,
                name: r.name,
                brand: r.brand,
                category: r.category,
                description: r.description,
                size: r.size,
                image_url: r.image_url || null,
                source_url: r.source_url || null,
                price_minor:
                  r.price_kes.trim() === ""
                    ? null
                    : Math.round(Number(r.price_kes) * 100),
                stock: r.stock.trim() === "" ? NaN : Number(r.stock),
                low_stock_threshold: r.low_stock_threshold
                  ? Number(r.low_stock_threshold)
                  : 5,
                active: bool(r.active, true),
                featured: bool(r.featured, false),
              });
            } catch (e) {
              throw new Error(
                "Row " +
                  (index + 2) +
                  ": " +
                  (e instanceof Error ? e.message : "invalid values"),
              );
            }
          });
          if (new Set(rows.map((r) => r.sku)).size !== rows.length)
            throw new Error("Duplicate SKUs found in the CSV.");
          setImportRows(rows);
        } catch (e) {
          setError(e instanceof Error ? e.message : "Could not read the file.");
        }
      },
      error: (e) => setError(e.message),
    });
  }
  async function applyImport() {
    if (!importRows) return;
    setBusy(true);
    setError("");
    try {
      const r = await adminFetch<{ imported: number }>("/api/admin/import", {
        method: "POST",
        body: JSON.stringify(importRows),
      });
      setImportRows(null);
      notify(`${r.imported} products imported.`);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Import failed.");
    } finally {
      setBusy(false);
    }
  }
  const p = editing && editing !== "new" ? editing : null;
  return (
    <>
      <div className="admin-section-heading">
        <div>
          <h2>Products & inventory</h2>
          <p>Set prices, count stock and keep your shelves ready.</p>
        </div>
        <div className="button-group">
          <button
            className="button button-outline button-small"
            onClick={() => exportProducts(products)}
          >
            <Download size={16} /> Export CSV
          </button>
          <button
            className="button button-outline button-small"
            onClick={() => fileRef.current?.click()}
          >
            <Upload size={16} /> Import CSV
          </button>
          <button
            className="button button-small"
            onClick={() => {
              setError("");
              setEditing("new");
            }}
          >
            <Plus size={16} /> Add product
          </button>
        </div>
      </div>
      <input
        hidden
        ref={fileRef}
        type="file"
        accept=".csv,text/csv"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void importCsv(file);
          e.target.value = "";
        }}
      />
      {error && !editing && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      {importRows && (
        <div className="notice import-preview">
          <h3>Review CSV import</h3>
          <p>
            {importRows.length} rows validated. Existing SKUs will be updated,
            including their stock and prices. Blank prices become “Price coming
            soon”. The entire import succeeds or fails together.
          </p>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Stock</th>
                </tr>
              </thead>
              <tbody>
                {importRows.slice(0, 8).map((r, i) => (
                  <tr key={i}>
                    <td>{String(r.sku)}</td>
                    <td>{String(r.name)}</td>
                    <td>
                      {r.price_minor ? money(Number(r.price_minor)) : "Unset"}
                    </td>
                    <td>{String(r.stock)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="button-group">
            <button
              className="button button-small"
              disabled={busy}
              onClick={() => void applyImport()}
            >
              {busy ? "Importing…" : "Apply import"}
            </button>
            <button
              className="button button-outline button-small"
              disabled={busy}
              onClick={() => setImportRows(null)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
      <div className="admin-toolbar">
        <label className="admin-search">
          <Search size={18} />
          <input
            aria-label="Search inventory"
            placeholder="Search name, brand or SKU"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <select
          aria-label="Filter inventory"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All products ({products.length})</option>
          <option value="low">Low or no stock</option>
          <option value="unpriced">Prices to set</option>
          <option value="inactive">Hidden products</option>
        </select>
        <a href="/catalogue-template.csv" download className="text-link">
          CSV template
        </a>
      </div>
      <div className="admin-card table-scroll">
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>In stock</th>
              <th>Visibility</th>
              <th>Edit</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((p) => (
              <tr key={p.id}>
                <td>
                  <strong>{p.name}</strong>
                  <small>
                    {p.brand} · {p.size} · {p.sku}
                  </small>
                </td>
                <td>{p.category}</td>
                <td>
                  {p.price_minor ? (
                    money(p.price_minor)
                  ) : (
                    <span className="badge badge-pending">Set price</span>
                  )}
                </td>
                <td>
                  <span
                    className={
                      p.stock <= p.low_stock_threshold ? "low-stock" : ""
                    }
                  >
                    {p.stock} units
                  </span>
                </td>
                <td>
                  <span
                    className={
                      "badge " + (p.active ? "badge-paid" : "badge-cancelled")
                    }
                  >
                    {p.active ? "Visible" : "Hidden"}
                  </span>
                </td>
                <td>
                  <button
                    className="icon-button"
                    aria-label={"Edit " + p.name}
                    onClick={() => {
                      setError("");
                      setEditing(p);
                    }}
                  >
                    <Pencil size={17} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!shown.length && (
          <p className="empty-state">No products match your filters.</p>
        )}
      </div>
      {editing && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget && !busy) setEditing(null);
          }}
        >
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-product-title"
          >
            <div className="modal-heading">
              <h2 id="edit-product-title">
                {p ? "Edit product" : "Add a beauty essential"}
              </h2>
              <button
                className="icon-button"
                aria-label="Close product form"
                disabled={busy}
                onClick={() => setEditing(null)}
              >
                <X />
              </button>
            </div>
            <form onSubmit={save} key={p?.id || "new"}>
              <div className="form-grid">
                <label>
                  Product name
                  <input
                    name="name"
                    autoFocus
                    required
                    maxLength={160}
                    defaultValue={p?.name}
                  />
                </label>
                <label>
                  Brand
                  <input
                    name="brand"
                    required
                    maxLength={80}
                    defaultValue={p?.brand}
                  />
                </label>
                <label>
                  SKU / barcode
                  <input
                    name="sku"
                    required
                    minLength={2}
                    maxLength={64}
                    defaultValue={p?.sku}
                  />
                </label>
                <label>
                  Category
                  <select
                    name="category"
                    defaultValue={p?.category || "Skincare"}
                  >
                    {categories.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Price (KES)
                  <input
                    name="price"
                    type="number"
                    step="0.01"
                    min="0.01"
                    max="1000000"
                    placeholder="Leave blank until ready"
                    defaultValue={p?.price_minor ? p.price_minor / 100 : ""}
                  />
                </label>
                <label>
                  Items in stock
                  <input
                    name="stock"
                    type="number"
                    step="1"
                    min="0"
                    max="1000000"
                    required
                    defaultValue={p?.stock ?? 0}
                  />
                </label>
                <label>
                  Low-stock alert at
                  <input
                    name="threshold"
                    type="number"
                    min="0"
                    max="1000000"
                    required
                    defaultValue={p?.low_stock_threshold ?? 5}
                  />
                </label>
                <label>
                  Size / shade
                  <input
                    name="size"
                    maxLength={80}
                    defaultValue={p?.size || ""}
                  />
                </label>
              </div>
              <label>
                Product URL name
                <input
                  name="slug"
                  required
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  maxLength={180}
                  placeholder="example-hydrating-cleanser-355ml"
                  defaultValue={p?.slug}
                />
              </label>
              <label>
                Description
                <textarea
                  name="description"
                  required
                  maxLength={2000}
                  defaultValue={p?.description}
                />
              </label>
              <label>
                Product image URL <span className="muted">(optional)</span>
                <input
                  name="image_url"
                  type="url"
                  placeholder="https://…"
                  defaultValue={p?.image_url || ""}
                />
              </label>
              <label>
                Catalogue source URL <span className="muted">(optional)</span>
                <input
                  name="source_url"
                  type="url"
                  defaultValue={p?.source_url || ""}
                />
              </label>
              <div className="button-group">
                <label className="check-label">
                  <input
                    type="checkbox"
                    name="active"
                    defaultChecked={p?.active ?? true}
                  />{" "}
                  Visible in shop
                </label>
                <label className="check-label">
                  <input
                    type="checkbox"
                    name="featured"
                    defaultChecked={p?.featured ?? false}
                  />{" "}
                  Feature in glow edit
                </label>
              </div>
              <p className="muted">
                Setting stock replaces the current count. A change since this
                form opened will require you to reload before saving.
              </p>
              {error && (
                <p className="field-error" role="alert">
                  {error}
                </p>
              )}
              <button disabled={busy} className="button">
                {busy ? "Saving…" : "Save product"}
              </button>
            </form>
          </section>
        </div>
      )}
    </>
  );
}
