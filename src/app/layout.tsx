import type { Metadata } from "next";
import { StoreProvider } from "@/components/store-provider";
import { Header, Footer } from "@/components/shell";
import "./globals.css";
import "./enhancements.css";
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://uniglow-five.vercel.app"),
  applicationName: "Uniglow Beauty Spot",
  keywords: ["beauty shop Kenya", "skincare Kenya", "makeup Kenya", "fragrance Kenya", "haircare Kenya", "beauty products online Kenya", "Uniglow Beauty Spot"],
  openGraph: {
    type: "website",
    locale: "en_KE",
    siteName: "Uniglow Beauty Spot",
    title: "Uniglow Beauty Spot | Beauty, skincare, makeup & fragrance",
    description: "Discover skincare, makeup, haircare and fragrance at Uniglow Beauty Spot. Browse your favourites and order personally on WhatsApp.",
    url: "/",
    images: [{ url: "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=1200&h=630&q=85", width: 1200, height: 630, alt: "Uniglow Beauty Spot beauty collection" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Uniglow Beauty Spot | Your kind of beautiful",
    description: "Explore beauty essentials and order personally on WhatsApp.",
    images: ["https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=1200&h=630&q=85"],
  },
  icons: { icon: "/icon.svg" },
  title: {
    default: "Uniglow Beauty Spot | Your kind of beautiful",
    template: "%s | Uniglow Beauty Spot",
  },
  description:
    "Discover skincare, makeup, haircare and fragrance at Uniglow Beauty Spot. Fill your beauty bag and order personally on WhatsApp.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Store",
              name: "Uniglow Beauty Spot",
              url: process.env.NEXT_PUBLIC_SITE_URL || "https://uniglow-five.vercel.app",
              description: "Shop skincare, makeup, haircare, fragrance and everyday beauty essentials in Kenya.",
              telephone: "+254797270017",
              areaServed: { "@type": "Country", name: "Kenya" },
              currenciesAccepted: "KES",
              priceRange: "KES",
            }),
          }}
        />
        <StoreProvider>
          <a className="skip-link" href="#content">
            Skip to content
          </a>
          <Header />
          <div id="content">{children}</div>
          <Footer />
        </StoreProvider>
      </body>
    </html>
  );
}
