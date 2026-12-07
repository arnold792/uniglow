"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  lazy,
  Suspense,
  useState,
  type ReactNode,
} from "react";
import type { CartLine, Product, Settings } from "@/lib/types";
import { defaultSettings } from "@/lib/types";
const MiniCartDrawer = lazy(() =>
  import("./mini-cart-drawer").then((module) => ({
    default: module.MiniCartDrawer,
  })),
);
interface Store {
  products: Product[];
  settings: Settings;
  demo: boolean;
  loading: boolean;
  error: string;
  cart: CartLine[];
  favorites: string[];
  miniCartOpen: boolean;
  lastAddedId: string | null;
  add: (id: string) => void;
  toggleFavorite: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  refresh: () => Promise<void>;
  toast: (text: string) => void;
}
const Context = createContext<Store | null>(null);
export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState(defaultSettings);
  const [demo, setDemo] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [miniCartOpen, setMiniCartOpen] = useState(false);
  const [miniCartMounted, setMiniCartMounted] = useState(false);
  const [lastAddedId, setLastAddedId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");
  const refresh = useCallback(async () => {
    try {
      const r = await fetch("/api/catalogue", { cache: "no-store" });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setProducts(d.products);
      setSettings(d.settings);
      setDemo(d.demo);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load products.");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void refresh();
    const onFocus = () => void refresh();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [refresh]);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("uniglow-cart-v1") || "[]");
      if (Array.isArray(saved))
        setCart(
          saved
            .filter(
              (x) =>
                typeof x.productId === "string" &&
                Number.isInteger(x.quantity) &&
                x.quantity > 0 &&
                x.quantity <= 999,
            )
            .slice(0, 50),
        );
    } catch {}
    try {
      const savedFavorites = JSON.parse(
        localStorage.getItem("uniglow-favorites-v1") || "[]",
      );
      if (Array.isArray(savedFavorites))
        setFavorites(
          savedFavorites
            .filter((id): id is string => typeof id === "string")
            .slice(0, 200),
        );
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) localStorage.setItem("uniglow-cart-v1", JSON.stringify(cart));
  }, [cart, ready]);
  useEffect(() => {
    if (ready)
      localStorage.setItem("uniglow-favorites-v1", JSON.stringify(favorites));
  }, [favorites, ready]);
  useEffect(() => {
    if (!message) return;
    const id = setTimeout(() => setMessage(""), 3000);
    return () => clearTimeout(id);
  }, [message]);
  function add(id: string) {
    const product = products.find((p) => p.id === id);
    if (!product || !product.price_minor || product.stock < 1) return;
    const currentQuantity = cart.find((line) => line.productId === id)?.quantity || 0;
    if (currentQuantity >= Math.min(product.stock, 999)) {
      setMessage("You have reached the available quantity.");
      return;
    }
    setLastAddedId(id);
    setMiniCartMounted(true);
    setMiniCartOpen(true);
    setCart((prev) => {
      const qty = prev.find((l) => l.productId === id)?.quantity || 0;
      if (qty >= Math.min(product.stock, 999)) {
        setMessage("You have reached the available quantity.");
        return prev;
      }
      return qty
        ? prev.map((l) =>
            l.productId === id ? { ...l, quantity: l.quantity + 1 } : l,
          )
        : [...prev, { productId: id, quantity: 1 }];
    });
    setMessage("");
  }
  function setQty(id: string, qty: number) {
    setCart((prev) =>
      qty <= 0
        ? prev.filter((l) => l.productId !== id)
        : prev.map((l) =>
            l.productId === id
              ? { ...l, quantity: Math.min(999, Math.floor(qty)) }
              : l,
          ),
    );
  }
  function toggleFavorite(id: string) {
    setFavorites((prev) =>
      prev.includes(id)
        ? prev.filter((favorite) => favorite !== id)
        : [...prev, id],
    );
  }
  return (
    <Context.Provider
      value={{
        products,
        settings,
        demo,
        loading,
        error,
        cart,
        favorites,
        miniCartOpen,
        lastAddedId,
        add,
        toggleFavorite,
        setQty,
        clear: () => setCart([]),
        refresh,
        toast: setMessage,
      }}
    >
      {children}
      <Suspense fallback={null}>
        {miniCartMounted && (
          <MiniCartDrawer
            open={miniCartOpen}
            onClose={() => setMiniCartOpen(false)}
            products={products}
            cart={cart}
            lastAddedId={lastAddedId}
          />
        )}
      </Suspense>
      {message && (
        <div className="toast" role="status">
          {message}
        </div>
      )}
    </Context.Provider>
  );
}
export function useStore() {
  const value = useContext(Context);
  if (!value) throw new Error("Store provider missing");
  return value;
}
