"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { dishes as fallbackDishes, DishLocal } from "@/data/dishes";
import { Dish as SupaDish } from "@/lib/types";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { ChevronDown } from "lucide-react";

const days = ["ALL", "MON", "TUE", "WED", "THU", "FRI"] as const;

/* Map Supabase dish row to the local Dish shape used by the card */
function mapSupaDish(d: SupaDish): DishLocal {
  return {
    id: d.slug,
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
  };
}

/* ─── Skeleton Card ─── */
function SkeletonCard() {
  return (
    <div className="card-brutal overflow-hidden animate-pulse">
      <div className="h-52 bg-grey/10" />
      <div className="p-6 space-y-4">
        <div className="h-6 bg-grey/10 w-3/4" />
        <div className="h-4 bg-grey/10 w-full" />
        <div className="h-4 bg-grey/10 w-5/6" />
        <div className="flex gap-2">
          <div className="h-8 bg-grey/10 w-20" />
          <div className="h-8 bg-grey/10 w-20" />
          <div className="h-8 bg-grey/10 w-20" />
        </div>
        <div className="grid grid-cols-5 gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-14 bg-grey/10" />
          ))}
        </div>
        <div className="h-12 bg-grey/10 w-full" />
      </div>
    </div>
  );
}

/* ─── Dish Card ─── */
function DishCard({
  dish,
  isPremiumView,
}: {
  dish: DishLocal;
  isPremiumView: boolean;
}) {
  const [showDetails, setShowDetails] = useState(false);
  const displayPrice = isPremiumView ? dish.premiumPrice : dish.basePrice;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      transition={{ duration: 0.3 }}
      className="card-brutal overflow-hidden"
    >
      {/* Image placeholder */}
      <div className="h-52 bg-gradient-to-br from-primary/15 to-primary/5 relative flex items-center justify-center">
        <span className="text-primary/20 font-heading text-3xl font-black uppercase">
          {dish.name}
        </span>
        <span className="badge-brutal bg-primary text-white absolute top-4 right-4">
          {dish.day.slice(0, 3).toUpperCase()}
        </span>
        {isPremiumView && (
          <span className="badge-brutal bg-secondary text-white absolute top-4 left-4">
            PREMIUM
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Name + cuisine */}
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-heading font-black text-2xl">{dish.name}</h2>
          <span className="badge-brutal bg-bg text-xs">{dish.cuisine}</span>
        </div>

        {/* Description */}
        <p className="text-grey mt-3 leading-relaxed">{dish.description}</p>

        {/* Cook time / difficulty / serves */}
        <div className="flex flex-wrap gap-2 mt-4">
          <span className="badge-brutal bg-bg text-xs">{dish.cookTime} MIN</span>
          <span className="badge-brutal bg-bg text-xs">{dish.difficulty.toUpperCase()}</span>
          <span className="badge-brutal bg-bg text-xs">SERVES {dish.serves}</span>
        </div>

        {/* Nutrition grid */}
        <div className="grid grid-cols-5 gap-2 mt-4">
          {[
            { label: "CAL", value: dish.calories },
            { label: "PROTEIN", value: `${dish.protein}g` },
            { label: "CARBS", value: `${dish.carbs}g` },
            { label: "FAT", value: `${dish.fat}g` },
            { label: "FIBRE", value: `${dish.fibre}g` },
          ].map((n) => (
            <div
              key={n.label}
              className="bg-bg border-2 border-black/10 p-3 text-center"
            >
              <div className="text-xs text-grey">{n.label}</div>
              <div className="font-bold text-sm">{n.value}</div>
            </div>
          ))}
        </div>

        {/* Colour-coded pouches */}
        <div className="flex flex-wrap gap-2 mt-4">
          {dish.pouches.map((pouch, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-1.5 text-sm border-2 border-black/10 px-3 py-1.5"
            >
              <span
                className="w-3 h-full min-h-[20px] inline-block flex-shrink-0"
                style={{ backgroundColor: pouch.color }}
              />
              {pouch.label}
            </span>
          ))}
        </div>

        {/* Price */}
        <div className="mt-4">
          <span className="text-primary text-xl font-black">
            {"\u20B9"}{displayPrice}
          </span>
        </div>

        {/* Add-ons */}
        <p className="text-grey text-xs mt-1">
          ADD-ONS AVAILABLE: +{"\u20B9"}60 Dal Chawal &middot; +{"\u20B9"}30 Extra Roti
        </p>

        {/* CTA */}
        <Link
          href="/order"
          className="btn-primary w-full text-center mt-4"
        >
          ORDER THIS KIT
        </Link>

        {/* Accordion: Ingredients & Allergens */}
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="flex items-center justify-between w-full mt-4 pt-4 border-t-2 border-black/10 font-bold text-sm uppercase tracking-wider"
        >
          INGREDIENTS &amp; ALLERGENS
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
                <p className="text-xs font-bold text-grey uppercase tracking-wider mb-2">
                  INGREDIENTS
                </p>
                <p className="text-sm text-grey leading-relaxed">
                  {dish.ingredients.join(", ")}
                </p>
                <p className="text-xs font-bold text-grey uppercase tracking-wider mt-4 mb-2">
                  ALLERGENS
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

/* ─── Page ─── */
export default function MenuPage() {
  const [activeDay, setActiveDay] = useState<string>("ALL");
  const [isPremiumView, setIsPremiumView] = useState(false);
  const [dishes, setDishes] = useState<DishLocal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDishes() {
      try {
        const { data, error } = await supabase
          .from("dishes")
          .select("*")
          .eq("is_available", true)
          .order("day_of_week");

        if (error || !data || data.length === 0 || !data[0].base_price) {
          setDishes(fallbackDishes);
        } else {
          setDishes((data as SupaDish[]).map(mapSupaDish));
        }
      } catch {
        setDishes(fallbackDishes);
      } finally {
        setLoading(false);
      }
    }

    fetchDishes();
  }, []);

  const filteredDishes =
    activeDay === "ALL"
      ? dishes
      : dishes.filter(
          (d) => d.day.slice(0, 3).toUpperCase() === activeDay
        );

  return (
    <>
      {/* ── Hero ── */}
      <section className="bg-primary py-16 text-center">
        <h1 className="font-heading font-black text-6xl max-lg:text-3xl text-white">
          THIS WEEK&apos;S MENU
        </h1>
        <p className="text-white/80 mt-4 text-lg">
          All 5 dishes, rotating weekly.
        </p>
      </section>

      {/* ── Filters ── */}
      <section className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex justify-between items-center flex-wrap gap-4">
          {/* Day tabs */}
          <div className="flex flex-wrap gap-2">
            {days.map((day) => (
              <button
                key={day}
                onClick={() => setActiveDay(day)}
                className={`border-2 border-black font-bold text-xs uppercase tracking-wider px-4 py-2 transition-all duration-150 ${
                  activeDay === day
                    ? "bg-primary text-white shadow-brutal-sm"
                    : "bg-white text-black shadow-brutal-sm hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
                }`}
              >
                {day}
              </button>
            ))}
          </div>

          {/* Price toggle */}
          <div className="flex">
            <button
              onClick={() => setIsPremiumView(false)}
              className={`border-2 border-black font-bold text-xs uppercase tracking-wider px-4 py-2 transition-all duration-150 ${
                !isPremiumView
                  ? "bg-primary text-white"
                  : "bg-white text-black"
              }`}
            >
              BASE {"\u20B9"}120
            </button>
            <button
              onClick={() => setIsPremiumView(true)}
              className={`border-2 border-black border-l-0 font-bold text-xs uppercase tracking-wider px-4 py-2 transition-all duration-150 ${
                isPremiumView
                  ? "bg-primary text-white"
                  : "bg-white text-black"
              }`}
            >
              PREMIUM {"\u20B9"}180
            </button>
          </div>
        </div>
      </section>

      {/* ── Grid ── */}
      <section className="max-w-6xl mx-auto px-6 pb-20">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeDay}
              className="grid grid-cols-1 md:grid-cols-2 gap-8"
            >
              {filteredDishes.map((dish) => (
                <DishCard
                  key={dish.id}
                  dish={dish}
                  isPremiumView={isPremiumView}
                />
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </section>
    </>
  );
}
