import Link from "next/link";

const footerLinks = [
  { label: "Menu", href: "/menu" },
  { label: "How it works", href: "/how-it-works" },
  { label: "Subscribe", href: "/subscribe" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Order Now", href: "/order" },
];

export default function Footer() {
  return (
    <footer className="bg-black text-white py-16">
      <div className="max-w-7xl mx-auto px-6">
        {/* Top Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Col 1: Brand */}
          <div>
            <h3 className="font-heading font-black text-3xl text-primary mb-4">
              Prep-Eazy
            </h3>
            <p className="text-white/60 text-sm leading-relaxed">
              Packed fresh every morning. Delivered to your door. Cooked by you.
            </p>
          </div>

          {/* Col 2: Links */}
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] text-white/40 mb-4">
              LINKS
            </h4>
            <ul>
              {footerLinks.map((link) => (
                <li key={link.href} className="mb-2">
                  <Link
                    href={link.href}
                    className="text-white/80 text-sm hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Contact */}
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] text-white/40 mb-4">
              CONTACT
            </h4>
            <ul>
              <li className="mb-2">
                <a
                  href="https://wa.me/919152130333?text=Hi%20Prep-Eazy!"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/80 text-sm hover:text-primary transition-colors"
                >
                  WhatsApp: +91 91521 30333
                </a>
              </li>
              <li className="mb-2">
                <a
                  href="https://instagram.com/prepeazy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/80 text-sm hover:text-primary transition-colors"
                >
                  Instagram: @prepeazy
                </a>
              </li>
            </ul>
          </div>

          {/* Col 4: Certified */}
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] text-white/40 mb-4">
              CERTIFIED
            </h4>
            <ul>
              <li className="text-white/80 text-sm mb-2">
                FSSAI: XXXXXXXXXX
              </li>
              <li className="text-white/80 text-sm mb-2 flex items-center gap-2">
                <span className="inline-block w-3 h-3 bg-green-500 flex-shrink-0" />
                100% Vegetarian
              </li>
              <li className="text-white/80 text-sm leading-relaxed">
                SmartQ Cloud Kitchen, Andheri East, Mumbai
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/10 mt-12 pt-6">
          <p className="text-white/40 text-xs">
            &copy; 2024 Prep-Eazy
          </p>
        </div>
      </div>
    </footer>
  );
}
