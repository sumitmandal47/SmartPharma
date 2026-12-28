import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Navbar from "./src/components/page/Navbar";
import Footer from "./src/components/page/Footer";
import Preloader from "./src/components/page/Preloader";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Smart Pharma Network | Complete Pharma Business Solution",
  description:
    "Manage your entire pharma business from one platform. Retail, wholesale, medicine intelligence and pharma networking — all in one powerful software.",
  keywords: [
    "Smart Pharma Network",
    "Pharma ERP",
    "Medicine Intelligence",
    "Pharmacy Management",
    "Retail Sales",
    "Wholesale Pharma",
    "Alternative Medicine Finder",
    "Nearby Stockist",
  ],
  icons: {
    icon: ["/logo.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={plusJakartaSans.variable} data-scroll-behavior="smooth">
      <body className="min-h-screen overflow-x-hidden bg-[#f8fbff] text-[#0a2453]">
         <Preloader />
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
