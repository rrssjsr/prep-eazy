"use client";

import { useState } from "react";
import { dishes } from "@/data/dishes";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
  ChevronDown,
  ShoppingCart,
  ChefHat,
  Truck,
  UtensilsCrossed,
  Camera,
  Sunrise,
} from "lucide-react";

/* ─── Timeline steps ─── */
const steps = [
  {
    location: "Our kitchen, 6am",
    text: "We buy from APMC Vashi wholesale market at 6am. Freshest produce, lowest cost.",
    icon: Sunrise,
  },
  {
    location: "Our kitchen, 7am\u20132pm",
    text: "Everything washed, peeled, chopped, measured, packed into colour-coded pouches. Sealed for 3\u20134 day freshness.",
    icon: ChefHat,
  },
  {
    location: "Your order",
    text: "You WhatsApp us before 11am. 30-second confirmation. That\u2019s the whole order process.",
    icon: ShoppingCart,
  },
  {
    location: "Delivery, 5\u20137pm",
    text: "Your kit arrives. Cold-chain maintained throughout. Thermal label with dish name, date, FSSAI number.",
    icon: Truck,
  },
  {
    location: "Your kitchen, evening",
    text: "Open box. Follow colours. Red pouch first, yellow second, orange third, green to finish.",
    icon: UtensilsCrossed,
  },
  {
    location: "Dinner",
    text: "25 minutes. Dinner made by you. Photograph it and send it to us.",
    icon: Camera,
  },
];

/* ─── FAQ data ─── */
const faqs = [
  {
    q: "Do I need any cooking equipment?",
    a: "A stove, a pan, and a pressure cooker (for dal). That\u2019s it. Everything else is in the box.",
  },
  {
    q: "How fresh are the ingredients?",
    a: "Bought at APMC Vashi the same morning. Pre-washed, sealed, and delivered within hours. Stays fresh 3\u20134 days in the fridge.",
  },
  {
    q: "What if I\u2019ve never cooked before?",
    a: "That\u2019s exactly who this is for. Colour-coded pouches + step-by-step instruction card. If you can boil water, you can cook these kits.",
  },
  {
    q: "How long does delivery take?",
    a: "Order by 11am, delivered between 5\u20137pm the same day. Currently serving select areas in Andheri East.",
  },
  {
    q: "Can I pause or cancel my subscription?",
    a: "Yes. One WhatsApp message. No questions, no lock-in, no cancellation fee.",
  },
  {
    q: "What areas do you deliver to?",
    a: "Currently: Andheri East. Expanding to Powai, Vile Parle, and Bandra in the coming weeks.",
  },
  {
    q: "Is everything really vegetarian?",
    a: "100%. Every single ingredient, every single kit. FSSAI certified vegetarian facility.",
  },
  {
    q: "What\u2019s the FSSAI compliance status?",
    a: "Fully compliant. FSSAI licence number displayed on every kit and on our website footer.",
  },
];

export default function HowItWorksPage() {
  const [activeDish, setActiveDish] = useState(dishes[0].id);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const currentDish = dishes.find((d) => d.id === activeDish)!;

  return (
    <>
      {/* ── Hero ── */}
      <section className="py-20 text-center max-w-4xl mx-auto px-4">
        <h1 className="font-heading text-[64px] max-lg:text-[36px] text-secondary font-bold leading-tight">
          From box to plate in 25 minutes.
        </h1>
        <p className="text-grey text-xl mt-4">
          Here&apos;s exactly what happens&nbsp;&mdash; in your kitchen and ours.
        </p>
      </section>

      {/* ── Timeline ── */}
      <section className="max-w-4xl mx-auto px-4 py-16">
        <div className="relative">
          {/* Center line (desktop only) */}
          <div className="hidden md:block absolute left-1/2 -translate-x-1/2 w-0.5 bg-primary/20 h-full top-0" />

          <div className="flex flex-col gap-12 md:gap-16">
            {steps.map((step, i) => {
              const isLeft = i % 2 === 0;
              const Icon = step.icon;

              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.5, delay: i * 0.08 }}
                  className="relative md:grid md:grid-cols-2 md:gap-12 items-center"
                >
                  {/* Step dot on center line (desktop) */}
                  <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-primary items-center justify-center text-white text-xs font-bold z-10">
                    {i + 1}
                  </div>

                  {/* Left card or spacer */}
                  {isLeft ? (
                    <>
                      <div className="md:text-right">
                        <div className="bg-white rounded-standard shadow-card p-6">
                          <div className="flex items-center gap-3 md:justify-end mb-3">
                            <span className="md:hidden w-7 h-7 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                              {i + 1}
                            </span>
                            <Icon size={20} className="text-primary" />
                            <span className="text-xs font-semibold text-primary uppercase tracking-wide">
                              {step.location}
                            </span>
                          </div>
                          <p className="text-secondary leading-relaxed">
                            {step.text}
                          </p>
                        </div>
                      </div>
                      <div className="hidden md:block" />
                    </>
                  ) : (
                    <>
                      <div className="hidden md:block" />
                      <div>
                        <div className="bg-white rounded-standard shadow-card p-6">
                          <div className="flex items-center gap-3 mb-3">
                            <span className="md:hidden w-7 h-7 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                              {i + 1}
                            </span>
                            <Icon size={20} className="text-primary" />
                            <span className="text-xs font-semibold text-primary uppercase tracking-wide">
                              {step.location}
                            </span>
                          </div>
                          <p className="text-secondary leading-relaxed">
                            {step.text}
                          </p>
                        </div>
                      </div>
                    </>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Colour System Interactive Demo ── */}
      <section className="py-20 bg-secondary text-white">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="font-heading text-4xl font-bold text-center text-white mb-10">
            See what&apos;s inside each kit
          </h2>

          {/* Dish selector buttons */}
          <div className="flex flex-wrap justify-center gap-2 mb-10">
            {dishes.map((dish) => (
              <button
                key={dish.id}
                onClick={() => setActiveDish(dish.id)}
                className={`rounded-pill px-5 py-2 text-sm font-semibold transition ${
                  activeDish === dish.id
                    ? "bg-primary text-white"
                    : "bg-white/10 text-white/80 hover:bg-white/20"
                }`}
              >
                {dish.name}
              </button>
            ))}
          </div>

          {/* Pouches display */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeDish}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              {currentDish.pouches.map((pouch, i) => (
                <div
                  key={i}
                  className="rounded-xl p-6 bg-white/10 border-2"
                  style={{ borderColor: pouch.color }}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <span
                      className="w-5 h-5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: pouch.color }}
                    />
                    <span className="font-semibold text-white">
                      {pouch.label}
                    </span>
                  </div>
                  <p className="text-white/70 text-sm">{pouch.contents}</p>
                  <p className="text-white/50 text-xs mt-2 uppercase tracking-wide font-semibold">
                    Step {i + 1}: {pouch.label}
                  </p>
                </div>
              ))}
            </motion.div>
          </AnimatePresence>

          {/* CTA */}
          <div className="text-center mt-12">
            <Link
              href="/menu"
              className="inline-block bg-primary text-white rounded-pill px-8 py-3 font-semibold hover:bg-primary/90 transition text-lg"
            >
              See the menu &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* ── FAQ Accordion ── */}
      <section className="py-20 max-w-3xl mx-auto px-4">
        <h2 className="font-heading text-4xl font-bold text-center mb-12">
          Frequently asked questions
        </h2>

        <div className="divide-y divide-grey/10">
          {faqs.map((faq, i) => (
            <div key={i} className="py-4">
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="flex items-center justify-between w-full text-left"
              >
                <span className="font-semibold text-secondary pr-4">
                  {faq.q}
                </span>
                <motion.span
                  animate={{ rotate: openFaq === i ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex-shrink-0 text-grey"
                >
                  <ChevronDown size={20} />
                </motion.span>
              </button>
              <AnimatePresence initial={false}>
                {openFaq === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <p className="text-grey leading-relaxed pt-3">
                      {faq.a}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
