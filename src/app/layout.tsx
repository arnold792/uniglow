import type { Metadata } from "next";
import { StoreProvider } from "@/components/store-provider";
import { Header, Footer } from "@/components/shell";
import "./globals.css";
export const metadata: Metadata = {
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
