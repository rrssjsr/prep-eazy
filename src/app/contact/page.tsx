import Link from "next/link";

const deliveryAreas = [
  {
    area: "Andheri East",
    pincode: "400069, 400093",
    status: "ACTIVE",
    active: true,
  },
  {
    area: "Powai",
    pincode: "400076",
    status: "COMING SOON",
    active: false,
  },
  {
    area: "Vile Parle",
    pincode: "400057",
    status: "COMING SOON",
    active: false,
  },
  {
    area: "Bandra",
    pincode: "400050",
    status: "COMING SOON",
    active: false,
  },
];

export default function ContactPage() {
  return (
    <>
      {/* ── Hero ── */}
      <section className="bg-primary py-16 text-center border-b-2 border-black">
        <h1 className="font-heading font-black text-5xl max-lg:text-3xl text-white">
          GET IN TOUCH
        </h1>
      </section>

      {/* ── Content ── */}
      <section className="max-w-4xl mx-auto px-6 py-12 grid md:grid-cols-2 gap-8">
        {/* Left — Contact Info */}
        <div className="card-brutal p-8 space-y-6">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-grey font-bold mb-1">
              WHATSAPP
            </p>
            <p className="font-heading font-bold text-2xl text-primary">
              +91 91521 30333
            </p>
            <p className="text-grey text-sm">Fastest way to reach us</p>
          </div>

          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-grey font-bold mb-1">
              EMAIL
            </p>
            <p className="font-heading font-bold text-xl">
              hello@prepeazy.in
            </p>
          </div>

          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-grey font-bold mb-1">
              INSTAGRAM
            </p>
            <p className="font-heading font-bold text-xl text-primary">
              @prepeazy
            </p>
          </div>

          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-grey font-bold mb-1">
              ORDER CUTOFF
            </p>
            <p className="font-bold">11:00 AM daily</p>
            <p className="text-grey text-sm">
              Order before 11am for same-day delivery
            </p>
          </div>

          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-grey font-bold mb-1">
              DELIVERY WINDOW
            </p>
            <p className="font-bold">5:00 PM &ndash; 7:00 PM</p>
          </div>
        </div>

        {/* Right — Delivery Areas */}
        <div className="card-brutal p-8">
          <h2 className="font-heading font-bold text-2xl mb-6">
            WHERE WE DELIVER
          </h2>

          <div className="space-y-0">
            {deliveryAreas.map((area) => (
              <div
                key={area.area}
                className="flex justify-between items-center py-3 border-b border-black/10"
              >
                <div>
                  <span className="font-bold">{area.area}</span>
                  <span className="text-grey text-sm ml-2">
                    &mdash; {area.pincode}
                  </span>
                </div>
                <span
                  className={`badge-brutal text-xs ${
                    area.active
                      ? "bg-success text-white"
                      : "bg-primary/20 text-primary"
                  }`}
                >
                  {area.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── WhatsApp CTA ── */}
      <section className="py-12 bg-secondary text-center">
        <p className="text-white/60">Have a question?</p>
        <h2 className="font-heading font-bold text-3xl text-white mt-2">
          Message us on WhatsApp
        </h2>
        <Link
          href="https://wa.me/919152130333"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary mt-6 inline-block"
        >
          OPEN WHATSAPP
        </Link>
      </section>
    </>
  );
}
