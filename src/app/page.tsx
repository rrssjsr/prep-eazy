"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Clock, ShoppingCart, Brain } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { dishes as fallbackDishes } from "@/data/dishes";

/* ------------------------------------------------------------------ */
/*  STATIC DATA                                                        */
/* ------------------------------------------------------------------ */

const tickerItems = [
  "PALAK PANEER IN 22 MINS",
  "FIRST TIME COOKING SINCE MOVING TO MUMBAI",
  "TASTES LIKE RESTAURANT",
  "SAVED \u20B93,200 VS ZOMATO",
  "DAL TADKA PERFECT FIRST TRY",
];

const colourPouches = [
  { color: "#DC2626", label: "Open first", instruction: "Base + aromatics" },
  { color: "#F59E0B", label: "Add second", instruction: "Spice blend. 30 secs." },
  { color: "#E8572A", label: "Main ingredient", instruction: "Paneer / chickpeas / potato" },
  { color: "#16A34A", label: "Finish", instruction: "Cream, garnish, herbs" },
];

const testimonials = [
  {
    initials: "P",
    quote: "I actually cooked dinner on a Tuesday. First time in months.",
    name: "PRIYA, 28, ANDHERI EAST",
  },
  {
    initials: "R",
    quote: "The palak paneer tasted exactly like my mum\u2019s. I don\u2019t know how.",
    name: "ROHAN, 31, POWAI",
  },
  {
    initials: "S",
    quote: "We cook together now instead of arguing about what to order.",
    name: "SNEHA & ARJUN, 26 & 29, VILE PARLE",
  },
];

const problems = [
  {
    icon: Clock,
    title: "No time to prep",
    body: "You get home at 8pm. The last thing you want is to wash, chop, and measure for 45 minutes.",
  },
  {
    icon: ShoppingCart,
    title: "Grocery friction",
    body: "Buying exact quantities is impossible. Half the vegetables go bad.",
  },
  {
    icon: Brain,
    title: "Decision fatigue",
    body: "Figuring out what to cook, whether you have ingredients \u2014 it\u2019s exhausting.",
  },
];

const steps = [
  {
    number: "01",
    title: "Order by 11am",
    description: "WhatsApp us your pincode and dish. Confirm in 30 seconds.",
  },
  {
    number: "02",
    title: "Delivered by 6pm",
    description: "Pre-measured, colour-coded pouches arrive at your door.",
  },
  {
    number: "03",
    title: "Cook in 25 mins",
    description: "Follow the colours. Red first, yellow, orange, green. Done.",
  },
];

/* ------------------------------------------------------------------ */
/*  PAGE                                                               */
/* ------------------------------------------------------------------ */

export default function Home() {
  const [dishes, setDishes] = useState(fallbackDishes);

  useEffect(() => {
    async function fetchDishes() {
      const { data, error } = await supabase
        .from("dishes")
        .select("*")
        .order("day_of_week");

      if (!error && data && data.length > 0) {
        // Map Supabase column names to local Dish shape
        const mapped = data.map((d: Record<string, unknown>) => ({
          id: d.slug || d.id,
          name: d.name,
          slug: d.slug,
          day: d.day_of_week,
          description: d.description,
          cookTime: d.cook_time_mins,
          calories: d.calories,
          protein: d.protein_g,
          carbs: d.carbs_g,
          fat: d.fat_g,
          fibre: d.fibre_g,
          basePrice: d.base_price,
          premiumPrice: d.premium_price,
          isPremium: d.is_premium,
          cuisine: d.cuisine,
          difficulty: d.difficulty,
          serves: d.serves,
          pouches: d.pouches,
          ingredients: d.ingredients,
          allergens: d.allergens,
        }));
        setDishes(mapped as typeof fallbackDishes);
      }
    }
    fetchDishes();
  }, []);

  const heroCards = dishes.slice(0, 3);
  const heroRotations = [-3, 1, 3];
  const heroOffsets = [0, 50, 100];

  const tickerString = tickerItems.join(" \u2605 ") + " \u2605 ";

  return (
    <>
      {/* ============================================================
          HERO
          ============================================================ */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 w-full grid lg:grid-cols-2 gap-12 items-center py-24 lg:py-0">
          {/* Left */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0 }}
            >
              <span className="badge-brutal bg-primary text-white">
                NOW DELIVERING IN ANDHERI EAST
              </span>
            </motion.div>

            <motion.h1
              className="font-heading font-black text-7xl max-lg:text-4xl text-black leading-[0.95] mt-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              Tired of ordering in every night?
            </motion.h1>

            <motion.p
              className="font-heading font-black text-6xl max-lg:text-3xl text-primary mt-4"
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
              <p className="text-lg text-grey max-w-xl mt-6">
                Pre-measured. Pre-washed. Colour-coded. Everything ready in your
                box &mdash; you just cook. Dinner in 25 minutes, made by you.
              </p>

              {/* CTAs */}
              <div className="flex flex-wrap gap-4 mt-8">
                <Link href="/order" className="btn-primary">
                  ORDER TONIGHT &rarr;
                </Link>
                <Link href="/menu" className="btn-outline">
                  SEE THE MENU
                </Link>
              </div>

              {/* Trust badges */}
              <div className="flex flex-wrap gap-4 mt-6">
                {["NUTRITIONIST APPROVED", "FSSAI CERTIFIED", "VEG ONLY"].map(
                  (badge) => (
                    <span
                      key={badge}
                      className="badge-brutal bg-white text-xs"
                    >
                      {badge}
                    </span>
                  )
                )}
              </div>
            </motion.div>
          </div>

          {/* Right — Stacked dish cards (desktop only) */}
          <div className="hidden lg:block">
            <div className="relative h-[420px]">
              {heroCards.map((dish, i) => (
                <motion.div
                  key={dish.id}
                  className={`card-brutal absolute left-1/2 -translate-x-1/2 w-72 ${
                    i === 0 ? "animate-float" : ""
                  }`}
                  style={{
                    top: heroOffsets[i],
                    rotate: `${heroRotations[i]}deg`,
                    zIndex: 3 - i,
                  }}
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 + i * 0.15 }}
                >
                  <h3 className="font-heading font-bold text-xl text-black">
                    {dish.name}
                  </h3>
                  <span className="badge-brutal bg-bg text-xs mt-3 inline-block">
                    <Clock size={12} className="inline mr-1" />
                    {dish.cookTime} MIN
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          TICKER
          ============================================================ */}
      <section className="bg-black py-4 ticker-wrapper overflow-hidden">
        <div className="animate-ticker flex whitespace-nowrap">
          {[0, 1].map((dup) => (
            <span
              key={dup}
              className="text-white text-sm font-bold uppercase tracking-wider"
            >
              {tickerString}
            </span>
          ))}
        </div>
      </section>

      {/* ============================================================
          THE PROBLEM
          ============================================================ */}
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-6">
          <p className="text-xs uppercase tracking-[0.3em] text-grey font-bold mb-2 text-center">
            THE PROBLEM
          </p>
          <h2 className="font-heading font-black text-5xl max-lg:text-3xl text-center mb-16">
            Why you stopped cooking
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            {problems.map((col, i) => (
              <motion.div
                key={col.title}
                className="card-brutal-hover p-8"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
              >
                <div className="w-16 h-16 bg-primary flex items-center justify-center border-2 border-black mb-6">
                  <col.icon size={28} className="text-white" />
                </div>
                <h3 className="font-heading font-bold text-xl mb-3">
                  {col.title}
                </h3>
                <p className="text-grey text-sm leading-relaxed">{col.body}</p>
              </motion.div>
            ))}
          </div>

          <motion.p
            className="font-heading font-bold italic text-2xl text-primary text-center mt-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            Prep-Eazy removes all three.
          </motion.p>
        </div>
      </section>

      {/* ============================================================
          HOW IT WORKS
          ============================================================ */}
      <section className="py-20 bg-black text-white">
        <div className="max-w-6xl mx-auto px-6">
          <p className="text-xs uppercase tracking-[0.3em] text-white/50 font-bold mb-2 text-center">
            HOW IT WORKS
          </p>
          <h2 className="font-heading font-black text-5xl max-lg:text-3xl text-center text-white mb-16">
            Three steps. Dinner done.
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((step, i) => (
              <motion.div
                key={step.number}
                className="border-2 border-white/20 p-8 hover:border-primary transition"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
              >
                <span className="font-heading font-black text-7xl text-primary mb-4 block">
                  {step.number}
                </span>
                <h3 className="font-heading font-bold text-xl text-white mb-2">
                  {step.title}
                </h3>
                <p className="text-white/60 text-sm">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          MENU PREVIEW
          ============================================================ */}
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-6">
          <p className="text-xs uppercase tracking-[0.3em] text-grey font-bold mb-2 text-center">
            THIS WEEK&apos;S KITS
          </p>
          <h2 className="font-heading font-black text-5xl max-lg:text-3xl text-center mb-4">
            5 dishes, rotating weekly
          </h2>
          <p className="text-grey text-center mb-12">
            All vegetarian. All nutritionist-approved.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {dishes.map((dish, i) => (
              <motion.div
                key={dish.id}
                className="card-brutal-hover overflow-hidden"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
              >
                {/* Top gradient area */}
                <div className="h-44 bg-gradient-to-br from-primary/20 to-primary/5 relative">
                  <span className="badge-brutal bg-primary text-white absolute top-3 right-3">
                    {dish.day}
                  </span>
                  {dish.isPremium && (
                    <span className="badge-brutal bg-secondary text-white absolute top-3 left-3">
                      PREMIUM
                    </span>
                  )}
                </div>

                {/* Content */}
                <div className="p-5">
                  <h3 className="font-heading font-bold text-xl mb-1">
                    {dish.name}
                  </h3>
                  <p className="text-grey text-sm line-clamp-2 mb-3">
                    {dish.description}
                  </p>
                  <span className="badge-brutal bg-bg text-xs inline-block">
                    <Clock size={12} className="inline mr-1" />
                    {dish.cookTime} MIN
                  </span>

                  {/* Nutrition */}
                  <div className="flex gap-3 mt-3 text-xs text-grey">
                    <span>{dish.calories} Cal</span>
                    <span>{dish.protein}g Pro</span>
                    <span>{dish.carbs}g Carb</span>
                    <span>{dish.fat}g Fat</span>
                  </div>

                  {/* Price */}
                  <div className="mt-3">
                    <span className="font-heading font-bold text-xl text-primary">
                      FROM &#8377;120
                    </span>
                  </div>

                  <Link
                    href="/order"
                    className="text-primary font-bold text-xs uppercase tracking-wider mt-3 hover:underline block"
                  >
                    ORDER THIS KIT &rarr;
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>

          <Link
            href="/menu"
            className="btn-outline mx-auto block w-fit mt-10"
          >
            SEE FULL MENU &rarr;
          </Link>
        </div>
      </section>

      {/* ============================================================
          COLOUR CODE
          ============================================================ */}
      <section className="py-20 bg-primary">
        <div className="max-w-5xl mx-auto px-6">
          <p className="text-xs uppercase tracking-[0.3em] text-white/60 font-bold mb-2 text-center">
            THE COLOUR CODE
          </p>
          <h2 className="font-heading font-black text-5xl max-lg:text-3xl text-center text-white mb-4">
            Your colour-coded kitchen
          </h2>
          <p className="text-white/80 text-center mb-12">
            Each pouch tells you when to add it. No guessing.
          </p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {colourPouches.map((pouch, i) => (
              <motion.div
                key={pouch.label}
                className="bg-white border-2 border-black p-6 text-center shadow-brutal"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
              >
                {/* Color strip */}
                <div
                  className="w-full h-3 mb-4"
                  style={{ backgroundColor: pouch.color }}
                />
                <h3 className="font-heading font-bold text-lg text-black">
                  {pouch.label}
                </h3>
                <p className="text-grey text-sm mt-2">{pouch.instruction}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          TESTIMONIALS
          ============================================================ */}
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-6">
          <p className="text-xs uppercase tracking-[0.3em] text-grey font-bold mb-2 text-center">
            REAL KITCHENS
          </p>
          <h2 className="font-heading font-black text-5xl max-lg:text-3xl text-center mb-12">
            Real cooks. Real Mumbai flats.
          </h2>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                className="card-brutal p-8"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
              >
                {/* Initials */}
                <div className="w-12 h-12 bg-primary text-white font-bold flex items-center justify-center border-2 border-black mb-4">
                  {t.initials}
                </div>

                {/* Stars */}
                <div className="text-primary text-lg">
                  {"\u2605\u2605\u2605\u2605\u2605"}
                </div>

                {/* Quote */}
                <p className="font-heading italic text-lg text-black mt-3 leading-relaxed">
                  &ldquo;{t.quote}&rdquo;
                </p>

                {/* Name */}
                <p className="text-grey text-sm mt-4 font-bold">{t.name}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          PRICING CTA
          ============================================================ */}
      <section className="py-20 bg-secondary">
        <div className="max-w-6xl mx-auto px-6">
          <motion.h2
            className="font-heading font-black text-7xl max-lg:text-4xl text-white text-center"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            Cook tonight.
          </motion.h2>
          <p className="text-white/70 text-xl text-center mt-4">
            Order before 11am, delivered by 6pm.
          </p>

          <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto mt-12">
            {/* Base Kit */}
            <div className="bg-white border-2 border-black p-8 shadow-brutal">
              <span className="badge-brutal bg-primary text-white mb-4 inline-block">
                BASE KIT
              </span>
              <p className="font-heading font-black text-4xl text-primary">
                FROM &#8377;120/KIT
              </p>
              <ul className="mt-6 space-y-3 text-sm text-grey">
                {[
                  "Pre-measured ingredients",
                  "Colour-coded pouches",
                  "Step-by-step card",
                  "25 min cook time",
                ].map((item) => (
                  <li key={item}>
                    <span className="text-primary mr-2">&rarr;</span>
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/order"
                className="btn-primary w-full text-center mt-6 block"
              >
                ORDER NOW
              </Link>
            </div>

            {/* Add-ons */}
            <div className="border-2 border-white/30 p-8 text-white">
              <span className="badge-brutal bg-white/10 text-white border-white/30 mb-4 inline-block">
                ADD-ONS
              </span>
              <p className="font-heading font-black text-4xl">
                CUSTOMISE
              </p>
              <ul className="mt-6 space-y-3 text-sm text-white/70">
                {[
                  "+\u20B960 Premium upgrade",
                  "+\u20B960 Dal chawal add-on",
                  "+\u20B930 Extra roti pack",
                ].map((item) => (
                  <li key={item}>
                    <span className="text-white mr-2">&rarr;</span>
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/order"
                className="border-2 border-white text-white px-6 py-3 font-bold uppercase tracking-wider text-center block mt-6 hover:bg-white hover:text-secondary transition"
              >
                CUSTOMISE YOUR KIT
              </Link>
            </div>
          </div>

          <p className="text-white/50 text-sm text-center mt-8">
            No minimum. No lock-in. Pause anytime.
          </p>
        </div>
      </section>
    </>
  );
}
