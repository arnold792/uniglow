"use client";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  MessageCircle,
  PackageCheck,
  Heart,
  SlidersHorizontal,
  ShoppingBag,
  Sparkles,
  MapPin,
  ArrowUpRight,
} from "lucide-react";
import { categories } from "@/lib/types";
import { useStore } from "./store-provider";
import { HeroArt, ProductArt } from "./product-art";
import { ProductCard } from "./product-card";
import { ProductRail } from "./product-rail";
import { BeautyFinder } from "./beauty-finder";
import { money } from "@/lib/commerce";

const PRODUCTS_PER_PAGE = 12;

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
  const reduceMotion = useReducedMotion();
  const featured = products.filter((p) => p.featured).slice(0, 8);
  const categoryImages = [
    "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=700&q=85",
    "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=700&q=85",
    "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=700&q=85",
    "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=700&q=85",
    "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=700&q=85",
    "https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?auto=format&fit=crop&w=700&q=85",
  ];
  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <motion.div
            className="hero-copy"
            initial={reduceMotion ? false : { opacity: 0, y: 22 }}
            animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="eyebrow"><span className="little-star">✧</span> BEAUTY SHOP IN CHUKA · NEAR CHUKA UNIVERSITY</span>
            <motion.h1 initial={reduceMotion ? false : { opacity: 0, y: 18 }} animate={reduceMotion ? undefined : { opacity: 1, y: 0 }} transition={{ duration: 0.58, delay: 0.1 }}>Discover your<br />everyday <em>glow.</em></motion.h1>
            <motion.p initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={reduceMotion ? undefined : { opacity: 1, y: 0 }} transition={{ duration: 0.48, delay: 0.22 }}>Discover skincare, makeup, haircare and fragrances chosen to make your everyday routine feel a little more special. Visit us at 100 Metres in Ndagani, Chuka, near Chuka University.</motion.p>
            <motion.div className="hero-buttons" initial={reduceMotion ? false : { opacity: 0, y: 10 }} animate={reduceMotion ? undefined : { opacity: 1, y: 0 }} transition={{ duration: 0.42, delay: 0.34 }}>
              <Link href="/shop" className="button">Explore the collection</Link>
              <a className="text-link" href={`https://wa.me/${settings.whatsapp_number}`} target="_blank" rel="noreferrer">Talk to our beauty team</a>
            </motion.div>
            <motion.div className="hero-note" initial={reduceMotion ? false : { opacity: 0 }} animate={reduceMotion ? undefined : { opacity: 1 }} transition={{ duration: 0.4, delay: 0.5 }}><span>✦</span> Choose your favourites. We’ll take care of the rest.</motion.div>
          </motion.div>
          <HeroArt />
        </div>
      </section>
      <section className="benefits container" aria-label="Shopping with Uniglow">
        <motion.div initial={reduceMotion ? false : { opacity: 0, y: 14 }} whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.42 }}><PackageCheck /><span>Beauty essentials<small>Explore everyday favourites</small></span></motion.div>
        <motion.div initial={reduceMotion ? false : { opacity: 0, y: 14 }} whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.42, delay: 0.08 }}><MessageCircle /><span>Personal WhatsApp ordering<small>Speak to us before you pay</small></span></motion.div>
        <motion.div initial={reduceMotion ? false : { opacity: 0, y: 14 }} whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.42, delay: 0.16 }}><Heart /><span>A more personal touch<small>Real help when you need it</small></span></motion.div>
      </section>
      <motion.div
        className="beauty-marquee"
        aria-hidden="true"
        initial={reduceMotion ? false : { opacity: 0 }}
        whileInView={reduceMotion ? undefined : { opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.45 }}
      >
        <div className="beauty-marquee-track" aria-hidden="true">
          {[0, 1].map((copy) => (
            <div className="beauty-marquee-group" key={copy}>
              <span>Your beauty, your glow</span><i>✦</i>
              <span>Discover your signature scent</span><i>✦</i>
              <span>Skincare for your everyday ritual</span><i>✦</i>
              <span>Make room for a little glow</span><i>✦</i>
            </div>
          ))}
        </div>
      </motion.div>
      <section className="section container home-categories">
        <motion.div className="section-heading" initial={reduceMotion ? false : { opacity: 0, y: 16 }} whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.48 }}><div><span className="eyebrow">A LITTLE SOMETHING FOR EVERY YOU</span><h2>Make room for a little glow.</h2><p className="muted">Browse the beauty shelf by the things you love most.</p></div><Link className="text-link" href="/shop">Shop all categories</Link></motion.div>
        <div className="category-grid">
          {categories.map((c, i) => (
            <motion.div key={c} initial={reduceMotion ? false : { opacity: 0, y: 18 }} whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.44, delay: reduceMotion ? 0 : i * 0.055 }} whileHover={reduceMotion ? undefined : { y: -5 }}>
            <Link href={"/shop?category=" + encodeURIComponent(c)} className={"category-card category-photo-card category-" + i}>
              <div className="category-photo-wrap">
                <Image
                  src={categoryImages[i]}
                  alt={c + " beauty collection"}
                  fill
                  sizes="(max-width: 640px) 46vw, (max-width: 900px) 30vw, 18vw"
                />
              </div>
              <span>{c}</span><small>Explore edit <span aria-hidden="true">↗</span></small>
            </Link>
            </motion.div>
          ))}
        </div>
      </section>
      <section className="section container">
        <motion.div className="section-heading" initial={reduceMotion ? false : { opacity: 0, y: 16 }} whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.48 }}><div><span className="eyebrow">THE UNIGLOW EDIT</span><h2>Little favourites. Big feel-good energy.</h2><p className="muted">A few highlights from our beauty collection.</p></div><Link className="text-link" href="/shop">Discover everything</Link></motion.div>
        <LoadState />
        <ProductRail products={featured} />
      </section>
      <section className="home-editorial container">
        <motion.div className="home-editorial-image" initial={reduceMotion ? false : { opacity: 0, x: -20 }} whileInView={reduceMotion ? undefined : { opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}><img src="https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=1200&q=88" alt="A calm skincare and self-care arrangement" loading="lazy" /></motion.div>
        <motion.div className="home-editorial-copy" initial={reduceMotion ? false : { opacity: 0, x: 20 }} whileInView={reduceMotion ? undefined : { opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.08 }}><span className="eyebrow">YOUR ROUTINE, YOUR RULES</span><h2>Small rituals.<br /><em>Beautiful</em> moments.</h2><p>From the first step of your skincare routine to the scent that stays with you, find little ways to make every day feel more like yours.</p><Link className="button" href="/shop">Find your next favourite</Link></motion.div>
      </section>
      <div className="container"><BeautyFinder /></div>
      <section className="ritual-banner container">
        <motion.div initial={reduceMotion ? false : { opacity: 0, y: 16 }} whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}><span className="eyebrow">A PERSONAL WAY TO SHOP</span><h2>Your beauty bag.<br />Our WhatsApp. <em>Easy.</em></h2></motion.div>
        <motion.div initial={reduceMotion ? false : { opacity: 0, y: 16 }} whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.08 }}><p>Choose the products you love and send your order to us on WhatsApp. We’ll personally confirm availability, delivery or collection, and the payment details before you pay.</p><a className="button button-dark" href={`https://wa.me/${settings.whatsapp_number}`} target="_blank" rel="noreferrer"><MessageCircle size={19} /> Let’s talk beauty</a></motion.div>
      </section>
      <motion.section className="local-visit container" aria-labelledby="local-visit-title" initial={reduceMotion ? false : { opacity: 0, y: 20 }} whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.18 }} transition={{ duration: 0.58 }}>
        <div className="local-visit-image">
          <Image
            src="https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1000&q=85"
            alt="Skincare and beauty products arranged for a daily self-care routine"
            fill
            sizes="(max-width: 640px) 90vw, (max-width: 900px) 42vw, 48vw"
          />
          <span>CHUKA · THARAKA-NITHI</span>
        </div>
        <div className="local-visit-copy">
          <span className="eyebrow">YOUR NEIGHBOURHOOD BEAUTY SPOT</span>
          <h2 id="local-visit-title">A little glow, close to campus.</h2>
          <p>
            Find Uniglow Beauty Spot at 100 Metres, Ndagani, Chuka, near Chuka
            University. Browse online, then visit or message us to confirm
            product availability and collection details.
          </p>
          <a
            className="local-visit-link"
            href="https://www.google.com/maps/search/?api=1&query=Uniglow+Beauty+Spot%2C+MMJ5%2BXJ2%2C+100+Metres%2C+Ndagani%2C+Chuka%2C+Kenya"
            target="_blank"
            rel="noreferrer"
          >
            <MapPin size={18} /> 100 Metres, Ndagani, Chuka
            <ArrowUpRight size={16} />
          </a>
        </div>
      </motion.section>
      <motion.section className="brand-strip container" aria-label="Brands in our starter collection" initial={reduceMotion ? false : { opacity: 0 }} whileInView={reduceMotion ? undefined : { opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.6 }}><span>CeraVe</span><span>GARNIER</span><span>MAYBELLINE</span><span>FENTY BEAUTY</span><span>rabanne</span></motion.section>
    </>
  );
}
export function Shop() {
  const params = useSearchParams();
  const { products, loading, error, favorites } = useStore();
  const reduceMotion = useReducedMotion();
  const cat = params.get("category") || "All beauty";
  const q = params.get("q") || "";
  const favoritesQuery = params.get("favorites") === "1";
  const [brand, setBrand] = useState("all");
  const [sort, setSort] = useState("featured");
  const [stockOnly, setStockOnly] = useState(false);
  const [favoritesOnly, setFavoritesOnly] = useState(favoritesQuery);
  const [page, setPage] = useState(1);
  useEffect(() => {
    setPage(1);
  }, [cat, q, brand, sort, stockOnly, favoritesOnly]);
  useEffect(() => {
    setFavoritesOnly(favoritesQuery);
  }, [favoritesQuery]);
  let shown = products.filter(
    (p) =>
      (cat === "All beauty" || p.category === cat) &&
      (brand === "all" || p.brand === brand) &&
      (!stockOnly || p.stock > 0) &&
      (!favoritesOnly || favorites.includes(p.id)) &&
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
  const pageCount = Math.max(1, Math.ceil(shown.length / PRODUCTS_PER_PAGE));
  const currentPage = Math.min(page, pageCount);
  const pagedProducts = shown.slice(
    (currentPage - 1) * PRODUCTS_PER_PAGE,
    currentPage * PRODUCTS_PER_PAGE,
  );
  return (
    <main className="container shop-main">
      <div className="breadcrumb">
        <Link href="/">Home</Link> / Shop
      </div>
      <motion.div className="shop-title" initial={reduceMotion ? false : { opacity: 0, y: 16 }} animate={reduceMotion ? undefined : { opacity: 1, y: 0 }} transition={{ duration: 0.48 }}>
        <span className="eyebrow">YOUR NEXT FAVOURITE IS HERE</span>
        <h1>
          {q
            ? `Results for “${q}”`
            : cat === "All beauty"
              ? "Your kind of beautiful."
              : cat}
        </h1>
        <p>Thoughtful little additions to your everyday beauty ritual.</p>
      </motion.div>
      <div className="shop-layout">
        <motion.aside className="shop-sidebar" initial={reduceMotion ? false : { opacity: 0, x: -14 }} animate={reduceMotion ? undefined : { opacity: 1, x: 0 }} transition={{ duration: 0.48, delay: 0.06 }}>
          <h2>Shop the collection</h2>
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
          <label className="check-label">
            <input
              type="checkbox"
              checked={favoritesOnly}
              onChange={(event) => setFavoritesOnly(event.target.checked)}
            />{" "}
            Saved favourites ({favorites.length})
          </label>
        </motion.aside>
        <div className="shop-results">
          <motion.div className="results-bar" layout initial={reduceMotion ? false : { opacity: 0, y: 10 }} animate={reduceMotion ? undefined : { opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
            <span>
              {shown.length === 0
                ? "No beauty essentials"
                : `Showing ${(currentPage - 1) * PRODUCTS_PER_PAGE + 1}–${Math.min(
                    currentPage * PRODUCTS_PER_PAGE,
                    shown.length,
                  )} of ${shown.length} beauty essentials`}
            </span>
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
          </motion.div>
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
            <motion.div className="product-grid shop-products" layout>
              <AnimatePresence initial={false}>
                {pagedProducts.map((p, i) => (
                  <ProductCard key={p.id} product={p} index={i} />
                ))}
              </AnimatePresence>
            </motion.div>
          )}
          {!loading && !error && pageCount > 1 && (
            <nav className="shop-pagination" aria-label="Product pages">
              <button
                className="button button-outline button-small"
                type="button"
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
              >
                Previous
              </button>
              <span aria-live="polite">
                Page {currentPage} of {pageCount}
              </span>
              <button
                className="button button-outline button-small"
                type="button"
                disabled={currentPage === pageCount}
                onClick={() => setPage(currentPage + 1)}
              >
                Next
              </button>
            </nav>
          )}
        </div>
      </div>
    </main>
  );
}
export function ProductDetail({ slug }: { slug: string }) {
  const { products, loading, error, add, settings } = useStore();
  const reduceMotion = useReducedMotion();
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
        <motion.div className="detail-art" initial={reduceMotion ? false : { opacity: 0, scale: 0.98 }} animate={reduceMotion ? undefined : { opacity: 1, scale: 1 }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
          <ProductArt product={p} />
          <small>Product artwork is illustrative. Packaging may vary.</small>
        </motion.div>
        <motion.div className="detail-copy" initial={reduceMotion ? false : { opacity: 0, y: 16 }} animate={reduceMotion ? undefined : { opacity: 1, y: 0 }} transition={{ duration: 0.52, delay: 0.08 }}>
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
        </motion.div>
      </div>
      <section className="section">
        <motion.h2 initial={reduceMotion ? false : { opacity: 0, y: 12 }} whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.42 }}>A little more to love.</motion.h2>
        <div className="product-grid">
          {products
            .filter((x) => x.category === p.category && x.id !== p.id)
            .slice(0, 4)
            .map((x, i) => (
              <ProductCard key={x.id} product={x} index={i} />
            ))}
        </div>
      </section>
    </main>
  );
}
