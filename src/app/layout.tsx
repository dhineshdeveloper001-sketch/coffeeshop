import type { Metadata, Viewport } from "next";
import { CartProvider } from "@/hooks/use-cart";
import { SiteConfigProvider } from "@/hooks/use-site-config";
import { Navbar } from "@/components/navigation/navbar";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { Footer } from "@/components/footer/footer";
import { GlobalCoffeeScene } from "@/components/3d/global-coffee-scene";
import "./globals.css";

export const metadata: Metadata = {
  title: "Relax Point — Every Cup Tells a Story",
  description:
    "A cinematic specialty coffee house experience. Explore single-origin roasts, craft espresso, and place a demo order with real-time server-verified billing.",
  keywords: [
    "Relax Point",
    "specialty coffee",
    "espresso",
    "pour over",
    "coffee roasters",
  ],
};

export const viewport: Viewport = {
  themeColor: "#17110E",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#17110E] text-[#F2E9D8] antialiased min-h-screen flex flex-col">
        <GlobalCoffeeScene />
        <SiteConfigProvider>
          <CartProvider>
            <Navbar />
            <main className="relative z-10 flex-1 w-full">{children}</main>
            <div className="relative z-10">
              <Footer />
            </div>
            <CartDrawer />
          </CartProvider>
        </SiteConfigProvider>
      </body>
    </html>
  );
}
