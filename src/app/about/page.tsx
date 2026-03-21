import Link from "next/link";

const stats = [
  { number: "500+", label: "Kits delivered" },
  { number: "25", label: "Minutes to cook" },
  { number: "5", label: "Dishes weekly" },
  { number: "100%", label: "Vegetarian" },
];

export default function AboutPage() {
  return (
    <>
      {/* ── Hero ── */}
      <section className="bg-primary py-20 text-center">
        <h1 className="font-heading font-black text-6xl max-lg:text-3xl text-white">
          ABOUT PREP-EAZY
        </h1>
        <p className="text-white/90 text-2xl mt-4 font-heading italic">
          Cook it. Don&apos;t order it.
        </p>
      </section>

      {/* ── Story ── */}
      <section className="max-w-3xl mx-auto px-6 py-16">
        <p className="text-xs uppercase tracking-[0.3em] text-grey font-bold mb-4">
          OUR STORY
        </p>
        <div className="font-body text-lg leading-relaxed text-grey space-y-6">
          <p>
            We started Prep-Eazy because we were tired of the same cycle &mdash;
            get home late, too tired to cook, order Zomato again, feel guilty
            about the money and the calories. We knew we could cook, we just
            couldn&apos;t deal with the prep.
          </p>
          <p>
            So we built a solution: a meal kit that removes every barrier between
            you and a home-cooked dinner. We buy fresh from APMC Vashi at 6am.
            We wash, peel, chop, measure, and pack everything into colour-coded
            pouches. You just cook.
          </p>
          <p>
            We&apos;re two founders from Mumbai who believe that cooking at home
            shouldn&apos;t be a luxury or a chore &mdash; it should be the
            easiest part of your evening.
          </p>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="py-16 bg-bg">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-0 max-w-5xl mx-auto">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="text-center p-8 border-2 border-black bg-white shadow-brutal"
            >
              <div className="font-heading font-black text-5xl text-primary">
                {stat.number}
              </div>
              <div className="text-xs uppercase tracking-wider text-grey mt-2">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Certifications ── */}
      <section className="max-w-3xl mx-auto px-6 py-16">
        <p className="text-xs uppercase tracking-[0.3em] text-grey font-bold mb-4">
          CERTIFICATIONS
        </p>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="card-brutal p-6">
            <h3 className="font-heading font-bold text-xl mb-2">
              FSSAI CERTIFIED
            </h3>
            <p className="text-xs text-grey uppercase tracking-wider mb-2">
              Licence No. XXXXXXXXXXXXXXXXX
            </p>
            <p className="text-grey text-sm leading-relaxed">
              All ingredients and processes comply with FSSAI food safety
              standards.
            </p>
          </div>
          <div className="card-brutal p-6">
            <h3 className="font-heading font-bold text-xl mb-2 flex items-center gap-2">
              <span className="w-4 h-4 bg-success border-2 border-black inline-block" />
              100% VEGETARIAN
            </h3>
            <p className="text-grey text-sm leading-relaxed">
              Every single ingredient in every kit. Always.
            </p>
          </div>
        </div>
      </section>

      {/* ── Kitchen ── */}
      <section className="py-16 bg-secondary text-white">
        <div className="max-w-3xl mx-auto px-6">
          <p className="text-xs uppercase tracking-[0.3em] text-white/50 font-bold mb-4">
            OUR KITCHEN
          </p>
          <h2 className="font-heading font-bold text-3xl text-white">
            SmartQ Cloud Kitchen
          </h2>
          <p className="text-white/60 mt-2">Andheri East MIDC, Mumbai</p>
          <p className="text-white/60 mt-2">
            Fresh produce daily from APMC Vashi wholesale market
          </p>
          <Link href="/menu" className="btn-primary mt-8 inline-block">
            SEE THIS WEEK&apos;S MENU
          </Link>
        </div>
      </section>
    </>
  );
}
