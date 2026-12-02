"use client";
import Link from "next/link";
import { Plus } from "lucide-react";
import type { Product } from "@/lib/types";
import { money } from "@/lib/commerce";
import { ProductArt } from "./product-art";
import { useStore } from "./store-provider";
export function ProductCard({ product: p }: { product: Product }) {
  const { add } = useStore();
  return (
    <article className="product-card">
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
    </article>
  );
}
