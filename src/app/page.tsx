import type { Metadata } from "next";
import { Home } from "@/components/storefront";

export const metadata: Metadata = {
  title: "Beauty Shop in 100 Metres, Chuka | Uniglow",
  description: "Shop skincare, makeup, haircare and fragrance at Uniglow Beauty Spot in 100 Metres, Ndagani, Chuka, near Chuka University. Browse online and order on WhatsApp.",
  alternates: { canonical: "/" },
};

export default function Page() {
  return (
    <main>
      <Home />
    </main>
  );
}
