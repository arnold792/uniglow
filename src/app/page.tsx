import type { Metadata } from "next";
import { Home } from "@/components/storefront";

export const metadata: Metadata = {
  title: "Beauty, skincare, makeup & fragrance in Kenya",
  description: "Discover skincare, makeup, haircare and fragrance at Uniglow Beauty Spot. Explore everyday beauty favourites and place your order personally on WhatsApp.",
  alternates: { canonical: "/" },
};

export default function Page() {
  return (
    <main>
      <Home />
    </main>
  );
}
