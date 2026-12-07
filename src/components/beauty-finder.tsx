"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, RotateCcw, Sparkles } from "lucide-react";
import { categories, type Category } from "@/lib/types";
import { useStore } from "./store-provider";
import { ProductCard } from "./product-card";

type CategoryChoice = Category | "all";
type BudgetChoice = "any" | "2500" | "5000" | "10000";

const budgets: { value: BudgetChoice; label: string }[] = [
  { value: "any", label: "Any budget" },
  { value: "2500", label: "Up to KSh 2,500" },
  { value: "5000", label: "Up to KSh 5,000" },
  { value: "10000", label: "Up to KSh 10,000" },
];

export function BeautyFinder() {
  const { products, loading } = useStore();
  const reduceMotion = useReducedMotion();
  const [category, setCategory] = useState<CategoryChoice>("all");
  const [budget, setBudget] = useState<BudgetChoice>("any");
  const [showResults, setShowResults] = useState(false);
  const matches = useMemo(() => {
    const ceiling = budget === "any" ? Infinity : Number(budget) * 100;
    return products
      .filter(
        (product) =>
          product.active &&
          product.stock > 0 &&
          product.price_minor !== null &&
          product.price_minor <= ceiling &&
          (category === "all" || product.category === category),
      )
      .sort(
        (a, b) =>
          Number(b.featured) - Number(a.featured) ||
          (a.price_minor ?? Infinity) - (b.price_minor ?? Infinity),
      )
      .slice(0, 3);
  }, [budget, category, products]);

  return (
    <section className="beauty-finder" aria-labelledby="beauty-finder-title">
      <div className="beauty-finder-intro">
        <span className="eyebrow"><Sparkles size={14} aria-hidden="true" /> A LITTLE HELP FINDING YOUR GLOW</span>
        <h2 id="beauty-finder-title">Find a beauty favourite.</h2>
        <p>Choose what you’re browsing and a budget. We’ll show what’s available in the Uniglow collection.</p>
      </div>

      <div className="beauty-finder-controls">
        <fieldset>
          <legend>What would you like to explore?</legend>
          <div className="beauty-finder-categories">
            <button
              type="button"
              className={category === "all" ? "is-selected" : ""}
              aria-pressed={category === "all"}
              onClick={() => {
                setCategory("all");
                setShowResults(false);
              }}
            >
              Anything
            </button>
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                className={category === item ? "is-selected" : ""}
                aria-pressed={category === item}
                onClick={() => {
                  setCategory(item);
                  setShowResults(false);
                }}
              >
                {item}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="beauty-finder-budget">
          Your budget
          <select
            value={budget}
            onChange={(event) => {
              setBudget(event.target.value as BudgetChoice);
              setShowResults(false);
            }}
          >
            {budgets.map((item) => (
              <option key={item.value} value={item.value}>{item.label}</option>
            ))}
          </select>
        </label>

        <button className="button beauty-finder-submit" type="button" disabled={loading} onClick={() => setShowResults(true)}>
          {loading ? "Gathering your picks…" : "Show my matches"}
          {!loading && <ArrowRight size={17} aria-hidden="true" />}
        </button>
      </div>

      <AnimatePresence initial={false} mode="wait">
        {showResults ? (
          <motion.div
            key="results"
            className="beauty-finder-results"
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: reduceMotion ? 0.01 : 0.24 }}
          >
            <p className="sr-only" role="status">
              {matches.length
                ? `${matches.length} products match your choices.`
                : "No products match your choices yet."}
            </p>
            <div className="beauty-finder-result-heading">
              <div>
                <span className="eyebrow">YOUR UNIGLOW EDIT</span>
                <h3>{matches.length ? "A few lovely matches." : "No exact matches yet."}</h3>
              </div>
              <button
                className="finder-reset"
                type="button"
                onClick={() => setShowResults(false)}
              >
                <RotateCcw size={15} aria-hidden="true" /> Change choices
              </button>
            </div>
            {matches.length ? (
              <div className="product-grid beauty-finder-grid">
                {matches.map((product, index) => (
                  <ProductCard key={product.id} product={product} index={index} />
                ))}
              </div>
            ) : (
              <p className="beauty-finder-empty">
                Try a higher budget or browse the full {category === "all" ? "collection" : category.toLowerCase() + " collection"}.
                <Link href={category === "all" ? "/shop" : `/shop?category=${encodeURIComponent(category)}`}> Browse the collection</Link>
              </p>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
