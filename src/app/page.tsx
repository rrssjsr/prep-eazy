"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  Clock,
  ShoppingCart,
  Brain,
  MessageCircle,
  Package,
  ChefHat,
  Star,
} from "lucide-react";
import { dishes } from "@/data/dishes";

const tickerItems = [
  "Palak Paneer cooked in 22 mins",
  "First time I cooked since moving to Mumbai",
  "Tastes exactly like restaurant",
  "Saved \u20B93,200 vs Zomato last month",
  "Dal Tadka was perfect first try",
];

const colourPouches = [
  {
    color: "#DC2626",
    label: "Open first",
    instruction: "Base + aromatics. Start here.",
  },
  {
    color: "#F59E0B",
    label: "Add second",
    instruction: "Spice blend. 30 seconds.",
  },
  {
    color: "#E8572A",
    label: "Main ingredient",
    instruction: "Paneer / chickpeas / potato.",
  },
  {
    color: "#16A34A",
    label: "Finish",
    instruction: "Cream, garnish, fresh herbs.",
  },
];

const testimonials = [
  {
    initials: "P",
    quote:
      "I actually cooked dinner on a Tuesday. First time in months.",
    name: "Priya, 28, Andheri East",
  },
  {
    initials: "R",
    quote:
      "The palak paneer tasted exactly like my mum\u2019s. I don\u2019t know how.",
    name: "Rohan, 31, Powai",
  },
  {
    initials: "S&A",
    quote:
      "We cook together now instead of arguing about what to order.",
    name: "Sneha & Arjun, 26 & 29, Vile Parle",
  },
];

const steps = [
  {
    icon: MessageCircle,
    number: "01",
    title: "Order by 11am",
    description:
      "Browse the weekly menu, pick your kits, and order via our site or WhatsApp. That\u2019s it \u2014 takes 2 minutes.",
  },
  {
    icon: Package,
    number: "02",
    title: "Delivered by 6pm",
    description:
      "Colour-coded pouches, pre-measured and pre-washed, arrive at your door. Everything stays fresh in insulated packaging.",
  },
  {
    icon: ChefHat,
    number: "03",
    title: "Cook in 25 mins",
    description:
      "Follow the pouch order: red, yellow, orange, green. No recipe needed. Dinner is served.",
  },
];

export default function Home() {
  const heroCards = dishes.slice(0, 3);

  return (
    <>
      {/* ============================================================
          SECTION 1.2 — HERO
          ============================================================ */}
      <section className="relative min-h-[85vh] lg:min-h-screen flex items-center overflow-hidden">
        {/* Decorative circle */}
        <div className="absolute w-[600px] h-[600px] rounded-full bg-primary/5 -top-40 -right-40 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 w-full grid lg:grid-cols-5 gap-12 items-center py-20 lg:py-0">
          {/* Left — 60% (3/5 cols) */}
          <div className="lg:col-span-3">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0 }}
            >
              <span className="inline-block bg-primary/10 text-primary rounded-pill px-4 py-1.5 text-sm font-medium">
                Now delivering in Andheri East
              </span>
            </motion.div>

            <motion.h1
              className="font-heading text-[40px] lg:text-[72px] leading-tight text-secondary font-bold mt-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              Tired of ordering in every night?
            </motion.h1>

            <motion.p
              className="font-heading italic text-[28px] lg:text-[48px] text-primary mt-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              Cook it instead.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <p className="text-lg text-grey max-w-lg mt-6">
                Pre-measured. Pre-washed. Colour-coded. Everything ready in
                your box &mdash; you just cook. Dinner in 25 minutes, made by
                you.
              </p>

              {/* CTAs */}
              <div className="flex flex-wrap gap-4 mt-8">
                <Link
                  href="/order"
                  className="bg-primary text-white px-8 py-4 rounded-standard text-lg font-semibold hover:opacity-90 transition"
                >
                  Order Tonight &rarr;
                </Link>
                <Link
                  href="/menu"
                  className="border-2 border-secondary text-secondary px-8 py-4 rounded-standard text-lg font-semibold hover:bg-secondary hover:text-white transition"
                >
                  See this week&apos;s menu
                </Link>
              </div>

              {/* Trust badges */}
              <div className="flex flex-wrap gap-6 mt-6">
                {["Nutritionist approved", "FSSAI certified", "Veg only"].map(
                  (badge) => (
                    <span
                      key={badge}
                      className="flex items-center gap-1.5 text-sm text-grey/70"
                    >
                      <svg
                        className="w-4 h-4 text-success"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2.5}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      {badge}
                    </span>
                  )
                )}
              </div>
            </motion.div>
          </div>

          {/* Right — 40% (2/5 cols): Card stack on desktop */}
          <div className="lg:col-span-2 hidden lg:block">
            <div className="relative h-[420px]">
              {heroCards.map((dish, i) => {
                const rotations = [-3, 2, 0];
                const offsets = [0, 40, 80];
                return (
                  <motion.div
                    key={dish.id}
                    className={`absolute left-0 right-0 mx-auto w-72 bg-white rounded-standard shadow-card p-4 ${
                      i === 2 ? "animate-float" : ""
                    }`}
                    style={{
                      top: offsets[i],
                      rotate: `${rotations[i]}deg`,
                      zIndex: i + 1,
                    }}
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 + i * 0.15 }}
                  >
                    <h3 className="font-heading font-bold text-secondary text-lg">
                      {dish.name}
                    </h3>
                    <div className="flex gap-2 mt-2">
                      <span className="inline-flex items-center gap-1 bg-primary/10 text-primary rounded-pill px-3 py-1 text-xs font-semibold">
                        <Clock size={12} /> {dish.cookTime} min
                      </span>
                      <span className="inline-flex items-center bg-secondary/10 text-secondary rounded-pill px-3 py-1 text-xs font-semibold">
                        {dish.calories} kcal
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Mobile: single card */}
          <div className="lg:hidden">
            <motion.div
              className="bg-white rounded-standard shadow-card p-4 max-w-xs mx-auto"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <h3 className="font-heading font-bold text-secondary text-lg">
                {heroCards[0].name}
              </h3>
              <div className="flex gap-2 mt-2">
                <span className="inline-flex items-center gap-1 bg-primary/10 text-primary rounded-pill px-3 py-1 text-xs font-semibold">
                  <Clock size={12} /> {heroCards[0].cookTime} min
                </span>
                <span className="inline-flex items-center bg-secondary/10 text-secondary rounded-pill px-3 py-1 text-xs font-semibold">
                  {heroCards[0].calories} kcal
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 1.3 — SOCIAL PROOF TICKER
          ============================================================ */}
      <section className="bg-primary py-3 ticker-wrapper">
        <div className="overflow-hidden">
          <div className="animate-ticker flex whitespace-nowrap">
            {[0, 1].map((dup) => (
              <span key={dup} className="flex items-center">
                {tickerItems.map((item, idx) => (
                  <span key={`${dup}-${idx}`} className="flex items-center">
                    <span className="text-white text-sm font-medium px-4">
                      &#10003; {item}
                    </span>
                    <span className="text-white/50 text-sm">&middot;</span>
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 1.4 — THE PROBLEM
          ============================================================ */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <p className="uppercase tracking-[0.2em] text-sm text-grey font-medium text-center mb-4">
            THE PROBLEM WE SOLVE
          </p>

          <div className="grid md:grid-cols-3 gap-12 mt-12">
            {[
              {
                icon: Clock,
                title: "No time to prep",
                body: "You get home at 8pm. The last thing you want is to wash, chop, and measure for 45 minutes before you even start cooking.",
              },
              {
                icon: ShoppingCart,
                title: "Grocery friction",
                body: "Buying exact quantities is impossible. Half the vegetables go bad. The rest get forgotten.",
              },
              {
                icon: Brain,
                title: "Decision fatigue",
                body: "Figuring out what to cook, whether you have all the ingredients, and how much of each \u2014 it\u2019s exhausting before you\u2019ve even begun.",
              },
            ].map((col, i) => (
              <motion.div
                key={col.title}
                className="text-center md:text-left"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
              >
                <col.icon size={40} className="text-primary mx-auto md:mx-0" />
                <h3 className="font-heading font-bold text-xl text-secondary mt-4">
                  {col.title}
                </h3>
                <p className="text-grey mt-2 leading-relaxed">{col.body}</p>
              </motion.div>
            ))}
          </div>

          <p className="font-heading italic text-2xl text-primary text-center mt-16">
            Prep-Eazy removes all three. You just cook.
          </p>
        </div>
      </section>

      {/* ============================================================
          SECTION 1.5 — HOW IT WORKS
          ============================================================ */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="font-heading text-[28px] lg:text-[48px] text-secondary font-bold text-center mb-16">
            Three steps. Dinner done.
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((step, i) => (
              <motion.div
                key={step.number}
                className="relative bg-background rounded-standard p-8"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
              >
                <span className="font-heading text-[120px] text-primary/10 absolute -top-8 -left-2 font-bold leading-none select-none pointer-events-none">
                  {step.number}
                </span>
                <div className="relative z-10">
                  <step.icon size={36} className="text-primary" />
                  <p className="text-sm text-primary font-semibold uppercase tracking-wider mt-4">
                    Step {step.number}
                  </p>
                  <h3 className="font-heading font-bold text-xl text-secondary mt-2">
                    {step.title}
                  </h3>
                  <p className="text-grey mt-2 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 1.6 — THIS WEEK'S MENU PREVIEW
          ============================================================ */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="font-heading text-[28px] lg:text-[48px] text-secondary font-bold text-center">
            This week&apos;s kits
          </h2>
          <p className="text-grey text-lg text-center mt-4 max-w-xl mx-auto">
            5 dishes, rotating weekly. All vegetarian, all
            nutritionist-approved.
          </p>

          {/* Desktop grid */}
          <div className="hidden md:grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
            {dishes.map((dish) => (
              <div
                key={dish.id}
                className="bg-white rounded-standard shadow-card overflow-hidden hover:-translate-y-2 transition-transform duration-300"
              >
                <div className="h-48 bg-gradient-to-br from-primary/20 to-primary/5 relative">
                  <span className="absolute top-3 right-3 bg-white rounded-pill px-3 py-1 text-xs font-semibold text-secondary">
                    {dish.day}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="font-heading font-bold text-xl text-secondary">
                    {dish.name}
                  </h3>
                  <p className="text-sm text-grey line-clamp-2 mt-1">
                    {dish.description}
                  </p>
                  <span className="inline-flex items-center gap-1 bg-primary/10 text-primary rounded-pill px-3 py-1 text-xs font-semibold mt-3">
                    <Clock size={12} /> {dish.cookTime} min
                  </span>
                  <div className="flex gap-4 mt-3 text-xs text-grey">
                    <span>{dish.calories} Cal</span>
                    <span>{dish.protein}g Pro</span>
                    <span>{dish.carbs}g Carb</span>
                    <span>{dish.fat}g Fat</span>
                  </div>
                  <div className="mt-3">
                    <span className="text-primary font-bold">
                      Subscriber &#8377;{dish.priceSubscriber}
                    </span>
                    <span className="text-grey line-through ml-2">
                      &#8377;{dish.priceStandard}
                    </span>
                  </div>
                  <Link
                    href="/order"
                    className="text-primary font-semibold text-sm mt-3 inline-block hover:underline"
                  >
                    Order this kit &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Mobile horizontal scroll */}
          <div className="md:hidden flex overflow-x-auto snap-x gap-4 mt-12 hide-scrollbar pb-4">
            {dishes.map((dish) => (
              <div
                key={dish.id}
                className="min-w-[280px] snap-center bg-white rounded-standard shadow-card overflow-hidden flex-shrink-0"
              >
                <div className="h-48 bg-gradient-to-br from-primary/20 to-primary/5 relative">
                  <span className="absolute top-3 right-3 bg-white rounded-pill px-3 py-1 text-xs font-semibold text-secondary">
                    {dish.day}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="font-heading font-bold text-xl text-secondary">
                    {dish.name}
                  </h3>
                  <p className="text-sm text-grey line-clamp-2 mt-1">
                    {dish.description}
                  </p>
                  <span className="inline-flex items-center gap-1 bg-primary/10 text-primary rounded-pill px-3 py-1 text-xs font-semibold mt-3">
                    <Clock size={12} /> {dish.cookTime} min
                  </span>
                  <div className="flex gap-4 mt-3 text-xs text-grey">
                    <span>{dish.calories} Cal</span>
                    <span>{dish.protein}g Pro</span>
                    <span>{dish.carbs}g Carb</span>
                    <span>{dish.fat}g Fat</span>
                  </div>
                  <div className="mt-3">
                    <span className="text-primary font-bold">
                      Subscriber &#8377;{dish.priceSubscriber}
                    </span>
                    <span className="text-grey line-through ml-2">
                      &#8377;{dish.priceStandard}
                    </span>
                  </div>
                  <Link
                    href="/order"
                    className="text-primary font-semibold text-sm mt-3 inline-block hover:underline"
                  >
                    Order this kit &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Full menu CTA */}
          <div className="text-center mt-10">
            <Link
              href="/menu"
              className="border-2 border-primary text-primary px-8 py-3 rounded-standard font-semibold inline-block hover:bg-primary hover:text-white transition"
            >
              See full menu &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 1.7 — COLOUR CODE SYSTEM
          ============================================================ */}
      <section className="py-20 bg-secondary text-white">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="font-heading text-[28px] lg:text-[48px] text-white font-bold text-center">
            Your colour-coded kitchen
          </h2>
          <p className="text-white/70 text-center text-lg mt-4 max-w-xl mx-auto">
            No recipe confusion. Each pouch tells you exactly when to add it.
          </p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
            {colourPouches.map((pouch, i) => (
              <motion.div
                key={pouch.label}
                className="bg-white/10 backdrop-blur rounded-standard p-6 text-center"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
              >
                <div
                  className="w-16 h-16 rounded-full mx-auto mb-4"
                  style={{ backgroundColor: pouch.color }}
                />
                <h3 className="font-heading font-bold text-lg">
                  {pouch.label}
                </h3>
                <p className="text-white/70 text-sm mt-2">
                  {pouch.instruction}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 1.8 — TESTIMONIALS
          ============================================================ */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="font-heading text-[28px] lg:text-[48px] text-secondary font-bold text-center">
            Real cooks. Real kitchens. Real Mumbai flats.
          </h2>

          <div className="grid md:grid-cols-3 gap-8 mt-12">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                className="bg-white rounded-standard shadow-card p-8"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
              >
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                    {t.initials}
                  </div>
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        size={16}
                        className="text-primary fill-current"
                      />
                    ))}
                  </div>
                </div>
                <p className="font-heading italic text-lg text-secondary mt-4 leading-relaxed">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <p className="text-sm text-grey mt-4">{t.name}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 1.9 — NUTRITION TRANSPARENCY
          ============================================================ */}
      <section className="py-16 bg-[#F5F0EB]">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="font-heading text-4xl font-bold text-center text-secondary">
            Every kit, nutritionist-verified
          </h2>

          <div className="max-w-md mx-auto mt-10 bg-white rounded-standard shadow-card p-8">
            <h3 className="font-heading font-bold text-xl text-secondary">
              Paneer Butter Masala
            </h3>
            <div className="grid grid-cols-3 gap-3 mt-6">
              {[
                { label: "Calories", value: "520kcal" },
                { label: "Protein", value: "18g" },
                { label: "Carbs", value: "38g" },
                { label: "Fat", value: "22g" },
                { label: "Fibre", value: "4g" },
              ].map((n) => (
                <div
                  key={n.label}
                  className="bg-background rounded-standard p-3 text-center"
                >
                  <p className="text-xs text-grey">{n.label}</p>
                  <p className="font-bold text-secondary mt-1">{n.value}</p>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 mt-6 text-sm text-success">
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
              Approved by a registered nutritionist, Mumbai
            </div>
          </div>

          <p className="text-grey text-center mt-6 max-w-lg mx-auto">
            Calorie count, macro breakdown, and allergen info on every single
            kit. No guessing.
          </p>
        </div>
      </section>

      {/* ============================================================
          SECTION 1.10 — PRICING CTA
          ============================================================ */}
      <section className="py-20 bg-primary">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="font-heading text-[36px] lg:text-[56px] text-white font-bold">
            Cook tonight.
          </h2>
          <p className="text-white/80 text-xl mt-4">
            Order before 11am, delivered by 6pm. Dinner made by you.
          </p>

          <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto mt-12">
            {/* Subscriber card */}
            <div className="bg-white rounded-standard p-8 text-left">
              <p className="font-heading text-3xl font-bold text-secondary">
                &#8377;149/kit
              </p>
              <span className="inline-block bg-primary/10 text-primary rounded-pill px-3 py-1 text-xs font-semibold mt-2">
                Subscribe
              </span>
              <ul className="mt-6 space-y-3">
                {[
                  "Save \u20B930 per kit",
                  "3 kits/week",
                  "Pause anytime",
                  "No lock-in",
                  "Priority delivery",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2 text-sm text-grey"
                  >
                    <svg
                      className="w-4 h-4 text-success flex-shrink-0"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2.5}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/subscribe"
                className="bg-secondary text-white w-full py-3 rounded-standard font-semibold text-center block mt-6 hover:opacity-90 transition"
              >
                Subscribe now
              </Link>
            </div>

            {/* Non-subscriber card */}
            <div className="border-2 border-white rounded-standard p-8 text-left text-white">
              <p className="font-heading text-3xl font-bold">
                &#8377;179/kit
              </p>
              <span className="inline-block bg-white/20 text-white rounded-pill px-3 py-1 text-xs font-semibold mt-2">
                One-time
              </span>
              <ul className="mt-6 space-y-3">
                {[
                  "No commitment",
                  "Same quality kits",
                  "Order any day",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2 text-sm text-white/80"
                  >
                    <svg
                      className="w-4 h-4 text-white flex-shrink-0"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2.5}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/order"
                className="border-2 border-white text-white w-full py-3 rounded-standard font-semibold text-center block mt-6 hover:bg-white hover:text-primary transition"
              >
                Order a kit
              </Link>
            </div>
          </div>

          <p className="text-white/70 text-sm mt-8">
            No minimum. No lock-in. Pause anytime on WhatsApp.
          </p>
        </div>
      </section>
    </>
  );
}
