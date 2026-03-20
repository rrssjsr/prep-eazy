import Link from "next/link";
import { Check, Flame, Users } from "lucide-react";

export default function SubscribePage() {
  return (
    <>
      {/* Hero */}
      <section className="py-16 text-center">
        <h1 className="font-heading text-5xl max-lg:text-3xl font-bold text-secondary">
          Choose your plan
        </h1>
        <p className="text-grey text-lg mt-4">
          Save &#8377;30 per kit when you subscribe. No lock-in.
        </p>
      </section>

      {/* Plan Comparison */}
      <section className="max-w-4xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Subscriber Card */}
          <div className="bg-white rounded-standard shadow-card p-8 border-2 border-primary relative">
            <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-white text-xs font-bold uppercase tracking-wider px-4 py-1 rounded-pill">
              BEST VALUE
            </span>
            <p className="font-heading text-4xl font-bold text-primary">
              &#8377;149/kit
            </p>
            <p className="font-heading text-xl font-bold text-secondary mt-2">
              Subscriber Plan
            </p>
            <ul className="mt-6 space-y-3">
              {[
                "Save \u20B930 per kit vs one-time",
                "3 kits/week (Mon\u2013Fri, choose 3 days)",
                "Menu confirmed Monday morning via WhatsApp",
                "Pause anytime \u2014 1 WhatsApp message",
                "No lock-in, no app required",
                "Home Chef streak tracking",
                "Priority delivery slot",
              ].map((benefit) => (
                <li key={benefit} className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-success shrink-0 mt-0.5" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/order"
              className="bg-primary text-white w-full py-4 rounded-standard font-bold text-lg text-center block mt-8 hover:bg-primary/90 transition"
            >
              Start Subscribing
            </Link>
          </div>

          {/* Standard Card */}
          <div className="bg-white rounded-standard shadow-card p-8">
            <p className="font-heading text-4xl font-bold text-secondary">
              &#8377;179/kit
            </p>
            <p className="font-heading text-xl font-bold text-secondary mt-2">
              Standard Plan
            </p>
            <ul className="mt-6 space-y-3">
              {[
                "Order any day, any time",
                "No commitment",
                "Same quality, same kits",
              ].map((benefit) => (
                <li key={benefit} className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-success shrink-0 mt-0.5" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/order"
              className="border-2 border-secondary text-secondary w-full py-4 rounded-standard font-bold text-lg text-center block mt-8 hover:bg-secondary hover:text-white transition"
            >
              Order One Kit
            </Link>
          </div>
        </div>
      </section>

      {/* Subscription Benefits */}
      <section className="py-20 bg-background">
        <div className="max-w-4xl mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            {/* Cooking Streak */}
            <div className="bg-white rounded-standard shadow-card p-8 text-center">
              <div className="text-5xl animate-flicker">
                <Flame className="w-12 h-12 text-primary mx-auto" />
              </div>
              <h3 className="font-heading font-bold text-xl mt-4">
                Cooking Streak
              </h3>
              <p className="text-grey mt-2">
                Cook consistently and watch your streak grow. Hit 10 cooks and
                unlock Home Chef status.
              </p>
            </div>

            {/* Ladle Points */}
            <div className="bg-white rounded-standard shadow-card p-8 text-center">
              <div className="text-5xl">
                <svg
                  className="w-12 h-12 mx-auto text-primary"
                  viewBox="0 0 48 48"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <ellipse cx="16" cy="14" rx="10" ry="10" />
                  <path d="M22 22 L42 42" />
                </svg>
              </div>
              <h3 className="font-heading font-bold text-xl mt-4">
                Ladle Points
              </h3>
              <p className="text-grey mt-2">
                Earn 1 Ladle Point per kit. 10 points = &#8377;50 off your next
                kit.
              </p>
            </div>

            {/* Community */}
            <div className="bg-white rounded-standard shadow-card p-8 text-center">
              <div className="text-5xl">
                <Users className="w-12 h-12 text-primary mx-auto" />
              </div>
              <h3 className="font-heading font-bold text-xl mt-4">
                WhatsApp Community
              </h3>
              <p className="text-grey mt-2">
                Join after your 2nd order. Recipes, tips, and fellow home cooks.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How Subscription Works */}
      <section className="py-20">
        <h2 className="font-heading text-4xl font-bold text-center mb-12">
          How it works
        </h2>
        <div className="max-w-4xl mx-auto px-4 grid md:grid-cols-3 gap-8">
          {[
            {
              step: 1,
              title: "Subscribe via WhatsApp",
              description:
                "WhatsApp us to subscribe \u2014 we save your details",
            },
            {
              step: 2,
              title: "Pick your days",
              description:
                "Every Monday, we send you the week\u2019s menu and ask for your 3 day choices",
            },
            {
              step: 3,
              title: "Cook & enjoy",
              description:
                "Kits arrive on your chosen days. Cook when ready. Pause whenever.",
            },
          ].map(({ step, title, description }) => (
            <div key={step} className="text-center">
              <div className="bg-primary text-white w-10 h-10 rounded-full flex items-center justify-center font-bold mx-auto mb-4">
                {step}
              </div>
              <h3 className="font-heading font-bold text-lg">{title}</h3>
              <p className="text-grey mt-2">{description}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
