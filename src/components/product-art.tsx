"use client";
import Image from "next/image";
import { useId, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { Product } from "@/lib/types";
const tones: Record<string, string[]> = {
  Skincare: ["#c3d6c7", "#416554"],
  Makeup: ["#edc3cb", "#97435e"],
  Haircare: ["#ead7ad", "#876036"],
  Fragrance: ["#e8c994", "#7b542c"],
  "Body care": ["#d0c0dc", "#705284"],
  Accessories: ["#b9ccd7", "#425e70"],
};
export function ProductArt({
  product,
}: {
  product: Pick<Product, "category" | "brand" | "name" | "image_url">;
}) {
  const uid = useId().replaceAll(":", "");
  const [failed, setFailed] = useState(false);
  const [tone, ink] = tones[product.category] || tones.Skincare;
  if (product.image_url && !failed)
    return (
      <img
        className="product-photo"
        src={product.image_url}
        alt={product.brand + " " + product.name}
        loading="lazy"
        onError={() => setFailed(true)}
      />
    );
  const perfume = product.category === "Fragrance",
    makeup = product.category === "Makeup",
    accessory = product.category === "Accessories";
  return (
    <svg
      viewBox="0 0 300 290"
      role="img"
      aria-label={`${product.brand} ${product.name} — illustrative artwork`}
      className="product-illustration"
    >
      <defs>
        <linearGradient id={uid} x1="0" x2="1">
          <stop stopColor="white" />
          <stop offset=".5" stopColor={tone} />
          <stop offset="1" stopColor={tone} />
        </linearGradient>
        <filter id={uid + "s"}>
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <ellipse
        cx="156"
        cy="254"
        rx="66"
        ry="8"
        fill={ink}
        opacity=".14"
        filter={`url(#${uid}s)`}
      />
      {accessory ? (
        <g transform="rotate(-10 150 150)">
          <rect
            x="68"
            y="116"
            width="166"
            height="125"
            rx="26"
            fill={`url(#${uid})`}
            stroke={ink}
            strokeOpacity=".3"
          />
          <path d="M80 132h143" stroke={ink} strokeWidth="3" />
          <circle cx="221" cy="132" r="5" fill={ink} />
          <text
            x="150"
            y="191"
            textAnchor="middle"
            fontSize="16"
            fontFamily="Georgia"
            fill={ink}
          >
            the beauty edit
          </text>
        </g>
      ) : perfume ? (
        <g>
          <rect x="108" y="46" width="84" height="37" rx="4" fill="#282329" />
          <rect x="131" y="83" width="38" height="24" fill="#c49d54" />
          <rect
            x="80"
            y="106"
            width="140"
            height="140"
            rx="16"
            fill={`url(#${uid})`}
            stroke="#bf9c64"
            strokeWidth="2"
          />
          <rect
            x="94"
            y="134"
            width="112"
            height="83"
            rx="2"
            fill="#fff"
            fillOpacity=".75"
          />
          <text
            x="150"
            y="167"
            textAnchor="middle"
            fontFamily="Georgia"
            fontSize="19"
            fill={ink}
          >
            {product.brand}
          </text>
          <text
            x="150"
            y="190"
            textAnchor="middle"
            fontSize="9"
            letterSpacing="2"
            fill={ink}
          >
            EAU DE PARFUM
          </text>
        </g>
      ) : makeup ? (
        <g transform="rotate(12 150 150)">
          <rect x="120" y="42" width="60" height="93" rx="5" fill="#302630" />
          <rect
            x="120"
            y="132"
            width="60"
            height="115"
            rx="5"
            fill={`url(#${uid})`}
          />
          <rect x="120" y="135" width="60" height="7" fill="#bd9864" />
          <text
            x="150"
            y="190"
            textAnchor="middle"
            fontSize="10"
            fill={ink}
            fontWeight="600"
            transform="rotate(-90 150 190)"
          >
            {product.brand.toUpperCase()}
          </text>
        </g>
      ) : (
        <g transform="rotate(-7 150 150)">
          <rect x="110" y="50" width="80" height="31" rx="5" fill={ink} />
          <path d="M150 50V35h51v9h-41v6" fill={ink} />
          <rect
            x="88"
            y="81"
            width="124"
            height="165"
            rx="18"
            fill={`url(#${uid})`}
            stroke={ink}
            strokeOpacity=".2"
          />
          <rect
            x="100"
            y="121"
            width="100"
            height="91"
            rx="2"
            fill="white"
            fillOpacity=".83"
          />
          <text
            x="150"
            y="155"
            textAnchor="middle"
            fontSize="18"
            fontFamily="Georgia"
            fill={ink}
          >
            {product.brand}
          </text>
          <path d="M119 168h62" stroke={ink} strokeOpacity=".4" />
          <text
            x="150"
            y="187"
            textAnchor="middle"
            fontSize="8"
            letterSpacing="1.5"
            fill={ink}
          >
            DAILY BEAUTY RITUAL
          </text>
        </g>
      )}
    </svg>
  );
}
export function HeroArt() {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      className="hero-art hero-photo-art"
      initial={reduceMotion ? false : { opacity: 0, scale: 0.98, y: 10 }}
      animate={reduceMotion ? undefined : { opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        className="hero-photo-image"
        initial={reduceMotion ? false : { scale: 1.08 }}
        animate={reduceMotion ? undefined : { scale: 1 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
      >
        <Image
          src="https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=1400&q=90"
          alt="Beautifully arranged skincare and beauty essentials"
          fill
          sizes="(max-width: 640px) 90vw, (max-width: 900px) 45vw, 44vw"
          fetchPriority="high"
        />
      </motion.div>
      <motion.div className="hero-photo-caption" initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={reduceMotion ? undefined : { opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.55 }}><span>THE UNIGLOW EDIT</span><strong>A little care.<br />A whole lot of glow.</strong></motion.div>
      <span className="hero-photo-orbit" aria-hidden="true" />
    </motion.div>
  );
}
