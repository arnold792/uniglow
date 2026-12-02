"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  MessageCircle,
  PackageCheck,
  Heart,
  SlidersHorizontal,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { categories } from "@/lib/types";
import { useStore } from "./store-provider";
import { HeroArt, ProductArt } from "./product-art";
import { ProductCard } from "./product-card";
import { money } from "@/lib/commerce";
export function LoadState() {
  const { loading, error, refresh } = useStore();
  return loading ? (
    <div className="empty-state" role="status">
      Gathering your beauty favourites…
    </div>
  ) : error ? (
    <div className="empty-state" role="alert">
      <h2>Our shelves are taking a moment.</h2>
      <p>{error}</p>
      <button className="button" onClick={() => void refresh()}>
        Try again
      </button>
    </div>
  ) : null;
}
export function Home() {
  const { products, settings } = useStore();
  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="eyebrow">
              <span className="little-star">✧</span> YOUR BEAUTY. YOUR RITUAL.
            </span>
            <h1>
              A little care.
              <br />A whole lot
              <br />
              of <em>glow.</em>
            </h1>
            <p>
              Discover beauty essentials for every version of you. From your
              daily skincare to your signature scent.
            </p>
            <div className="hero-buttons">
              <Link href="/shop" className="button">
                Shop your glow
              </Link>
              <a
                className="text-link"
                href={`https://wa.me/${settings.whatsapp_number}`}
                target="_blank"
                rel="noreferrer"
              >
                Need a little guidance?
              </a>
            </div>
            <div className="hero-note">
              <span>✦</span> Pick your favourites. Order on WhatsApp.
            </div>
          </div>
          <HeroArt />
        </div>
      </section>
      <section className="benefits container">
        <div>
          <PackageCheck />
          <span>
            Beauty, made personal
            <small>A collection for your everyday rituals</small>
          </span>
        </div>
        <div>
          <MessageCircle />
          <span>
            Easy WhatsApp ordering
            <small>Talk to a real person before you pay</small>
          </span>
        </div>
        <div>
          <Heart />
          <span>
            A little help goes a long way
            <small>Ask us about your next favourite</small>
          </span>
        </div>
      </section>
      <section className="section container">
        <div className="section-heading">
          <div>
            <span className="eyebrow">MEET YOUR EVERYDAY ESSENTIALS</span>
            <h2>There’s a glow for everyone.</h2>
          </div>
          <Link className="text-link" href="/shop">
            Explore all beauty
          </Link>
        </div>
        <div className="category-grid">
          {categories.map((c, i) => (
            <Link
              href={"/shop?category=" + encodeURIComponent(c)}
              key={c}
              className={"category-card category-" + i}
            >
              <div className="category-art">
                {
                  [
                    <Sparkles key="s" />,
                    <Heart key="h" />,
                    <span key="c">〰</span>,
                    <span key="p">✦</span>,
                    <span key="d">◒</span>,
                    <ShoppingBag key="b" />,
                  ][i]
                }
              </div>
              <span>{c}</span>
            </Link>
          ))}
        </div>
      </section>
      <section className="section container">
        <div className="section-heading">
          <div>
            <span className="eyebrow">THE UNIGLOW EDIT</span>
            <h2>Your shelf deserves these.</h2>
          </div>
          <Link className="text-link" href="/shop">
            See the whole collection
          </Link>
        </div>
        <LoadState />
        <div className="product-grid">
          {products
            .filter((p) => p.featured)
            .slice(0, 8)
            .map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
        </div>
      </section>
      <section className="ritual-banner container">
        <div>
          <span className="eyebrow">LESS CHECKOUT. MORE CONNECTION.</span>
          <h2>
            Your beauty bag.
            <br />
            Our WhatsApp. <em>Easy.</em>
          </h2>
        </div>
        <div>
          <p>
            Fill your bag with the things you love. Send us your order on
            WhatsApp, and we’ll help with availability, delivery and how to pay.
          </p>
          <a
            className="button button-dark"
            href={`https://wa.me/${settings.whatsapp_number}`}
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle size={19} /> Let’s find your glow
          </a>
        </div>
      </section>
      <section
        className="brand-strip container"
        aria-label="Brands in our starter collection"
      >
        <span>CeraVe</span>
        <span>GARNIER</span>
        <span>MAYBELLINE</span>
        <span>FENTY BEAUTY</span>
        <span>rabanne</span>
      </section>
    </>
  );
}
export function Shop() {
  const params = useSearchParams();
  const { products, loading, error } = useStore();
  const cat = params.get("category") || "All beauty";
  const q = params.get("q") || "";
  const [brand, setBrand] = useState("all");
  const [sort, setSort] = useState("featured");
  const [stockOnly, setStockOnly] = useState(false);
  let shown = products.filter(
    (p) =>
      (cat === "All beauty" || p.category === cat) &&
      (brand === "all" || p.brand === brand) &&
      (!stockOnly || p.stock > 0) &&
      `${p.name} ${p.brand} ${p.category}`
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  shown = [...shown].sort((a, b) =>
    sort === "price-low"
      ? (a.price_minor ?? Infinity) - (b.price_minor ?? Infinity)
      : sort === "price-high"
        ? (b.price_minor ?? -1) - (a.price_minor ?? -1)
        : sort === "name"
          ? a.name.localeCompare(b.name)
          : Number(b.featured) - Number(a.featured),
  );
  return (
    <main className="container shop-main">
      <div className="breadcrumb">
        <Link href="/">Home</Link> / Shop
      </div>
      <div className="shop-title">
        <span className="eyebrow">YOUR NEXT FAVOURITE IS HERE</span>
        <h1>
          {q
            ? `Results for “${q}”`
            : cat === "All beauty"
              ? "Your kind of beautiful."
              : cat}
        </h1>
        <p>Thoughtful little additions to your everyday beauty ritual.</p>
      </div>
      <div className="shop-layout">
        <aside className="shop-sidebar">
          <h3>Shop the collection</h3>
          {["All beauty", ...categories].map((c) => (
            <Link
              key={c}
              href={
                c === "All beauty"
                  ? "/shop"
                  : "/shop?category=" + encodeURIComponent(c)
              }
              className={cat === c ? "selected" : ""}
            >
              {c}
              <span>
                {
                  products.filter((p) => c === "All beauty" || p.category === c)
                    .length
                }
              </span>
            </Link>
          ))}
          <label className="field-label">
            Brand
            <select value={brand} onChange={(e) => setBrand(e.target.value)}>
              <option value="all">All brands</option>
              {Array.from(new Set(products.map((p) => p.brand)))
                .sort()
                .map((b) => (
                  <option key={b}>{b}</option>
                ))}
            </select>
          </label>
          <label className="check-label">
            <input
              type="checkbox"
              checked={stockOnly}
              onChange={(e) => setStockOnly(e.target.checked)}
            />{" "}
            In stock only
          </label>
        </aside>
        <div className="shop-results">
          <div className="results-bar">
            <span>{shown.length} beauty essentials</span>
            <label>
              <SlidersHorizontal size={16} />
              <span className="sr-only">Sort products</span>
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="featured">The glow edit first</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
                <option value="name">Name: A to Z</option>
              </select>
            </label>
          </div>
          <LoadState />
          {!loading && !error && !shown.length ? (
            <div className="empty-state">
              <h2>No matches just yet.</h2>
              <p>Try a different search or explore another category.</p>
              <Link className="button" href="/shop">
                Browse all beauty
              </Link>
            </div>
          ) : (
            <div className="product-grid shop-products">
              {shown.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
export function ProductDetail({ slug }: { slug: string }) {
  const { products, loading, error, add, settings } = useStore();
  const p = products.find((p) => p.slug === slug);
  if (loading || error)
    return (
      <main className="container">
        <LoadState />
      </main>
    );
  if (!p)
    return (
      <main className="container empty-state">
        <h1>We couldn’t find that product.</h1>
        <Link href="/shop" className="button">
          Back to the collection
        </Link>
      </main>
    );
  return (
    <main className="container product-detail">
      <div className="breadcrumb">
        <Link href="/">Home</Link> / <Link href="/shop">Shop</Link> /{" "}
        {p.category}
      </div>
      <div className="detail-grid">
        <div className="detail-art">
          <ProductArt product={p} />
          <small>Product artwork is illustrative. Packaging may vary.</small>
        </div>
        <div className="detail-copy">
          <span className="eyebrow">
            {p.brand} · {p.category}
          </span>
          <h1>{p.name}</h1>
          <p className="muted">{p.size}</p>
          <strong className="detail-price">
            {p.price_minor ? money(p.price_minor) : "Price coming soon"}
          </strong>
          <p>{p.description}</p>
          <p className="availability">
            {p.stock > 0 ? `${p.stock} available` : "Currently out of stock"} ·
            SKU {p.sku}
          </p>
          <button
            className="button"
            disabled={!p.price_minor || p.stock < 1}
            onClick={() => add(p.id)}
          >
            <ShoppingBag size={19} /> Add to beauty bag
          </button>
          <a
            className="text-link detail-help"
            href={`https://wa.me/${settings.whatsapp_number}?text=${encodeURIComponent("Hello! I have a question about " + p.brand + " " + p.name + " (" + p.sku + ").")}`}
            target="_blank"
            rel="noreferrer"
          >
            Ask us about this product
          </a>
          <div className="detail-note">
            <MessageCircle size={22} />
            <p>
              Your order goes to WhatsApp. We’ll confirm availability and
              delivery before sharing the payment method.
            </p>
          </div>
        </div>
      </div>
      <section className="section">
        <h2>A little more to love.</h2>
        <div className="product-grid">
          {products
            .filter((x) => x.category === p.category && x.id !== p.id)
            .slice(0, 4)
            .map((x) => (
              <ProductCard key={x.id} product={x} />
            ))}
        </div>
      </section>
    </main>
  );
}
