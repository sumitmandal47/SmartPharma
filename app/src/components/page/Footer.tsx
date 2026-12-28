
"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Mail,
  Phone,
  MapPin,
  Heart,
  ArrowRight,
} from "lucide-react";

const socialLinks = [
  {
    label: "Facebook",
    href: "#",
    icon: (
      <svg
        width={18}
        height={18}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    ),
  },
  {
    label: "Instagram",
    href: "#",
    icon: (
      <svg
        width={18}
        height={18}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect width={20} height={20} x={2} y={2} rx={5} ry={5} />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1={17.5} x2={17.51} y1={6.5} y2={6.5} />
      </svg>
    ),
  },
  {
    label: "Twitter",
    href: "#",
    icon: (
      <svg
        width={18}
        height={18}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
      </svg>
    ),
  },
];

const subscribe = () => () => {};
const getYear = () => new Date().getFullYear();
const getServerYear = () => null;

export default function Footer() {
  const year = useSyncExternalStore(subscribe, getYear, getServerYear);

  const handleSubscribe = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email");

    console.log("Newsletter Email:", email);
    alert("Thank you for subscribing!");
    e.currentTarget.reset();
  };

  return (
    <footer className="bg-[#10291C] text-white">
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">

          {/* Brand */}
          <div>
            <Link href="/" className="inline-flex items-center gap-3">
              <Image
                src="/logo.png"
                alt="Smart Pharmacy"
                width={45}
                height={45}
                className="rounded-lg"
              />
              <span className="text-2xl font-bold">
                Smart<span className="text-green-400">Pharmacy</span>
              </span>
            </Link>

            <p className="mt-5 max-w-xs text-sm leading-7 text-gray-300">
              Your trusted healthcare partner. Discover healthcare
              essentials and wellness products with convenience
              and care.
            </p>

            <div className="mt-6 flex gap-3">
              {socialLinks.map(({ label, href, icon }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-green-600"
                >
                  {icon}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-6 text-lg font-semibold">Quick Links</h3>

            <ul className="space-y-4 text-sm text-gray-300">
              {[
                ["Home", "/"],
                ["Medicines", "/medicines"],
                ["Categories", "/categories"],
                ["About Us", "/about"],
                ["Contact Us", "/contact"],
              ].map(([name, href]) => (
                <li key={name}>
                  <Link
                    href={href}
                    className="transition hover:pl-1 hover:text-green-400"
                  >
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="mb-6 text-lg font-semibold">Customer Support</h3>

            <ul className="space-y-4 text-sm text-gray-300">
              <li>
                <Link href="/faq" className="hover:text-green-400">
                  FAQs
                </Link>
              </li>
              <li>
                <Link href="/shipping" className="hover:text-green-400">
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link href="/returns" className="hover:text-green-400">
                  Return Policy
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-green-400">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-green-400">
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-6 text-lg font-semibold">Get In Touch</h3>

            <div className="space-y-4 text-sm text-gray-300">
              <p className="flex items-start gap-3">
                <MapPin size={19} className="shrink-0 text-green-400" />
                Your business address, India
              </p>

              <p className="flex items-center gap-3">
                <Phone size={18} className="text-green-400" />
                +91 00000 00000
              </p>

              <p className="flex items-center gap-3">
                <Mail size={18} className="text-green-400" />
                support@smartpharmacy.com
              </p>
            </div>

            {/* Newsletter */}
            <form onSubmit={handleSubscribe} className="mt-6">
              <label className="mb-3 block text-sm font-medium">
                Subscribe to our newsletter
              </label>

              <div className="flex overflow-hidden rounded-full border border-white/20 bg-white/10">
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="Enter your email"
                  className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm text-white outline-none placeholder:text-gray-400"
                />

                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="bg-green-600 px-4 transition hover:bg-green-700"
                >
                  <ArrowRight size={20} />
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-7 text-center text-sm text-gray-400 sm:flex-row">
          <p>
            ©{year ? ` ${year}` : ""} Smart Pharmacy. All rights reserved.
          </p>

          <p className="flex items-center gap-1">
            Made with <Heart size={15} className="fill-red-500 text-red-500" />{" "}
            for better health
          </p>
        </div>
      </div>
    </footer>
  );
}
