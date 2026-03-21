"use client";

import { supabase } from "@/lib/supabase";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { dishes as fallbackDishes } from "@/data/dishes";

const WHATSAPP_NUMBER = "919XXXXXXXXX";
const DELIVERY_SLOT = "5:00 PM – 7:00 PM";

interface DishOption {
  id: string;
  name: string;
  priceSubscriber: number;
  priceStandard: number;
}

function getTomorrow(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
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
  const [dishes, setDishes] = useState<DishOption[]>([]);
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [pincode, setPincode] = useState("");
  const [selectedDish, setSelectedDish] = useState("");
  const [orderType, setOrderType] = useState<"subscriber" | "onetime">("subscriber");
  const [deliveryDate, setDeliveryDate] = useState(getTomorrow());
  const [instructions, setInstructions] = useState("");
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [pincodeError, setPincodeError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const hasRazorpay = !!process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;

  // Fetch dishes from Supabase on mount, fall back to static data
  useEffect(() => {
    async function fetchDishes() {
      try {
        const { data, error } = await supabase
          .from("dishes")
          .select("id, name, price_subscriber, price_standard")
          .eq("is_available", true);

        if (!error && data && data.length > 0) {
          const mapped = data.map((d) => ({
            id: d.id,
            name: d.name,
            priceSubscriber: d.price_subscriber,
            priceStandard: d.price_standard,
          }));
          setDishes(mapped);
          setSelectedDish(mapped[0].id);
        } else {
          // Fallback to static dishes
          const mapped = fallbackDishes.map((d) => ({
            id: d.id,
            name: d.name,
            priceSubscriber: d.priceSubscriber,
            priceStandard: d.priceStandard,
          }));
          setDishes(mapped);
          setSelectedDish(mapped[0].id);
        }
      } catch {
        const mapped = fallbackDishes.map((d) => ({
          id: d.id,
          name: d.name,
          priceSubscriber: d.priceSubscriber,
          priceStandard: d.priceStandard,
        }));
        setDishes(mapped);
        setSelectedDish(mapped[0].id);
      }
    }
    fetchDishes();
  }, []);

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

  async function saveOrder(paymentId?: string, paymentStatus?: string) {
    try {
      await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone: mobile,
          pincode,
          dish_id: selectedDish,
          order_type: orderType,
          price,
          delivery_date: deliveryDate,
          delivery_slot: DELIVERY_SLOT,
          special_instructions: instructions.trim() || null,
          payment_id: paymentId || null,
          payment_status: paymentStatus || "pending",
        }),
      });
    } catch (err) {
      console.error("Failed to save order:", err);
    }
  }

  function loadRazorpayScript(): Promise<boolean> {
    return new Promise((resolve) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if (typeof window !== "undefined" && (window as any).Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  }

  async function handleRazorpayPayment() {
    setIsLoading(true);

    try {
      const res = await fetch("/api/razorpay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: price * 100,
          dish_name: dish?.name || "",
          customer_name: name,
        }),
      });

      if (!res.ok) {
        alert("Payment gateway not available. Please try WhatsApp ordering.");
        setIsLoading(false);
        return;
      }

      const order = await res.json();
      const loaded = await loadRazorpayScript();

      if (!loaded) {
        alert("Failed to load payment gateway.");
        setIsLoading(false);
        return;
      }

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: "Prep-Eazy",
        description: `${dish?.name} - ${planLabel}`,
        order_id: order.id,
        handler: async (response: { razorpay_payment_id: string }) => {
          await saveOrder(response.razorpay_payment_id, "paid");
          setShowConfirmation(true);
        },
        prefill: {
          name,
          contact: mobile,
        },
        theme: {
          color: "#E8572A",
        },
        modal: {
          ondismiss: () => setIsLoading(false),
        },
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const rzp = new ((window as any).Razorpay)(options);
      rzp.on("payment.failed", () => {
        alert("Payment failed. Please try again.");
        setIsLoading(false);
      });
      rzp.open();
    } catch {
      alert("Something went wrong. Please try again.");
      setIsLoading(false);
    }
  }

  function handleWhatsAppOrder() {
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
    saveOrder(undefined, "pending");
    setShowConfirmation(true);
  }

  function handleSubmit() {
    if (!name || !mobile || !pincode || pincode.length !== 6 || !selectedDish) {
      alert("Please fill in all required fields.");
      return;
    }
    if (!isWeekday(deliveryDate)) {
      alert("Please select a weekday (Mon-Fri) for delivery.");
      return;
    }

    if (hasRazorpay) {
      handleRazorpayPayment();
    } else {
      handleWhatsAppOrder();
    }
  }

  // Confirmation screen
  if (showConfirmation) {
    return (
      <>
        <section className="bg-primary py-12 text-center border-b-2 border-black">
          <h1 className="font-heading font-black text-5xl max-lg:text-3xl text-white">
            PLACE YOUR ORDER
          </h1>
          <p className="text-white/80 mt-2">
            Order before 11am. Dinner by 6pm.
          </p>
        </section>

        <section className="max-w-5xl mx-auto px-6 py-20">
          <AnimatePresence>
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              className="card-brutal max-w-md mx-auto p-8 text-center"
            >
              <div className="w-20 h-20 bg-success text-white font-black text-4xl flex items-center justify-center border-2 border-black mx-auto shadow-brutal">
                &#10003;
              </div>

              <h2 className="font-heading font-black text-3xl mt-6">
                ORDER CONFIRMED
              </h2>

              <p className="text-lg font-medium mt-4">
                {dish?.name} &mdash; {formatDate(deliveryDate)}
              </p>

              <p className="text-grey mt-4">
                Your kit arrives by 7pm. Set aside 25 minutes.
              </p>

              <Link href="/track" className="btn-outline mt-6 inline-block">
                TRACK ORDER
              </Link>

              <Link
                href="/menu"
                className="text-primary font-bold text-sm uppercase mt-4 block hover:underline"
              >
                ORDER ANOTHER KIT &rarr;
              </Link>
            </motion.div>
          </AnimatePresence>
        </section>
      </>
    );
  }

  return (
    <>
      {/* Hero Strip */}
      <section className="bg-primary py-12 text-center border-b-2 border-black">
        <h1 className="font-heading font-black text-5xl max-lg:text-3xl text-white">
          PLACE YOUR ORDER
        </h1>
        <p className="text-white/80 mt-2">
          Order before 11am. Dinner by 6pm.
        </p>
      </section>

      {/* Two Column Layout */}
      <section className="max-w-5xl mx-auto px-6 py-12">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Left: Order Form */}
          <div className="md:w-3/5">
            <div className="space-y-5">
              {/* Name */}
              <div>
                <label className="font-bold text-sm uppercase tracking-wider mb-2 block">
                  Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="input-brutal"
                />
              </div>

              {/* Mobile */}
              <div>
                <label className="font-bold text-sm uppercase tracking-wider mb-2 block">
                  Mobile
                </label>
                <input
                  type="text"
                  required
                  value={mobile}
                  onChange={(e) =>
                    setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))
                  }
                  placeholder="+91 XXXXX XXXXX"
                  className="input-brutal"
                />
              </div>

              {/* Pincode */}
              <div>
                <label className="font-bold text-sm uppercase tracking-wider mb-2 block">
                  Pincode
                </label>
                <input
                  type="text"
                  required
                  value={pincode}
                  onChange={(e) => handlePincodeChange(e.target.value)}
                  placeholder="400001"
                  maxLength={6}
                  className="input-brutal"
                />
                {pincodeError && (
                  <p className="text-red-500 text-sm mt-1">{pincodeError}</p>
                )}
              </div>

              {/* Dish */}
              <div>
                <label className="font-bold text-sm uppercase tracking-wider mb-2 block">
                  Dish
                </label>
                <select
                  value={selectedDish}
                  onChange={(e) => setSelectedDish(e.target.value)}
                  className="input-brutal appearance-none"
                >
                  {dishes.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} — ₹
                      {orderType === "subscriber"
                        ? d.priceSubscriber
                        : d.priceStandard}
                    </option>
                  ))}
                </select>
              </div>

              {/* Order Type */}
              <div>
                <label className="font-bold text-sm uppercase tracking-wider mb-2 block">
                  Order Type
                </label>
                <div className="flex">
                  <button
                    type="button"
                    onClick={() => setOrderType("subscriber")}
                    className={`w-1/2 py-3 border-2 border-black font-bold text-sm uppercase tracking-wide transition-all duration-150 ${
                      orderType === "subscriber"
                        ? "bg-primary text-white"
                        : "bg-white text-black"
                    }`}
                  >
                    SUBSCRIBER ₹149
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrderType("onetime")}
                    className={`w-1/2 py-3 border-2 border-l-0 border-black font-bold text-sm uppercase tracking-wide transition-all duration-150 ${
                      orderType === "onetime"
                        ? "bg-primary text-white"
                        : "bg-white text-black"
                    }`}
                  >
                    ONE-TIME ₹179
                  </button>
                </div>
              </div>

              {/* Delivery Date */}
              <div>
                <label className="font-bold text-sm uppercase tracking-wider mb-2 block">
                  Delivery Date
                </label>
                <input
                  type="date"
                  required
                  value={deliveryDate}
                  min={getTomorrow()}
                  onChange={(e) => handleDateChange(e.target.value)}
                  className="input-brutal"
                />
                <p className="text-xs text-grey mt-1">Mon–Fri only</p>
              </div>

              {/* Delivery Slot */}
              <div>
                <label className="font-bold text-sm uppercase tracking-wider mb-2 block">
                  Delivery Slot
                </label>
                <input
                  type="text"
                  disabled
                  value={DELIVERY_SLOT}
                  className="input-brutal bg-bg cursor-not-allowed"
                />
              </div>

              {/* Special Instructions */}
              <div>
                <label className="font-bold text-sm uppercase tracking-wider mb-2 block">
                  Special Instructions{" "}
                  <span className="text-grey font-normal normal-case tracking-normal">
                    (optional)
                  </span>
                </label>
                <textarea
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  maxLength={100}
                  rows={3}
                  placeholder="e.g. less spicy, extra coriander..."
                  className="input-brutal resize-none"
                />
                <p className="text-xs text-grey text-right">
                  {instructions.length}/100
                </p>
              </div>
            </div>
          </div>

          {/* Right: Order Summary */}
          <div className="md:w-2/5">
            <div className="card-brutal p-6 sticky top-24">
              <p className="font-bold text-xs uppercase tracking-[0.2em] text-grey mb-4">
                ORDER SUMMARY
              </p>

              <div className="space-y-0">
                <div className="flex justify-between py-2 border-b border-black/10 text-sm">
                  <span className="text-grey">Dish</span>
                  <span className="font-medium">{dish?.name || "\u2014"}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-black/10 text-sm">
                  <span className="text-grey">Plan</span>
                  <span className="font-medium">{planLabel}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-black/10 text-sm">
                  <span className="text-grey">Delivery</span>
                  <span className="font-medium">
                    {deliveryDate ? formatDate(deliveryDate) : "\u2014"}
                  </span>
                </div>
                <div className="flex justify-between py-2 border-b border-black/10 text-sm">
                  <span className="text-grey">Slot</span>
                  <span className="font-medium">{DELIVERY_SLOT}</span>
                </div>
              </div>

              <div className="border-t-2 border-black mt-4 pt-4">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-sm uppercase tracking-wider">
                    TOTAL
                  </span>
                  <span className="font-heading font-black text-3xl text-primary">
                    &#8377;{price}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={
                  isLoading ||
                  !name ||
                  !mobile ||
                  !pincode ||
                  pincode.length !== 6 ||
                  !selectedDish
                }
                className="btn-primary w-full mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading
                  ? "PROCESSING..."
                  : hasRazorpay
                    ? `PAY NOW — \u20B9${price}`
                    : `ORDER ON WHATSAPP — \u20B9${price}`}
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
