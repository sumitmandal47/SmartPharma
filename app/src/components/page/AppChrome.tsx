"use client";

import { usePathname } from "next/navigation";
import Preloader from "./Preloader";
import Navbar from "./Navbar";
import Footer from "./Footer";

const APP_CHROME_EXCLUDED_PREFIXES = [
  "/super-admin",
  "/admin",
  "/staff",
  "/setup-password",
  "/org",
];

function isPlatformRoute(pathname: string): boolean {
  return APP_CHROME_EXCLUDED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export function AppPreloader() {
  const pathname = usePathname();
  if (isPlatformRoute(pathname)) return null;
  return <Preloader />;
}

export function AppNavbar() {
  const pathname = usePathname();
  if (isPlatformRoute(pathname)) return null;
  return <Navbar />;
}

export function AppFooter() {
  const pathname = usePathname();
  if (isPlatformRoute(pathname)) return null;
  return <Footer />;
}
