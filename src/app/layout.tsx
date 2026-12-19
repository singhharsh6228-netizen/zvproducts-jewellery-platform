import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteFooter, SiteHeader } from "@/components/Chrome";
import { SITE } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "ZVPRODUCTS — Jewellery Collections, Knowledge & Customer Assistance",
    template: "%s · ZVPRODUCTS",
  },
  description:
    "ZVPRODUCTS is a jewellery business with approximately two years of experience: real collections with verified product information, jewellery knowledge, live stock availability, an AI jewellery expert and direct customer assistance.",
  keywords: [
    "ZVPRODUCTS",
    "jewellery",
    "jewellery collections",
    "artificial jewellery",
    "gold plated jewellery",
    "jewellery knowledge",
  ],
  openGraph: {
    title: "ZVPRODUCTS — Jewellery Business Platform",
    description:
      "Explore real ZVPRODUCTS jewellery with verified specifications, live stock, jewellery education and an AI jewellery expert.",
    type: "website",
  },
  metadataBase: new URL("https://zvproducts.com"),
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=Inter:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
        <meta name="theme-color" content="#F7F2EA" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      </head>
      <body className="min-h-screen bg-paper text-taupe antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}


