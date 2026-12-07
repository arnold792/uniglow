"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Search,
  ShoppingBag,
  Menu,
  X,
  MessageCircle,
  Sparkles,
  MapPin,
  Heart,
} from "lucide-react";
import { useStore } from "./store-provider";
export function Header() {
  const { cart, demo, settings, products, favorites } = useStore();
  const reduceMotion = useReducedMotion();
  const itemCount = cart.reduce((sum, line) => sum + line.quantity, 0);
  const [menu, setMenu] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const router = useRouter();
  const path = usePathname();
  const searchSuggestions =
    searchTerm.trim().length >= 2
      ? products
          .filter((product) =>
            `${product.name} ${product.brand} ${product.category}`
              .toLowerCase()
              .includes(searchTerm.trim().toLowerCase()),
          )
          .slice(0, 8)
      : [];
  function search(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const query = new FormData(e.currentTarget).get("q");
    router.push("/shop?q=" + encodeURIComponent(String(query)));
    setMenu(false);
  }
  if (path.startsWith("/admin")) return null;
  return (
    <>
      <div className="store-announcements" role="region" aria-label="Store information">
        {demo && (
          <div className="demo-strip">
            Preview mode · sample prices and stock · connect Supabase to accept
            orders
          </div>
        )}
        <div className="announcement">
          Your next beauty ritual starts here.{" "}
          <a
            href={`https://wa.me/${settings.whatsapp_number}`}
            target="_blank"
            rel="noreferrer"
          >
            Let’s chat on WhatsApp
          </a>
        </div>
      </div>
      <header className="header">
        <div className="container header-main">
          <Link href="/" className="logo" aria-label="Uniglow Beauty Spot home">
            uni<span>glow</span>
            <small>BEAUTY SPOT</small>
          </Link>
          <form className="search" onSubmit={search}>
            <Search size={19} />
            <input
              aria-label="Search beauty products"
              name="q"
              list="beauty-search-suggestions"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Find your next beauty favourite…"
            />
            <datalist id="beauty-search-suggestions">
              {searchSuggestions.map((product) => (
                <option
                  key={product.id}
                  value={product.name}
                  label={`${product.brand} · ${product.category}`}
                />
              ))}
            </datalist>
            <button type="submit">Search</button>
          </form>
          <div className="header-actions">
            <a
              className="help-link"
              href={`https://wa.me/${settings.whatsapp_number}`}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle size={21} />
              <span>
                Beauty, with a little help<small>Chat with us</small>
              </span>
            </a>
            <Link
              href="/cart"
              className="bag"
              aria-label={`Beauty bag with ${itemCount} items`}
            >
              <motion.span
                key={`bag-icon-${itemCount}`}
                initial={reduceMotion ? false : { y: 0 }}
                animate={reduceMotion ? undefined : { y: [0, -4, 0] }}
                transition={{ duration: 0.28, ease: "easeOut" }}
                aria-hidden="true"
              >
                <ShoppingBag size={24} />
              </motion.span>
              <AnimatePresence initial={false} mode="popLayout">
                <motion.b
                  key={itemCount}
                  initial={reduceMotion ? false : { scale: 0.65, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={reduceMotion ? undefined : { scale: 0.65, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                >
                  {itemCount}
                </motion.b>
              </AnimatePresence>
            </Link>
            <button
              className="icon-button mobile-menu"
              onClick={() => setMenu(!menu)}
              aria-label="Toggle navigation"
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        <nav
          className={"nav container " + (menu ? "is-open" : "")}
          aria-label="Shop categories"
        >
          {[
            "All beauty",
            "Skincare",
            "Makeup",
            "Haircare",
            "Fragrance",
            "Body care",
            "Accessories",
          ].map((cat) => (
            <Link
              onClick={() => setMenu(false)}
              key={cat}
              href={
                cat === "All beauty"
                  ? "/shop"
                  : "/shop?category=" + encodeURIComponent(cat)
              }
            >
              {cat}
            </Link>
          ))}
          <Link
            className="nav-favorites"
            onClick={() => setMenu(false)}
            href="/shop?favorites=1"
          >
            <Heart size={15} aria-hidden="true" /> Saved favourites ({favorites.length})
          </Link>
          <a
            className="nav-chat"
            href={`https://wa.me/${settings.whatsapp_number}`}
            target="_blank"
            rel="noreferrer"
          >
            <Sparkles size={15} /> Find your glow
          </a>
        </nav>
      </header>
    </>
  );
}
export function Footer() {
  const { settings } = useStore();
  const path = usePathname();
  if (path.startsWith("/admin")) return null;
  return (
    <footer>
      <div className="container footer-grid">
        <div>
          <Link href="/" className="logo">
            uni<span>glow</span>
            <small>BEAUTY SPOT</small>
          </Link>
          <p>
            Your everyday beauty essentials.
            <br />A little self-care, a little confidence,
            <br />a glow that feels like you.
          </p>
        </div>
        <div>
          <h2>Find your favourites</h2>
          <Link href="/shop?category=Skincare">Skincare</Link>
          <Link href="/shop?category=Makeup">Makeup</Link>
          <Link href="/shop?category=Haircare">Haircare</Link>
          <Link href="/shop?category=Fragrance">Fragrance</Link>
        </div>
        <div>
          <h2>We’re here to help</h2>
          <p className="footer-location">
            <MapPin size={16} aria-hidden="true" />
            <span>100 Metres, MMJ5+XJ2, Ndagani, Chuka</span>
          </p>
          <a
            href="https://www.google.com/maps/search/?api=1&query=Uniglow+Beauty+Spot%2C+MMJ5%2BXJ2%2C+100+Metres%2C+Ndagani%2C+Chuka%2C+Kenya"
            target="_blank"
            rel="noreferrer"
          >
            Get directions
          </a>
          <a
            href={`https://wa.me/${settings.whatsapp_number}`}
            target="_blank"
            rel="noreferrer"
          >
            WhatsApp: +{settings.whatsapp_number}
          </a>
          <Link href="/shop">Browse the collection</Link>
          <Link href="/cart">Your beauty bag</Link>
          <Link href="/admin">Owner & staff sign in</Link>
        </div>
        <div>
          <h2>Beauty on your terms</h2>
          <p>
            Choose your favourites. Send your order on WhatsApp. We’ll confirm
            availability, delivery and payment with you personally.
          </p>
          <a
            className="button button-outline"
            href={`https://wa.me/${settings.whatsapp_number}`}
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle size={18} /> Say hello
          </a>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>
          © {new Date().getFullYear()} {settings.store_name}.
        </span>
        <span>Made for your kind of beautiful.</span>
      </div>
      <div className="container footer-bottom">
        <span>
          <Link href="/terms">Terms &amp; Conditions</Link>
          {" · "}
          <Link href="/cookies">Cookie Policy</Link>
        </span>
      </div>
    </footer>
  );
}
