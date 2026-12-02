"use client";
import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Monitor,
  Settings as SettingsIcon,
  LogOut,
  RefreshCw,
  Store,
  Menu,
  X,
  MessageCircle,
} from "lucide-react";
import { browserSupabase, adminFetch } from "@/lib/supabase-browser";
import { money } from "@/lib/commerce";
import type { Product, Settings, Order } from "@/lib/types";
import { useStore } from "./store-provider";
import { AdminInventory } from "./admin-inventory";
import { AdminOrders } from "./admin-orders";
import { AdminPOS } from "./admin-pos";
interface Metrics {
  revenue_today: number;
  paid_orders: number;
  pending_orders: number;
  low_stock: number;
  unpriced: number;
  stock_units: number;
}
interface Movement {
  id: number;
  product_id: string;
  delta: number;
  reason: string;
  created_at: string;
}
interface AdminData {
  products: Product[];
  settings: Settings;
  metrics: Metrics;
  recent: Order[];
  movements: Movement[];
}
type Tab = "overview" | "products" | "orders" | "pos" | "settings";
const tabs = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "products", label: "Products & stock", icon: Package },
  { key: "orders", label: "Orders", icon: ShoppingBag },
  { key: "pos", label: "Point of sale", icon: Monitor },
  { key: "settings", label: "Shop settings", icon: SettingsIcon },
] as const;
export function Admin() {
  const { toast, refresh: refreshShop } = useStore();
  const [session, setSession] = useState(false);
  const [ready, setReady] = useState(false);
  const [data, setData] = useState<AdminData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<Tab>("overview");
  const [menu, setMenu] = useState(false);
  const supabase = browserSupabase();
  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const d = await adminFetch<AdminData>("/api/admin/bootstrap");
      setData(d);
      setError("");
      await refreshShop();
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Could not load the dashboard.",
      );
    } finally {
      setLoading(false);
    }
  }, [refreshShop]);
  useEffect(() => {
    const db = browserSupabase();
    if (!db) {
      setReady(true);
      return;
    }
    db.auth.getSession().then(({ data }) => {
      setSession(!!data.session);
      setReady(true);
    });
    const { data: sub } = db.auth.onAuthStateChange((_event, s) => {
      setSession(!!s);
      if (!s) setData(null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (session) void refresh();
  }, [session, refresh]);
  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!supabase) return;
    setLoading(true);
    setError("");
    const f = new FormData(e.currentTarget);
    const { error } = await supabase.auth.signInWithPassword({
      email: String(f.get("email")),
      password: String(f.get("password")),
    });
    if (error) setError(error.message);
    setLoading(false);
  }
  async function logout() {
    await supabase?.auth.signOut();
    setData(null);
    setSession(false);
    setError("");
  }
  const notify = (s: string) => toast(s);
  if (!ready)
    return <main className="empty-state">Opening the owner’s space…</main>;
  if (!supabase)
    return (
      <main className="admin-login">
        <Link href="/" className="logo">
          uni<span>glow</span>
          <small>BEAUTY SPOT</small>
        </Link>
        <section className="login-panel">
          <span className="eyebrow">OWNER SETUP</span>
          <h1>Your shop starts here.</h1>
          <p>
            The storefront is in preview mode. Follow the README in your ZIP to
            connect Supabase and activate secure administration.
          </p>
          <ol>
            <li>Create your Supabase project.</li>
            <li>Run the migration and starter catalogue SQL.</li>
            <li>Add the environment values in .env.local.</li>
            <li>Create an Auth user and add their ID to admin_users.</li>
            <li>Set your prices and stock, then test checkout.</li>
          </ol>
          <p>
            Your WhatsApp number is already configured as{" "}
            <b>+254 797 270 017</b>.
          </p>
          <Link className="button" href="/shop">
            View the shop preview
          </Link>
        </section>
      </main>
    );
  if (!session)
    return (
      <main className="admin-login">
        <Link href="/" className="logo">
          uni<span>glow</span>
          <small>BEAUTY SPOT</small>
        </Link>
        <form className="login-panel" onSubmit={login}>
          <span className="eyebrow">THE OWNER’S SPACE</span>
          <h1>Hello, glow keeper.</h1>
          <p>Sign in to manage your shop, stock and sales.</p>
          <label>
            Email
            <input name="email" type="email" required autoComplete="username" />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              required
              autoComplete="current-password"
            />
          </label>
          {error && (
            <p className="field-error" role="alert">
              {error}
            </p>
          )}
          <button disabled={loading} className="button">
            {loading ? "Signing in…" : "Sign in securely"}
          </button>
          <p className="muted">
            Accounts are created by the owner in Supabase. Need a password
            reset? Ask the project administrator.
          </p>
          <Link href="/" className="text-link">
            Return to the shop
          </Link>
        </form>
      </main>
    );
  return (
    <main className="admin-app">
      <aside className={"admin-sidebar " + (menu ? "is-open" : "")}>
        <Link href="/" className="logo">
          uni<span>glow</span>
          <small>OWNER’S SPACE</small>
        </Link>
        <nav aria-label="Admin sections">
          {tabs.map((t) => (
            <button
              key={t.key}
              className={tab === t.key ? "active" : ""}
              onClick={() => {
                setTab(t.key);
                setMenu(false);
              }}
            >
              <t.icon size={20} />
              {t.label}
              {t.key === "orders" && !!data?.metrics.pending_orders && (
                <b>{data.metrics.pending_orders}</b>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <Link href="/shop">
            <Store size={18} /> View your shop
          </Link>
          <button onClick={() => void logout()}>
            <LogOut size={18} /> Sign out
          </button>
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-top">
          <div>
            <button
              className="icon-button mobile-menu"
              onClick={() => setMenu(!menu)}
              aria-label="Toggle admin menu"
            >
              {menu ? <X /> : <Menu />}
            </button>
            <span>
              Uniglow Beauty Spot{" "}
              <span className="muted">
                / {tabs.find((t) => t.key === tab)?.label}
              </span>
            </span>
          </div>
          <button
            className="button button-small button-outline"
            disabled={loading}
            onClick={() => void refresh()}
          >
            <RefreshCw size={15} />
            {loading ? "Refreshing…" : "Refresh"}
          </button>
        </header>
        <div className="admin-content">
          {error && (
            <div className="field-error" role="alert">
              {error}{" "}
              <button className="text-link" onClick={() => void logout()}>
                Sign out
              </button>
            </div>
          )}
          {!data ? (
            <div className="empty-state">
              {loading
                ? "Loading your shop…"
                : "Unable to open the dashboard. Check account access and try Refresh."}
            </div>
          ) : (
            <>
              {tab === "overview" && (
                <>
                  <div className="admin-section-heading">
                    <div>
                      <span className="eyebrow">A GOOD DAY TO GLOW</span>
                      <h1>Your shop, at a glance.</h1>
                      <p>
                        Online orders and in-store sales, together in one place.
                      </p>
                    </div>
                    <button className="button" onClick={() => setTab("pos")}>
                      <Monitor size={18} /> Open point of sale
                    </button>
                  </div>
                  <div className="metrics-grid">
                    {[
                      [
                        "Today’s item sales",
                        money(data.metrics.revenue_today),
                        "Nairobi time · paid & fulfilled orders",
                      ],
                      [
                        "Waiting for you",
                        data.metrics.pending_orders,
                        "Pending WhatsApp orders",
                      ],
                      [
                        "Stock running low",
                        data.metrics.low_stock,
                        "Products at or below their alert level",
                      ],
                      [
                        "Units on the shelf",
                        data.metrics.stock_units,
                        "Available across active products",
                      ],
                    ].map(([label, value, note]) => (
                      <div className="metric-card" key={label}>
                        <span>{label}</span>
                        <strong>{value}</strong>
                        <small>{note}</small>
                      </div>
                    ))}
                  </div>
                  {data.metrics.unpriced > 0 && (
                    <div className="notice">
                      <b>{data.metrics.unpriced} products need a price.</b>{" "}
                      Their catalogue details are ready. Set prices and actual
                      stock to make them available to buy.{" "}
                      <button
                        className="text-link"
                        onClick={() => setTab("products")}
                      >
                        Manage products
                      </button>
                    </div>
                  )}
                  <div className="dashboard-grid">
                    <section className="admin-card">
                      <div className="card-heading">
                        <h3>Latest orders</h3>
                        <button
                          className="text-link"
                          onClick={() => setTab("orders")}
                        >
                          View all
                        </button>
                      </div>
                      {data.recent.length ? (
                        data.recent.map((o) => (
                          <div className="activity-row" key={o.id}>
                            <div>
                              <strong>{o.customer_name}</strong>
                              <small>
                                {o.order_number} ·{" "}
                                {o.channel === "pos" ? "In-store" : "WhatsApp"}
                              </small>
                            </div>
                            <div>
                              <strong>{money(o.total_minor)}</strong>
                              <span className={"badge badge-" + o.status}>
                                {o.status}
                              </span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="muted padded">
                          Your first orders will appear here.
                        </p>
                      )}
                    </section>
                    <section className="admin-card">
                      <div className="card-heading">
                        <h3>Stock watch</h3>
                        <Package size={20} />
                      </div>
                      {data.products
                        .filter(
                          (p) => p.active && p.stock <= p.low_stock_threshold,
                        )
                        .slice(0, 6)
                        .map((p) => (
                          <div className="activity-row" key={p.id}>
                            <div>
                              <strong>{p.name}</strong>
                              <small>
                                {p.brand} · {p.sku}
                              </small>
                            </div>
                            <b className="low-stock">{p.stock} left</b>
                          </div>
                        ))}
                      {!data.metrics.low_stock && (
                        <p className="padded muted">
                          All your active products are above their stock alert
                          levels.
                        </p>
                      )}
                    </section>
                  </div>
                  <section className="admin-card">
                    <div className="card-heading">
                      <h3>Recent inventory activity</h3>
                      <span className="muted">Latest 30 movements</span>
                    </div>
                    <div className="table-scroll">
                      <table>
                        <thead>
                          <tr>
                            <th>Product</th>
                            <th>Change</th>
                            <th>Reason</th>
                            <th>Time</th>
                          </tr>
                        </thead>
                        <tbody>
                          {data.movements.map((m) => (
                            <tr key={m.id}>
                              <td>
                                {data.products.find(
                                  (p) => p.id === m.product_id,
                                )?.name || m.product_id}
                              </td>
                              <td
                                className={
                                  m.delta < 0 ? "low-stock" : "positive"
                                }
                              >
                                {m.delta > 0 ? "+" : ""}
                                {m.delta}
                              </td>
                              <td>{m.reason}</td>
                              <td>
                                {new Date(m.created_at).toLocaleString(
                                  "en-KE",
                                  { timeZone: "Africa/Nairobi" },
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {!data.movements.length && (
                        <p className="padded muted">
                          Stock changes will be recorded here.
                        </p>
                      )}
                    </div>
                  </section>
                </>
              )}
              {tab === "products" && (
                <AdminInventory
                  products={data.products}
                  refresh={refresh}
                  notify={notify}
                />
              )}
              {tab === "orders" && (
                <AdminOrders
                  settings={data.settings}
                  refresh={refresh}
                  notify={notify}
                />
              )}
              {tab === "pos" && (
                <AdminPOS
                  products={data.products}
                  settings={data.settings}
                  refresh={refresh}
                  notify={notify}
                />
              )}
              {tab === "settings" && (
                <AdminSettings
                  settings={data.settings}
                  refresh={refresh}
                  notify={notify}
                />
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
function AdminSettings({
  settings,
  refresh,
  notify,
}: {
  settings: Settings;
  refresh: () => Promise<void>;
  notify: (s: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const f = new FormData(e.currentTarget);
    try {
      await adminFetch("/api/admin/settings", {
        method: "POST",
        body: JSON.stringify({
          store_name: f.get("store_name"),
          whatsapp_number: f.get("whatsapp_number"),
          pickup_note: f.get("pickup_note"),
        }),
      });
      notify("Shop settings saved.");
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save settings.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="admin-section-heading">
        <div>
          <h2>Shop settings</h2>
          <p>A personal touch for every order.</p>
        </div>
      </div>
      <form
        className="admin-card settings-form"
        onSubmit={save}
        key={JSON.stringify(settings)}
      >
        <label>
          Store name (receipts & footer)
          <input
            name="store_name"
            required
            minLength={2}
            maxLength={100}
            defaultValue={settings.store_name}
          />
        </label>
        <label>
          WhatsApp number for orders
          <input
            name="whatsapp_number"
            type="tel"
            required
            maxLength={30}
            defaultValue={settings.whatsapp_number}
          />
        </label>
        <p className="muted">
          Use the international format, for example 254797270017.
        </p>
        <label>
          Collection instructions
          <textarea
            name="pickup_note"
            maxLength={500}
            defaultValue={settings.pickup_note}
          />
        </label>
        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
        <button className="button" disabled={busy}>
          {busy ? "Saving…" : "Save settings"}
        </button>
        <div className="notice">
          <MessageCircle size={22} />
          <p>
            Customers are taken to WhatsApp with a prepared message. They must
            tap Send. Confirm availability and any delivery charge, then provide
            your chosen payment method in the conversation.
          </p>
        </div>
      </form>
    </>
  );
}
