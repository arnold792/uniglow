import { Suspense } from "react";
import type { Metadata } from "next";
import { Shop } from "@/components/storefront";

export const metadata: Metadata = {
  title: "Shop beauty essentials",
  description: "Browse skincare, makeup, haircare, fragrance and body care at Uniglow Beauty Spot. Find your favourites and order on WhatsApp.",
  alternates: { canonical: "/shop" },
};

export default function Page() {
  return (
    <Suspense fallback={<div className="empty-state">Loading the collection…</div>}>
      <Shop />
    </Suspense>
  );
}
