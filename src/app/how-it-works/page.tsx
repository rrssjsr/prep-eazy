"use client";

import { useState } from "react";
import { dishes } from "@/data/dishes";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

/* ─── Timeline steps ─── */
const steps = [
  {
    location: "OUR KITCHEN, 6AM",
    text: "We buy from APMC Vashi wholesale market. Freshest produce, lowest cost.",
  },
  {
    location: "OUR KITCHEN, 7AM\u20132PM",
    text: "Everything washed, peeled, chopped, measured, packed into colour-coded pouches.",
  },
  {
    location: "YOUR ORDER",
    text: "You WhatsApp us before 11am. 30-second confirmation.",
  },
  {
    location: "DELIVERY, 5\u20137PM",
    text: "Your kit arrives. Cold-chain maintained throughout.",
  },
  {
    location: "YOUR KITCHEN",
    text: "Open box. Follow colours. Red first, yellow, orange, green.",
  },
  {
    location: "DINNER",
    text: "25 minutes. Dinner made by you.",
  },
];

/* ─── FAQ data ─── */
const faqs = [
  {
    q: "DO I NEED ANY COOKING EQUIPMENT?",
    a: "A stove, a pan, and a pressure cooker (for dal). That\u2019s it. Everything else is in the box.",
  },
  {
    q: "HOW FRESH ARE THE INGREDIENTS?",
    a: "Bought at APMC Vashi the same morning. Pre-washed, sealed, and delivered within hours. Stays fresh 3\u20134 days in the fridge.",
  },
  {
    q: "WHAT IF I\u2019VE NEVER COOKED BEFORE?",
    a: "That\u2019s exactly who this is for. Colour-coded pouches + step-by-step instruction card. If you can boil water, you can cook these kits.",
  },
  {
    q: "HOW LONG DOES DELIVERY TAKE?",
    a: "Order by 11am, delivered between 5\u20137pm the same day. Currently serving select areas in Andheri East.",
  },
  {
    q: "CAN I PAUSE OR CANCEL MY SUBSCRIPTION?",
    a: "Yes. One WhatsApp message. No questions, no lock-in, no cancellation fee.",
  },
  {
    q: "WHAT AREAS DO YOU DELIVER TO?",
    a: "Currently: Andheri East. Expanding to Powai, Vile Parle, and Bandra in the coming weeks.",
  },
  {
    q: "IS EVERYTHING REALLY VEGETARIAN?",
    a: "100%. Every single ingredient, every single kit. FSSAI certified vegetarian facility.",
  },
  {
    q: "WHAT\u2019S THE FSSAI COMPLIANCE STATUS?",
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
      <section className="py-20 bg-bg text-center max-w-4xl mx-auto px-6">
        <h1 className="font-heading font-black text-6xl max-lg:text-3xl">
          From box to plate in 25 minutes.
        </h1>
        <p className="text-grey text-xl mt-4">
          Here&apos;s exactly what happens.
        </p>
      </section>

      {/* ── Timeline ── */}
      <section className="max-w-3xl mx-auto px-6 py-16">
        <div className="relative">
          {/* Vertical thick black line */}
          <div className="absolute left-6 top-0 w-1 bg-black h-full" />

          <div className="flex flex-col">
            {steps.map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="relative pl-16 pb-12"
              >
                {/* Dot */}
                <div className="absolute left-4 top-1 w-5 h-5 bg-primary border-2 border-black" />

                {/* Location label */}
                <span className="badge-brutal bg-bg text-xs mb-2 inline-block">
                  {step.location}
                </span>

                {/* Description */}
                <p className="text-grey leading-relaxed mt-2">
                  {step.text}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Colour Demo ── */}
      <section className="py-20 bg-black text-white">
        <div className="max-w-4xl mx-auto px-6">
          <p className="uppercase tracking-[0.2em] text-xs text-white/50 font-bold text-center mb-2">
            SEE WHAT&apos;S INSIDE
          </p>
          <h2 className="font-heading font-black text-5xl max-lg:text-3xl text-center text-white mb-12">
            Each kit, decoded
          </h2>

          {/* Dish selector */}
          <div className="flex flex-wrap justify-center gap-2 mb-10">
            {dishes.map((dish) => (
              <button
                key={dish.id}
                onClick={() => setActiveDish(dish.id)}
                className={`border-2 border-white/30 font-bold text-xs uppercase tracking-wider px-4 py-2 transition-all duration-150 ${
                  activeDish === dish.id
                    ? "bg-primary text-white border-primary"
                    : "bg-transparent text-white hover:bg-white/10"
                }`}
              >
                {dish.name}
              </button>
            ))}
          </div>

          {/* Pouches grid */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeDish}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-2 lg:grid-cols-4 gap-4"
            >
              {currentDish.pouches.map((pouch, i) => (
                <div
                  key={i}
                  className="border-2 border-white/20 p-6 text-center"
                >
                  {/* Color bar */}
                  <div
                    className="w-full h-2"
                    style={{ backgroundColor: pouch.color }}
                  />

                  {/* Step */}
                  <p className="text-xs text-white/50 uppercase tracking-wider mt-3">
                    STEP {i + 1}
                  </p>

                  {/* Label */}
                  <p className="font-heading font-bold text-white mt-1">
                    {pouch.label}
                  </p>

                  {/* Contents */}
                  <p className="text-white/60 text-sm mt-1">
                    {pouch.contents}
                  </p>
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="py-20 max-w-3xl mx-auto px-6">
        <h2 className="font-heading font-black text-5xl max-lg:text-3xl text-center mb-12">
          FAQ
        </h2>

        <div>
          {faqs.map((faq, i) => (
            <div key={i} className="border-b-2 border-black py-5">
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full flex justify-between items-center font-bold text-left uppercase text-sm tracking-wider"
              >
                <span className="pr-4">{faq.q}</span>
                <motion.span
                  animate={{ rotate: openFaq === i ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex-shrink-0"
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
