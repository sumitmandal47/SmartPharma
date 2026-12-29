"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  Mail,
  Menu,
  Pill,
  ShoppingCart,
  Store,
  Truck,
  User,
  X,
} from "lucide-react";
import BrandMark from "./BrandMark";

const servicesMenu = [
  {
    name: "Retail Management",
    desc: "Fast POS billing & stock alerts.",
    href: "/services/retail-management",
    icon: ShoppingCart,
  },
  {
    name: "Wholesale Distribution",
    desc: "Bulk orders & distributor ledger.",
    href: "/services/wholesale-distribution",
    icon: Truck,
  },
  {
    name: "Multi-Branch ERP",
    desc: "Sync unlimited stores centrally.",
    href: "/services/multi-branch-erp",
    icon: Store,
  },
  {
    name: "Medicine Intelligence",
    desc: "Formulas, alternatives & stockists.",
    href: "/services/medicine-intelligence",
    icon: Pill,
  },
];

interface NavLink {
  name: string;
  href: string;
  dropdown?: boolean;
}

const navLinks: NavLink[] = [
  { name: "Home", href: "/home" },
  { name: "About", href: "/about" },
  { name: "Features", href: "/features" },
  { name: "Services", href: "/services", dropdown: true },
  { name: "How It Works", href: "/how-it-works" },
  { name: "Pricing", href: "/pricing" },
  // { name: "FAQ", href: "/faq" },
];

export default function Navbar() {
  const pathname = usePathname();
  const isLoginPage = pathname === "/login" || pathname.startsWith("/login/");
  const isContactPage =
    pathname === "/contact" || pathname.startsWith("/contact/");
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isRouteActive = (href: string) => {
    if (href === "/home") {
      return pathname === "/" || pathname === "/home" || pathname.startsWith("/home/");
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  useEffect(() => {
    const onScroll = () => {
      const nextScrolled = window.scrollY > 12;
      setScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDropdownOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const closeMenus = () => {
    setMenuOpen(false);
    setDropdownOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? "border-b border-[#DCE8F8]/90 bg-white/90 shadow-[0_6px_24px_-12px_rgba(10,36,83,0.16)] backdrop-blur-md"
          : "border-b border-[#DCE8F8]/60 bg-white/80 backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex h-[76px] max-w-[1280px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/home"
          onClick={closeMenus}
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1565D8] focus-visible:ring-offset-2 rounded-lg"
        >
          <BrandMark />
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-4 xl:gap-6 lg:flex"
        >
          {navLinks.map((link) => {
            const isActive = isRouteActive(link.href);

            if (link.dropdown) {
              return (
                <div
                  key={link.name}
                  ref={dropdownRef}
                  className="relative"
                  onMouseEnter={() => setDropdownOpen(true)}
                  onMouseLeave={() => setDropdownOpen(false)}
                >
                  <div className="relative inline-flex items-center gap-1">
                    <Link
                      href={link.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={closeMenus}
                      className={`whitespace-nowrap py-2 text-[14px] font-semibold transition-colors duration-200 ${
                        isActive
                          ? "text-[#1565D8]"
                          : "text-[#1E3354] hover:text-[#1565D8]"
                      }`}
                    >
                      {link.name}
                    </Link>
                    <button
                      type="button"
                      aria-label="Toggle services menu"
                      aria-expanded={dropdownOpen}
                      onClick={() => setDropdownOpen((prev) => !prev)}
                      className={`py-2 transition-colors duration-200 cursor-pointer ${
                        isActive
                          ? "text-[#1565D8]"
                          : "text-[#1E3354] hover:text-[#1565D8]"
                      }`}
                    >
                      <ChevronDown
                        size={15}
                        className={`transition-transform duration-200 ${
                          dropdownOpen ? "rotate-180 text-[#1565D8]" : ""
                        }`}
                      />
                    </button>
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-underline"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                        }}
                        className="absolute right-0 -bottom-0.5 left-0 h-[2.5px] rounded-full bg-[#1565D8]"
                      />
                    )}
                  </div>

                  <AnimatePresence>
                    {dropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.98 }}
                        transition={{ duration: 0.16, ease: "easeOut" }}
                        className="absolute left-1/2 top-full z-50 w-[312px] -translate-x-1/2 pt-2"
                      >
                        <div className="rounded-2xl border border-[#DCE8F8] bg-white p-2 shadow-[0_18px_40px_-14px_rgba(10,36,83,0.18)]">
                        {servicesMenu.map((item) => {
                          const Icon = item.icon;
                          const isSubActive = isRouteActive(item.href);
                          return (
                            <Link
                              key={item.name}
                              href={item.href}
                              aria-current={isSubActive ? "page" : undefined}
                              onClick={closeMenus}
                              className={`group flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                                isSubActive
                                  ? "bg-[#EEF5FF] ring-1 ring-[#CFE2FA]"
                                  : "hover:bg-[#EEF5FF]"
                              }`}
                            >
                              <span
                                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                                  isSubActive
                                    ? "bg-[#1565D8] text-white"
                                    : "bg-[#E7F1FD] text-[#1565D8] group-hover:bg-[#1565D8] group-hover:text-white"
                                }`}
                              >
                                <Icon size={18} />
                              </span>
                              <span className="flex flex-col">
                                <span
                                  className={`text-sm font-bold ${
                                    isSubActive ? "text-[#1565D8]" : "text-[#0A2453]"
                                  }`}
                                >
                                  {item.name}
                                </span>
                                <span className="text-xs text-[#526582]">
                                  {item.desc}
                                </span>
                              </span>
                            </Link>
                          );
                        })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            }

            return (
              <Link
                key={link.name}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                onClick={closeMenus}
                className={`relative whitespace-nowrap py-2 text-[14px] font-semibold transition-colors duration-200 ${
                  isActive
                    ? "text-[#1565D8]"
                    : "text-[#1E3354] hover:text-[#1565D8]"
                }`}
              >
                {link.name}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={{
                      type: "spring",
                      stiffness: 380,
                      damping: 32,
                    }}
                    className="absolute right-0 -bottom-0.5 left-0 h-[2.5px] rounded-full bg-[#1565D8]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href="/contact"
            aria-current={isContactPage ? "page" : undefined}
            onClick={closeMenus}
            className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-[14px] font-bold transition-all ${
              isContactPage
                ? "border-[#1565D8] bg-[#E1EEFF] text-[#1565D8]"
                : "border-[#D4E4F8] bg-[#EEF5FF] text-[#0A2453] hover:border-[#B6D2F7] hover:bg-[#E1EEFF]"
            }`}
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1565D8] text-white">
              <Mail size={12} strokeWidth={2.5} />
            </span>
            Contact
          </Link>
          <Link
            href="/login"
            aria-current={isLoginPage ? "page" : undefined}
            onClick={closeMenus}
            className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-[14px] font-bold transition-all ${
              isLoginPage
                ? "border-[#1565D8] bg-[#E1EEFF] text-[#1565D8]"
                : "border-[#D4E4F8] bg-[#EEF5FF] text-[#0A2453] hover:border-[#B6D2F7] hover:bg-[#E1EEFF]"
            }`}
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1565D8] text-white">
              <User size={12} strokeWidth={2.5} />
            </span>
            Login
          </Link>
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCE8F8] bg-[#F4F8FF] text-[#0A2453] transition hover:bg-[#E7F1FD] lg:hidden cursor-pointer"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="absolute inset-x-0 top-full overflow-hidden border-t border-[#DCE8F8] bg-white shadow-[0_18px_36px_-14px_rgba(10,36,83,0.18)] lg:hidden"
          >
            <nav
              aria-label="Mobile navigation"
              className="flex flex-col gap-1 px-4 py-4 sm:px-6"
            >
              {navLinks.map((link) => {
                const isActive = isRouteActive(link.href);
                if (link.dropdown) {
                  return (
                    <div key={link.name} className="flex flex-col">
                      <div
                        className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[15px] font-semibold transition-colors duration-200 ${
                          isActive
                            ? "bg-[#EEF5FF] text-[#1565D8]"
                            : "text-[#1E3354] hover:bg-[#F5F9FF]"
                        }`}
                      >
                        <Link
                          href={link.href}
                          aria-current={pathname === link.href ? "page" : undefined}
                          onClick={closeMenus}
                          className="flex-1"
                        >
                          {link.name}
                        </Link>
                        <button
                          type="button"
                          aria-label="Toggle mobile services menu"
                          aria-expanded={dropdownOpen}
                          onClick={() => setDropdownOpen((prev) => !prev)}
                          className="ml-2 p-1 text-current cursor-pointer"
                        >
                          <ChevronDown
                            size={16}
                            className={`transition-transform duration-200 ${
                              dropdownOpen ? "rotate-180" : ""
                            }`}
                          />
                        </button>
                      </div>
                      <AnimatePresence>
                        {dropdownOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.18, ease: "easeOut" }}
                            className="overflow-hidden"
                          >
                            <div className="mt-1 ml-3 flex flex-col gap-1 border-l-2 border-[#DCE8F8] pl-3 pb-1">
                              {servicesMenu.map((item) => {
                                const Icon = item.icon;
                                const isSubActive = isRouteActive(item.href);
                                return (
                                  <Link
                                    key={item.name}
                                    href={item.href}
                                    aria-current={isSubActive ? "page" : undefined}
                                    onClick={closeMenus}
                                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors ${
                                      isSubActive
                                        ? "bg-[#EEF5FF] text-[#1565D8]"
                                        : "text-[#1E3354] hover:bg-[#F5F9FF]"
                                    }`}
                                  >
                                    <span
                                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                                        isSubActive
                                          ? "bg-[#1565D8] text-white"
                                          : "bg-[#E7F1FD] text-[#1565D8]"
                                      }`}
                                    >
                                      <Icon size={15} />
                                    </span>
                                    <span className="flex flex-col">
                                      <span className="font-bold leading-tight">
                                        {item.name}
                                      </span>
                                      <span className="text-[11px] font-medium text-[#526582]">
                                        {item.desc}
                                      </span>
                                    </span>
                                  </Link>
                                );
                              })}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                }
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    aria-current={isActive ? "page" : undefined}
                    onClick={closeMenus}
                    className={`rounded-xl px-3.5 py-2.5 text-[15px] font-semibold transition-colors duration-200 ${
                      isActive
                        ? "bg-[#EEF5FF] text-[#1565D8]"
                        : "text-[#1E3354] hover:bg-[#F5F9FF]"
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
              <div className="mt-3 flex flex-col gap-2.5 border-t border-[#E6EFFA] pt-4 sm:flex-row">
                <Link
                  href="/contact"
                  aria-current={isContactPage ? "page" : undefined}
                  onClick={closeMenus}
                  className={`inline-flex flex-1 items-center justify-center gap-2 rounded-full border px-5 py-2.5 text-sm font-bold transition-all ${
                    isContactPage
                      ? "border-[#1565D8] bg-[#E1EEFF] text-[#1565D8]"
                      : "border-[#D4E4F8] bg-[#EEF5FF] text-[#0A2453] hover:border-[#B6D2F7] hover:bg-[#E1EEFF]"
                  }`}
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1565D8] text-white">
                    <Mail size={12} strokeWidth={2.5} />
                  </span>
                  Contact
                </Link>
                <Link
                  href="/login"
                  aria-current={isLoginPage ? "page" : undefined}
                  onClick={closeMenus}
                  className={`inline-flex flex-1 items-center justify-center gap-2 rounded-full border px-5 py-2.5 text-sm font-bold transition-all ${
                    isLoginPage
                      ? "border-[#1565D8] bg-[#E1EEFF] text-[#1565D8]"
                      : "border-[#D4E4F8] bg-[#EEF5FF] text-[#0A2453] hover:border-[#B6D2F7] hover:bg-[#E1EEFF]"
                  }`}
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1565D8] text-white">
                    <User size={12} strokeWidth={2.5} />
                  </span>
                  Login
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
