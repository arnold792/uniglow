import type { Metadata } from "next";
import { StoreProvider } from "@/components/store-provider";
import { Header, Footer } from "@/components/shell";
import { WhatsAppFloat } from "@/components/whatsapp-float";
import "./globals.css";
import "./enhancements.css";
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://uniglow-five.vercel.app"),
  applicationName: "Uniglow Beauty Spot",
  keywords: ["beauty shop Chuka", "beauty shop near Chuka University", "cosmetics shop Chuka", "skincare Chuka", "makeup Chuka", "beauty products Kenya", "Uniglow Beauty Spot"],
  openGraph: {
    type: "website",
    locale: "en_KE",
    siteName: "Uniglow Beauty Spot",
    title: "Uniglow Beauty Spot | Beauty Shop in Chuka",
    description: "Shop skincare, makeup, haircare and fragrance at Uniglow Beauty Spot in 100 Metres, Ndagani, Chuka, near Chuka University. Browse online and order on WhatsApp.",
    url: "/",
    images: [{ url: "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=1200&h=630&q=85", width: 1200, height: 630, alt: "Uniglow Beauty Spot beauty collection" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Uniglow Beauty Spot | Beauty Shop in Chuka",
    description: "Explore beauty essentials at 100 Metres, Ndagani, Chuka, near Chuka University, and order personally on WhatsApp.",
    images: ["https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=1200&h=630&q=85"],
  },
  icons: { icon: "/icon.svg" },
  title: {
    default: "Beauty Shop in Chuka | Uniglow Beauty Spot",
    template: "%s | Uniglow Beauty Spot",
  },
  description:
    "Find skincare, makeup, haircare and fragrance at Uniglow Beauty Spot in 100 Metres, Ndagani, Chuka, near Chuka University. Browse online and order personally on WhatsApp.",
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
              description: "Beauty shop at 100 Metres, Ndagani, Chuka, near Chuka University. Shop skincare, makeup, haircare, fragrance and everyday beauty essentials.",
              telephone: "+254797270017",
              address: {
                "@type": "PostalAddress",
                streetAddress: "MMJ5+XJ2, 100 Metres",
                addressLocality: "Ndagani, Chuka",
                addressRegion: "Tharaka-Nithi County",
                addressCountry: "KE",
              },
              areaServed: { "@type": "City", name: "Chuka" },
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
          <WhatsAppFloat />
        </StoreProvider>
      </body>
    </html>
  );
}
