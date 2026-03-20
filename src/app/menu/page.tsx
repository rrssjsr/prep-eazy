"use client";

import { useState } from "react";
import { dishes, Dish } from "@/data/dishes";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
  Clock,
  ChefHat,
  Users,
  ChevronDown,
} from "lucide-react";

const days = ["All", "Mon", "Tue", "Wed", "Thu", "Fri"] as const;

function DishCard({
  dish,
  isSubscriber,
}: {
  dish: Dish;
  isSubscriber: boolean;
}) {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      transition={{ duration: 0.3 }}
      className="bg-white rounded-standard shadow-card overflow-hidden"
    >
      {/* Placeholder image area */}
      <div className="h-56 bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
        <span className="text-primary/30 font-heading text-2xl font-bold">
          {dish.name}
        </span>
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Name + badges */}
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-heading font-bold text-2xl text-secondary">
            {dish.name}
          </h2>
          <span className="bg-primary/10 text-primary rounded-pill px-3 py-1 text-xs font-semibold">
            {dish.day}
          </span>
          <span className="bg-secondary/10 text-secondary rounded-pill px-3 py-1 text-xs font-semibold">
            {dish.cuisine}
          </span>
        </div>

        {/* Description */}
        <p className="text-grey mt-3 leading-relaxed">{dish.description}</p>

        {/* Cook time / difficulty / serves badges */}
        <div className="flex flex-wrap gap-2 mt-4">
          <span className="inline-flex items-center gap-1.5 bg-background rounded-pill px-3 py-1.5 text-sm text-secondary">
            <Clock size={14} />
            {dish.cookTime} min
          </span>
          <span className="inline-flex items-center gap-1.5 bg-background rounded-pill px-3 py-1.5 text-sm text-secondary">
            <ChefHat size={14} />
            {dish.difficulty}
          </span>
          <span className="inline-flex items-center gap-1.5 bg-background rounded-pill px-3 py-1.5 text-sm text-secondary">
            <Users size={14} />
            Serves {dish.serves}
          </span>
        </div>

        {/* Nutrition grid */}
        <div className="grid grid-cols-5 gap-2 mt-4">
          {[
            { label: "Cal", value: dish.calories },
            { label: "Protein", value: `${dish.protein}g` },
            { label: "Carbs", value: `${dish.carbs}g` },
            { label: "Fat", value: `${dish.fat}g` },
            { label: "Fibre", value: `${dish.fibre}g` },
          ].map((n) => (
            <div
              key={n.label}
              className="bg-background rounded-lg p-3 text-center"
            >
              <div className="text-xs text-grey">{n.label}</div>
              <div className="font-bold text-secondary">{n.value}</div>
            </div>
          ))}
        </div>

        {/* Colour-coded pouches */}
        <div className="flex flex-wrap gap-3 mt-4">
          {dish.pouches.map((pouch, i) => (
            <span key={i} className="inline-flex items-center gap-1.5 text-sm text-secondary">
              <span
                className="w-3 h-3 rounded-full inline-block flex-shrink-0"
                style={{ backgroundColor: pouch.color }}
              />
              {pouch.label}
            </span>
          ))}
        </div>

        {/* Price */}
        <div className="mt-4">
          {isSubscriber ? (
            <div className="flex items-baseline gap-2">
              <span className="text-primary text-xl font-bold">
                {"\u20B9"}{dish.priceSubscriber}
              </span>
              <span className="text-grey text-sm line-through">
                {"\u20B9"}{dish.priceStandard}
              </span>
              <span className="text-success text-sm font-semibold">
                Save {"\u20B9"}{dish.priceStandard - dish.priceSubscriber}
              </span>
            </div>
          ) : (
            <span className="text-secondary text-xl font-bold">
              {"\u20B9"}{dish.priceStandard}
            </span>
          )}
        </div>

        {/* CTA */}
        <Link
          href="/order"
          className="bg-primary text-white w-full py-3 rounded-standard font-semibold text-center block mt-4 hover:bg-primary/90 transition"
        >
          Order this kit
        </Link>

        {/* Accordion: Ingredients & Allergens */}
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="flex items-center justify-between w-full mt-4 pt-4 border-t border-grey/10 text-secondary font-semibold text-sm"
        >
          Ingredients & Allergens
          <motion.span
            animate={{ rotate: showDetails ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown size={18} />
          </motion.span>
        </button>
        <AnimatePresence initial={false}>
          {showDetails && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <div className="pt-3 pb-1">
                <p className="text-xs font-semibold text-grey uppercase tracking-wide mb-2">
                  Ingredients
                </p>
                <p className="text-sm text-grey leading-relaxed">
                  {dish.ingredients.join(", ")}
                </p>
                <p className="text-xs font-semibold text-grey uppercase tracking-wide mt-4 mb-2">
                  Allergens
                </p>
                <p className="text-sm text-grey leading-relaxed">
                  {dish.allergens.join(", ")}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export default function MenuPage() {
  const [activeDay, setActiveDay] = useState<string>("All");
  const [isSubscriber, setIsSubscriber] = useState(true);

  const filteredDishes =
    activeDay === "All"
      ? dishes
      : dishes.filter((d) => d.dayShort === activeDay);

  return (
    <>
      {/* Hero strip */}
      <section className="bg-primary py-16 text-center">
        <h1 className="font-heading text-5xl max-lg:text-3xl font-bold text-white">
          This week&apos;s menu
        </h1>
        <p className="text-white/80 text-lg mt-4">
          All 5 dishes, rotating weekly.
        </p>
      </section>

      {/* Filter & Toggle */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          {/* Day tabs */}
          <div className="flex flex-wrap gap-2">
            {days.map((day) => (
              <button
                key={day}
                onClick={() => setActiveDay(day)}
                className={`rounded-pill px-5 py-2 text-sm font-semibold transition ${
                  activeDay === day
                    ? "bg-primary text-white"
                    : "bg-white text-secondary border border-grey/20"
                }`}
              >
                {day}
              </button>
            ))}
          </div>

          {/* Price toggle */}
          <button
            onClick={() => setIsSubscriber(!isSubscriber)}
            className="flex items-center gap-3 text-sm font-semibold text-secondary"
          >
            <span className={isSubscriber ? "text-primary" : "text-grey"}>
              Subscriber prices ({"\u20B9"}149)
            </span>
            <div
              className={`relative w-12 h-6 rounded-full transition-colors ${
                isSubscriber ? "bg-primary" : "bg-grey/30"
              }`}
            >
              <div
                className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  isSubscriber ? "left-6" : "left-0.5"
                }`}
              />
            </div>
            <span className={!isSubscriber ? "text-secondary" : "text-grey"}>
              Standard prices ({"\u20B9"}179)
            </span>
          </button>
        </div>
      </section>

      {/* Dish Grid */}
      <section className="max-w-7xl mx-auto px-4 pb-20">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeDay}
            className="grid grid-cols-1 md:grid-cols-2 gap-8"
          >
            {filteredDishes.map((dish) => (
              <DishCard
                key={dish.id}
                dish={dish}
                isSubscriber={isSubscriber}
              />
            ))}
          </motion.div>
        </AnimatePresence>
      </section>
    </>
  );
}
