"use client";
import Link from "next/link";
import { Heart, Plus } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import type { Product } from "@/lib/types";
import { money } from "@/lib/commerce";
import { ProductArt } from "./product-art";
import { useStore } from "./store-provider";
export function ProductCard({
  product: p,
  index = 0,
}: {
  product: Product;
  index?: number;
}) {
  const { add, favorites, toggleFavorite } = useStore();
  const reduceMotion = useReducedMotion();
  const isFavorite = favorites.includes(p.id);
  return (
    <motion.article
      className="product-card"
      layout
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.42,
        delay: reduceMotion ? 0 : Math.min(index, 7) * 0.045,
        ease: [0.22, 1, 0.36, 1],
        layout: { duration: 0.28 },
      }}
      whileHover={reduceMotion ? undefined : { y: -5 }}
      whileTap={reduceMotion ? undefined : { scale: 0.99 }}
      exit={reduceMotion ? undefined : { opacity: 0, y: -8, transition: { duration: 0.18 } }}
    >
      <Link
        href={"/products/" + p.slug}
        className={
          "product-image tone-" + p.category.toLowerCase().replaceAll(" ", "-")
        }
      >
        <ProductArt product={p} />
        {p.stock < 1 ? (
          <span className="product-tag">Out of stock</span>
        ) : (
          p.featured && <span className="product-tag">The glow edit</span>
        )}
      </Link>
      <motion.button
        type="button"
        className={"product-favorite" + (isFavorite ? " is-active" : "")}
        aria-label={
          isFavorite
            ? `Remove ${p.name} from saved favourites`
            : `Save ${p.name} to favourites`
        }
        aria-pressed={isFavorite}
        onClick={() => toggleFavorite(p.id)}
        whileTap={reduceMotion ? undefined : { scale: 0.9 }}
      >
        <Heart size={18} aria-hidden="true" />
      </motion.button>
      <div className="product-meta">
        <span className="eyebrow">{p.brand}</span>
        <Link href={"/products/" + p.slug} className="product-name">
          {p.name}
        </Link>
        <span className="size-label">{p.size}</span>
        <div className="product-price">
          <strong>
            {p.price_minor ? money(p.price_minor) : "Price coming soon"}
          </strong>
          <button
            className="add-button"
            disabled={!p.price_minor || p.stock < 1}
            onClick={() => add(p.id)}
            aria-label={"Add " + p.name + " to bag"}
          >
            <Plus size={19} />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
