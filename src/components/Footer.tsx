import Link from "next/link";

const FryingPanIcon = ({ className }: { className?: string }) => (
  <svg
    width="32"
    height="32"
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <circle cx="13" cy="15" r="9" fill="#E8572A" />
    <circle cx="13" cy="15" r="6.5" fill="#FFFBF8" opacity="0.2" />
    <rect x="21" y="13" width="10" height="4" rx="2" fill="#E8572A" />
  </svg>
);

const quickLinks = [
  { label: "Menu", href: "/menu" },
  { label: "How it works", href: "/how-it-works" },
  { label: "Subscribe", href: "/subscribe" },
  { label: "Order Now", href: "/order" },
  { label: "Admin", href: "/admin" },
];

export default function Footer() {
  return (
    <footer className="bg-[#1A3557] text-white">
      <div className="max-w-7xl mx-auto py-16 px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
          {/* Column 1: Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <FryingPanIcon />
              <span className="font-heading font-bold text-white text-xl">
                Prep-Eazy
              </span>
            </Link>
            <p className="text-white/60 text-sm leading-relaxed">
              Packed fresh every morning. Delivered to your door. Cooked by you.
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="font-heading font-bold text-white text-sm uppercase tracking-wider mb-4">
              Quick Links
            </h4>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-white/60 text-sm hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Contact */}
          <div>
            <h4 className="font-heading font-bold text-white text-sm uppercase tracking-wider mb-4">
              Contact
            </h4>
            <ul className="space-y-3">
              <li>
                <a
                  href="https://wa.me/919XXXXXXXXX?text=Hi%20Prep-Eazy!"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/60 text-sm hover:text-primary transition-colors"
                >
                  WhatsApp: +91 9XXXXXXXXX
                </a>
              </li>
              <li>
                <a
                  href="https://instagram.com/prepeazy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/60 text-sm hover:text-primary transition-colors"
                >
                  Instagram: @prepeazy
                </a>
              </li>
              <li>
                <a
                  href="https://prepeazy.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/60 text-sm hover:text-primary transition-colors"
                >
                  Website: prepeazy.in
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Compliance */}
          <div>
            <h4 className="font-heading font-bold text-white text-sm uppercase tracking-wider mb-4">
              We&apos;re legit
            </h4>
            <ul className="space-y-3">
              <li className="text-white/60 text-sm">
                FSSAI Licence: XXXXXXXXXX
              </li>
              <li className="text-white/60 text-sm flex items-center gap-2">
                <span className="inline-block w-3 h-3 rounded-full bg-success flex-shrink-0" />
                100% Vegetarian
              </li>
              <li className="text-white/60 text-sm leading-relaxed">
                Packed fresh every morning at SmartQ Cloud Kitchen, Andheri East,
                Mumbai
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/10 mt-12 pt-8 text-center">
          <p className="text-white/40 text-sm">
            &copy; 2024 Prep-Eazy. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
