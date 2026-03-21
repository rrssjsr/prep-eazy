import Link from "next/link";

export default function SubscribePage() {
  return (
    <>
      {/* ── Hero ── */}
      <section className="py-16 bg-bg text-center">
        <h1 className="font-heading font-black text-6xl max-lg:text-3xl">
          CHOOSE YOUR PLAN
        </h1>
        <p className="text-grey text-lg mt-4">
          Earn points. Unlock discounts. Level up your cooking.
        </p>
      </section>

      {/* ── Plans ── */}
      <section className="max-w-4xl mx-auto px-6 py-12">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Subscriber */}
          <div className="card-brutal p-8 border-primary relative">
            <span className="badge-brutal bg-primary text-white absolute -top-4 left-6">
              BEST VALUE
            </span>
            <p className="font-heading font-black text-5xl text-primary mt-2">
              FROM {"\u20B9"}120/KIT
            </p>
            <p className="font-bold uppercase tracking-wider text-sm mt-2">
              SUBSCRIBER
            </p>
            <ul className="mt-6 space-y-3">
              {[
                "Base kit from \u20B9120",
                "Add-ons: +\u20B960 premium, +\u20B960 dal chawal, +\u20B930 extra roti",
                "Earn Ladle Points with every order",
                "Unlock discounts up to \u20B950/order",
                "5 tiers: Home Cook \u2192 Master Chef",
                "3 kits/week (Mon\u2013Fri)",
                "Menu confirmed Monday via WhatsApp",
                "Pause anytime \u2014 1 message",
                "No lock-in, no app",
                "Priority delivery",
              ].map((benefit) => (
                <li key={benefit} className="flex items-start gap-2 text-sm">
                  <span className="text-primary font-bold mt-0.5">{"\u2192"}</span>
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/order"
              className="btn-primary w-full text-center mt-8"
            >
              START SUBSCRIBING
            </Link>
          </div>

          {/* Standard */}
          <div className="card-brutal p-8">
            <p className="font-heading font-black text-5xl">
              {"\u20B9"}180/KIT
            </p>
            <p className="font-bold uppercase tracking-wider text-sm mt-2">
              STANDARD
            </p>
            <ul className="mt-6 space-y-3">
              {[
                "Base kit from \u20B9180",
                "Add-ons: +\u20B960 premium, +\u20B960 dal chawal, +\u20B930 extra roti",
                "Order any day",
                "No commitment",
                "Same quality",
              ].map((benefit) => (
                <li key={benefit} className="flex items-start gap-2 text-sm">
                  <span className="font-bold mt-0.5">{"\u2192"}</span>
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/order"
              className="btn-outline w-full text-center mt-8"
            >
              ORDER ONE KIT
            </Link>
          </div>
        </div>
      </section>

      {/* ── Benefits ── */}
      <section className="py-20 bg-bg">
        <div className="max-w-4xl mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-8">
            {/* Cooking Streak */}
            <div className="border-2 border-black bg-white p-8 text-center shadow-brutal">
              <span className="text-5xl block">{"\uD83D\uDD25"}</span>
              <h3 className="font-heading font-bold text-xl mt-4">
                COOKING STREAK
              </h3>
              <p className="text-grey text-sm mt-2">
                Cook consistently and watch your streak grow. Hit 10 cooks and unlock Home Chef status.
              </p>
            </div>

            {/* Ladle Points */}
            <div className="border-2 border-black bg-white p-8 text-center shadow-brutal">
              <span className="text-5xl block">{"\uD83E\uDD44"}</span>
              <h3 className="font-heading font-bold text-xl mt-4">
                LADLE POINTS
              </h3>
              <p className="text-grey text-sm mt-2">
                Earn Ladle Points with every order. Unlock discounts up to {"\u20B9"}50/order across 5 tiers.
              </p>
            </div>

            {/* Tier System */}
            <div className="border-2 border-black bg-white p-8 text-center shadow-brutal">
              <span className="text-5xl block">{"\uD83C\uDFC6"}</span>
              <h3 className="font-heading font-bold text-xl mt-4">
                5-TIER REWARDS
              </h3>
              <p className="text-grey text-sm mt-2">
                Home Cook {"\u2192"} Kitchen Pro {"\u2192"} Sous Chef {"\u2192"} Head Chef {"\u2192"} Master Chef. Each tier unlocks bigger discounts.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── How Sub Works ── */}
      <section className="py-20 max-w-4xl mx-auto px-6">
        <h2 className="font-heading font-black text-4xl text-center mb-12">
          HOW IT WORKS
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              step: 1,
              title: "WHATSAPP US TO SUBSCRIBE",
              desc: "Send us a message, we save your details and preferences.",
            },
            {
              step: 2,
              title: "PICK YOUR 3 DAYS EVERY MONDAY",
              desc: "We send the week\u2019s menu. You choose which days you want kits delivered.",
            },
            {
              step: 3,
              title: "KITS ARRIVE. COOK. PAUSE WHENEVER.",
              desc: "Delivered on your chosen days. Cook when ready. One message to pause.",
            },
          ].map(({ step, title, desc }) => (
            <div key={step} className="card-brutal p-6 text-center">
              <div className="w-12 h-12 bg-primary text-white font-black text-xl flex items-center justify-center border-2 border-black mx-auto mb-4">
                {step}
              </div>
              <h3 className="font-bold uppercase text-sm mt-2">{title}</h3>
              <p className="text-grey text-sm mt-2">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
