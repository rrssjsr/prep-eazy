"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { dishes } from "@/data/dishes";

const WHATSAPP_NUMBER = "919XXXXXXXXX";
const DELIVERY_SLOT = "5:00 PM \u2013 7:00 PM";

function getTomorrow(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  // Skip to Monday if tomorrow is Saturday or Sunday
  const day = d.getDay();
  if (day === 0) d.setDate(d.getDate() + 1); // Sunday -> Monday
  if (day === 6) d.setDate(d.getDate() + 2); // Saturday -> Monday
  return d.toISOString().split("T")[0];
}

function isWeekday(dateStr: string): boolean {
  const d = new Date(dateStr + "T00:00:00");
  const day = d.getDay();
  return day >= 1 && day <= 5;
}

export default function OrderPage() {
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [pincode, setPincode] = useState("");
  const [selectedDish, setSelectedDish] = useState(dishes[0]?.id || "");
  const [orderType, setOrderType] = useState<"subscriber" | "onetime">(
    "subscriber"
  );
  const [deliveryDate, setDeliveryDate] = useState(getTomorrow());
  const [instructions, setInstructions] = useState("");
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [pincodeError, setPincodeError] = useState("");

  const dish = dishes.find((d) => d.id === selectedDish);
  const price =
    orderType === "subscriber"
      ? dish?.priceSubscriber || 149
      : dish?.priceStandard || 179;
  const planLabel =
    orderType === "subscriber" ? "Subscriber \u20B9149" : "One-time \u20B9179";

  function formatDate(dateStr: string): string {
    if (!dateStr) return "";
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
  }

  function handlePincodeChange(val: string) {
    const digits = val.replace(/\D/g, "").slice(0, 6);
    setPincode(digits);
    if (digits.length > 0 && digits.length !== 6) {
      setPincodeError("Pincode must be 6 digits");
    } else {
      setPincodeError("");
    }
  }

  function handleDateChange(val: string) {
    if (isWeekday(val)) {
      setDeliveryDate(val);
    }
  }

  function handleSubmit() {
    if (!name || !mobile || !pincode || pincode.length !== 6 || !selectedDish) {
      return;
    }

    const message = `Hi Prep-Eazy! \ud83d\ude4f
Name: ${name}
Dish: ${dish?.name || ""}
Date: ${formatDate(deliveryDate)}
Slot: 5pm\u20137pm
Pincode: ${pincode}
Plan: ${planLabel}
Instructions: ${instructions.trim() || "None"}`;

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
    setShowConfirmation(true);
  }

  if (showConfirmation) {
    return (
      <>
        <section className="bg-primary py-12 text-center">
          <h1 className="font-heading text-4xl font-bold text-white">
            Place your order
          </h1>
          <p className="text-white/80 mt-2">
            Order before 11am, delivered by 6pm.
          </p>
        </section>

        <section className="max-w-lg mx-auto px-4 py-20 text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            className="w-20 h-20 bg-success rounded-full flex items-center justify-center mx-auto mb-6"
          >
            <Check className="w-10 h-10 text-white" />
          </motion.div>

          <h2 className="font-heading text-3xl font-bold text-secondary">
            Your order is confirmed!
          </h2>
          <p className="text-lg font-medium mt-4">
            {dish?.name} &mdash; {formatDate(deliveryDate)}
          </p>
          <p className="text-grey mt-2">
            Your kit arrives by 7pm. Set aside 25 minutes tonight. You&apos;ve
            got this.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
            <Link
              href="/track"
              className="bg-primary text-white px-6 py-3 rounded-standard font-bold hover:bg-primary/90 transition"
            >
              Track your order &rarr;
            </Link>
            <Link
              href="/menu"
              className="border-2 border-secondary text-secondary px-6 py-3 rounded-standard font-bold hover:bg-secondary hover:text-white transition"
            >
              Order another kit &rarr;
            </Link>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      {/* Hero Strip */}
      <section className="bg-primary py-12 text-center">
        <h1 className="font-heading text-4xl font-bold text-white">
          Place your order
        </h1>
        <p className="text-white/80 mt-2">
          Order before 11am, delivered by 6pm.
        </p>
      </section>

      {/* Two Column Layout */}
      <section className="max-w-5xl mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Left: Order Form */}
          <div className="md:w-3/5">
            <div className="space-y-5">
              {/* Name */}
              <div>
                <label className="block font-medium text-secondary mb-1">
                  Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full px-4 py-3 border border-grey/20 rounded-standard focus:outline-none focus:border-primary transition bg-white"
                />
              </div>

              {/* Mobile */}
              <div>
                <label className="block font-medium text-secondary mb-1">
                  Mobile
                </label>
                <div className="flex">
                  <span className="inline-flex items-center px-4 py-3 border border-r-0 border-grey/20 rounded-l-standard bg-background text-grey text-sm">
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) =>
                      setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))
                    }
                    placeholder="9876543210"
                    className="w-full px-4 py-3 border border-grey/20 rounded-r-standard focus:outline-none focus:border-primary transition bg-white"
                  />
                </div>
              </div>

              {/* Pincode */}
              <div>
                <label className="block font-medium text-secondary mb-1">
                  Pincode
                </label>
                <input
                  type="text"
                  required
                  value={pincode}
                  onChange={(e) => handlePincodeChange(e.target.value)}
                  placeholder="400001"
                  className="w-full px-4 py-3 border border-grey/20 rounded-standard focus:outline-none focus:border-primary transition bg-white"
                />
                {pincodeError && (
                  <p className="text-red-500 text-sm mt-1">{pincodeError}</p>
                )}
              </div>

              {/* Dish */}
              <div>
                <label className="block font-medium text-secondary mb-1">
                  Dish
                </label>
                <select
                  value={selectedDish}
                  onChange={(e) => setSelectedDish(e.target.value)}
                  className="w-full px-4 py-3 border border-grey/20 rounded-standard focus:outline-none focus:border-primary transition bg-white"
                >
                  {dishes.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} &mdash; &#8377;
                      {orderType === "subscriber"
                        ? d.priceSubscriber
                        : d.priceStandard}
                    </option>
                  ))}
                </select>
              </div>

              {/* Order Type */}
              <div>
                <label className="block font-medium text-secondary mb-1">
                  Order type
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setOrderType("subscriber")}
                    className={`py-3 rounded-standard font-bold text-sm transition ${
                      orderType === "subscriber"
                        ? "bg-primary text-white"
                        : "border-2 border-grey/20 text-secondary hover:border-primary"
                    }`}
                  >
                    Subscriber &#8377;149
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrderType("onetime")}
                    className={`py-3 rounded-standard font-bold text-sm transition ${
                      orderType === "onetime"
                        ? "bg-primary text-white"
                        : "border-2 border-grey/20 text-secondary hover:border-primary"
                    }`}
                  >
                    One-time &#8377;179
                  </button>
                </div>
              </div>

              {/* Delivery Date */}
              <div>
                <label className="block font-medium text-secondary mb-1">
                  Delivery date
                </label>
                <input
                  type="date"
                  required
                  value={deliveryDate}
                  min={getTomorrow()}
                  onChange={(e) => handleDateChange(e.target.value)}
                  className="w-full px-4 py-3 border border-grey/20 rounded-standard focus:outline-none focus:border-primary transition bg-white"
                />
              </div>

              {/* Delivery Slot */}
              <div>
                <label className="block font-medium text-secondary mb-1">
                  Delivery slot
                </label>
                <div className="w-full px-4 py-3 border border-grey/20 rounded-standard bg-background text-grey cursor-not-allowed">
                  {DELIVERY_SLOT}
                </div>
              </div>

              {/* Special Instructions */}
              <div>
                <label className="block font-medium text-secondary mb-1">
                  Special instructions{" "}
                  <span className="text-grey font-normal">(optional)</span>
                </label>
                <textarea
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  maxLength={100}
                  rows={3}
                  placeholder="e.g. less spicy, extra coriander..."
                  className="w-full px-4 py-3 border border-grey/20 rounded-standard focus:outline-none focus:border-primary transition bg-white resize-none"
                />
                <p className="text-grey text-sm text-right mt-1">
                  {instructions.length}/100
                </p>
              </div>
            </div>
          </div>

          {/* Right: Order Summary */}
          <div className="md:w-2/5">
            <div className="bg-white rounded-standard shadow-card p-6 sticky top-24">
              <h3 className="font-heading text-xl font-bold text-secondary mb-4">
                Order Summary
              </h3>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-grey">Dish</span>
                  <span className="font-medium">{dish?.name || "\u2014"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-grey">Plan</span>
                  <span className="font-medium">{planLabel}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-grey">Delivery</span>
                  <span className="font-medium">
                    {deliveryDate ? formatDate(deliveryDate) : "\u2014"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-grey">Slot</span>
                  <span className="font-medium">{DELIVERY_SLOT}</span>
                </div>
              </div>

              <hr className="my-4 border-grey/10" />

              <div className="flex justify-between items-center">
                <span className="text-grey">Order Total</span>
                <span className="font-heading text-2xl font-bold text-secondary">
                  &#8377;{price}
                </span>
              </div>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={
                  !name ||
                  !mobile ||
                  !pincode ||
                  pincode.length !== 6 ||
                  !selectedDish
                }
                className="bg-primary text-white w-full py-4 rounded-standard font-bold text-lg mt-4 hover:bg-primary/90 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Confirm &amp; Order on WhatsApp
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
