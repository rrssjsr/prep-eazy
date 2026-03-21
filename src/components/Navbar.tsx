"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const navLinks = [
  { label: "Menu", href: "/menu" },
  { label: "How it works", href: "/how-it-works" },
  { label: "Subscribe", href: "/subscribe" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 60);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white border-b-2 border-black"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center">
          <span className="font-heading font-black text-2xl text-primary">
            Prep-Eazy
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`font-bold uppercase text-sm tracking-wider transition-colors hover:text-primary ${
                  isActive
                    ? "text-primary border-b-2 border-primary"
                    : "text-black"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Desktop Order Button */}
        <Link
          href="/order"
          className="hidden md:inline-block bg-primary text-white border-2 border-black shadow-brutal-sm px-5 py-2.5 font-bold uppercase text-sm tracking-wider hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all"
        >
          ORDER NOW
        </Link>

        {/* Mobile Hamburger */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 text-black"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
        >
          {mobileOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Mobile Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -40 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed inset-0 bg-bg border-t-2 border-black z-40 flex flex-col md:hidden"
          >
            {/* Close button */}
            <div className="flex justify-end px-6 py-4">
              <button
                onClick={() => setMobileOpen(false)}
                className="p-2 text-black"
                aria-label="Close menu"
              >
                <X size={32} />
              </button>
            </div>

            {/* Mobile Links */}
            <div className="flex flex-col items-center justify-center flex-1 gap-8">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`font-heading text-3xl font-bold transition-colors ${
                      isActive ? "text-primary" : "text-black"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}

              <Link
                href="/order"
                onClick={() => setMobileOpen(false)}
                className="bg-primary text-white border-2 border-black shadow-brutal px-8 py-4 font-bold uppercase text-lg tracking-wider hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all"
              >
                ORDER NOW
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
