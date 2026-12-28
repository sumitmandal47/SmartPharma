
import type { Metadata } from "next";
import "./globals.css";
import Navbar from "./src/components/page/Navbar";
import Footer from "./src/components/page/Footer";

export const metadata: Metadata = {
  title: "Smart Pharmacy | Your Health, Our Priority",
  description:
    "Shop healthcare essentials with Smart Pharmacy.",
  keywords: ["Smart Pharmacy", "Healthcare", "Pharmacy", "Medicines", "Health Products", "Personal Care", "Baby Care", "Skin Care", "Hair Care", "Oral Care", "Health and Wellness", "Wellness Products", "Pharmacy Online", "Pharmacy Near Me"],
  icons: {
    icon: ["/favicon.ico"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        {children}
        <Footer /></body>
    </html>
  );
}
