"use client";

import { supabase } from "@/lib/supabase";
import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { dishes as fallbackDishes, DishLocal } from "@/data/dishes";
import { getTier } from "@/lib/tiers";
import { CreditCard, Banknote, Check, Clock, ChefHat, Loader2 } from "lucide-react";

const DELIVERY_SLOT = "5:00 PM – 7:00 PM";
const BASE_PRICE = 120;
const PREMIUM_UPGRADE_PRICE = 60;
const DAL_CHAWAL_PRICE = 60;
const EXTRA_ROTI_PRICE = 30;

function getTomorrow(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const day = d.getDay();
  if (day === 0) d.setDate(d.getDate() + 1);
  if (day === 6) d.setDate(d.getDate() + 2);
  return d.toISOString().split("T")[0];
}

function isWeekday(dateStr: string): boolean {
  const d = new Date(dateStr + "T00:00:00");
  const day = d.getDay();
  return day >= 1 && day <= 5;
}

function formatDate(dateStr: string): string {
  if (!dateStr) return "";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

type PaymentTab = "upi" | "card" | "netbanking";

export default function OrderPage() {
  const [dishes, setDishes] = useState<DishLocal[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [address, setAddress] = useState("");
  const [pincode, setPincode] = useState("");
  const [pincodeError, setPincodeError] = useState("");
  const [selectedDishId, setSelectedDishId] = useState("");
  const [premiumUpgrade, setPremiumUpgrade] = useState(false);
  const [dalChawal, setDalChawal] = useState(false);
  const [extraRoti, setExtraRoti] = useState(false);
  const [referralCode, setReferralCode] = useState("");
  const [orderType, setOrderType] = useState<"subscriber" | "onetime">("subscriber");
  const [deliveryDate, setDeliveryDate] = useState(getTomorrow());
  const [instructions, setInstructions] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"online" | "cod">("online");
  const [isLoading, setIsLoading] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentTab, setPaymentTab] = useState<PaymentTab>("upi");
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  // Demo: 0 points for new user
  const userPoints = 0;
  const tier = getTier(userPoints);
  const tierDiscount = tier.discount;

  useEffect(() => {
    async function fetchDishes() {
      try {
        const { data, error } = await supabase
          .from("dishes")
          .select("*")
          .eq("is_available", true);

        if (!error && data && data.length > 0) {
          const mapped: DishLocal[] = data.map((d) => ({
            id: d.id,
            name: d.name,
            slug: d.slug || d.id,
            day: d.day || "",
            description: d.description || "",
            cookTime: d.cook_time || 25,
            calories: d.calories || 0,
            protein: d.protein || 0,
            carbs: d.carbs || 0,
            fat: d.fat || 0,
            fibre: d.fibre || 0,
            basePrice: d.base_price || BASE_PRICE,
            premiumPrice: d.premium_price || 180,
            isPremium: d.is_premium || false,
            cuisine: d.cuisine || "",
            difficulty: d.difficulty || "Easy",
            serves: d.serves || 1,
            pouches: d.pouches || [],
            ingredients: d.ingredients || [],
            allergens: d.allergens || [],
          }));
          setDishes(mapped);
        } else {
          setDishes(fallbackDishes);
        }
      } catch {
        setDishes(fallbackDishes);
      }
    }
    fetchDishes();
  }, []);

  const selectedDish = dishes.find((d) => d.id === selectedDishId);

  const { subtotal, total } = useMemo(() => {
    let sub = BASE_PRICE;
    if (premiumUpgrade) sub += PREMIUM_UPGRADE_PRICE;
    if (dalChawal) sub += DAL_CHAWAL_PRICE;
    if (extraRoti) sub += EXTRA_ROTI_PRICE;
    const tot = Math.max(0, sub - tierDiscount);
    return { subtotal: sub, total: tot };
  }, [premiumUpgrade, dalChawal, extraRoti, tierDiscount]);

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

  function validate(): boolean {
    if (!name.trim()) { alert("Please enter your name."); return false; }
    if (!mobile || mobile.length !== 10) { alert("Please enter a valid 10-digit mobile number."); return false; }
    if (!address.trim()) { alert("Please enter your delivery address."); return false; }
    if (!pincode || pincode.length !== 6) { alert("Please enter a valid 6-digit pincode."); return false; }
    if (!selectedDishId) { alert("Please select a dish."); return false; }
    if (!isWeekday(deliveryDate)) { alert("Please select a weekday (Mon-Fri) for delivery."); return false; }
    return true;
  }

  async function saveOrder(paymentId?: string, paymentStatus?: string) {
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email: email.trim() || null,
          phone: mobile,
          address,
          pincode,
          dish_id: selectedDishId,
          order_type: orderType,
          base_price: BASE_PRICE,
          premium_upgrade: premiumUpgrade,
          dal_chawal_addon: dalChawal,
          extra_roti: extraRoti,
          discount_applied: tierDiscount,
          total_price: total,
          delivery_date: deliveryDate,
          delivery_slot: DELIVERY_SLOT,
          special_instructions: instructions.trim() || null,
          payment_method: paymentMethod,
          payment_id: paymentId || null,
          payment_status: paymentStatus || "pending",
          referral_code_used: referralCode.trim() || null,
        }),
      });
      return await res.json();
    } catch (err) {
      console.error("Failed to save order:", err);
      return null;
    }
  }

  function handleSubmit() {
    if (!validate()) return;

    if (paymentMethod === "online") {
      setShowPaymentModal(true);
    } else {
      handleCodOrder();
    }
  }

  async function handleCodOrder() {
    setIsLoading(true);
    await saveOrder(undefined, "pending");
    setIsLoading(false);
    setShowConfirmation(true);
  }

  async function handleDemoPayment() {
    setPaymentProcessing(true);
    // Simulate 2-second payment processing
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setPaymentProcessing(false);
    setPaymentSuccess(true);

    const paymentId = "DEMO_" + Date.now();
    await saveOrder(paymentId, "paid");

    // Brief pause to show success state
    setTimeout(() => {
      setShowPaymentModal(false);
      setPaymentSuccess(false);
      setShowConfirmation(true);
    }, 1500);
  }

  // --- CONFIRMATION SCREEN ---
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

              <div className="badge-brutal bg-primary text-white mt-4">
                You earned 1 Ladle Point!
              </div>

              <p className="text-lg font-medium mt-4">
                {selectedDish?.name || "Your dish"} &mdash; {formatDate(deliveryDate)}
              </p>

              <p className="text-sm mt-2">
                Payment: {paymentMethod === "online" ? "Paid Online" : "Cash on Delivery"}
              </p>

              <p className="text-grey mt-4">
                Your kit arrives by 7pm.
              </p>

              <Link href="/track" className="btn-outline mt-6 inline-block">
                TRACK ORDER
              </Link>

              <Link
                href="/menu"
                className="text-primary font-bold text-sm mt-4 block hover:underline"
              >
                ORDER ANOTHER &rarr;
              </Link>
            </motion.div>
          </AnimatePresence>
        </section>
      </>
    );
  }

  // --- MAIN ORDER PAGE ---
  return (
    <>
      {/* Hero */}
      <section className="bg-primary py-12 border-b-2 border-black text-center">
        <h1 className="font-heading font-black text-5xl max-lg:text-3xl text-white">
          PLACE YOUR ORDER
        </h1>
        <p className="text-white/80 mt-2">
          Order before 11am. Dinner by 6pm.
        </p>
      </section>

      {/* Two-column layout */}
      <section className="max-w-5xl mx-auto px-6 py-12">
        <div className="flex flex-col md:flex-row gap-8">

          {/* LEFT — Form */}
          <div className="md:w-3/5">
            <div className="space-y-6">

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

              {/* Email */}
              <div>
                <label className="font-bold text-sm uppercase tracking-wider mb-2 block">
                  Email{" "}
                  <span className="text-grey font-normal normal-case tracking-normal">
                    (For order confirmation)
                  </span>
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@email.com"
                  className="input-brutal"
                />
              </div>

              {/* Mobile */}
              <div>
                <label className="font-bold text-sm uppercase tracking-wider mb-2 block">
                  Mobile
                </label>
                <div className="flex">
                  <span className="inline-flex items-center px-4 py-3 border-2 border-r-0 border-black bg-gray-100 text-sm font-bold">
                    +91
                  </span>
                  <input
                    type="text"
                    required
                    value={mobile}
                    onChange={(e) =>
                      setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))
                    }
                    placeholder="XXXXX XXXXX"
                    className="input-brutal"
                  />
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="font-bold text-sm uppercase tracking-wider mb-2 block">
                  Delivery Address
                </label>
                <textarea
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  rows={2}
                  placeholder="Flat no, building, street, landmark"
                  className="input-brutal resize-none"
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

              {/* DISH SELECTION */}
              <div>
                <label className="font-bold text-sm uppercase tracking-wider mb-2 block">
                  Select Dish
                </label>
                <div className="grid grid-cols-1 gap-3">
                  {dishes.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setSelectedDishId(d.id)}
                      className={`w-full text-left p-4 border-2 border-black transition-all duration-150 ${
                        selectedDishId === d.id
                          ? "border-primary bg-primary/5"
                          : "bg-white hover:bg-gray-50"
                      }`}
                      style={selectedDishId === d.id ? { boxShadow: "4px 4px 0px 0px #0A0A0A" } : {}}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <ChefHat className="w-5 h-5 text-primary flex-shrink-0" />
                          <div>
                            <span className="font-bold text-base">{d.name}</span>
                            <span className="badge-brutal ml-3 text-[10px] py-0.5 px-2">
                              {d.day}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="flex items-center gap-1 text-xs text-grey">
                            <Clock className="w-3 h-3" /> {d.cookTime}min
                          </span>
                          <span className="font-heading font-black text-primary">
                            &#8377;{BASE_PRICE}
                          </span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* CUSTOMISE YOUR KIT */}
              {selectedDishId && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <label className="font-bold text-sm uppercase tracking-wider mb-2 block">
                    Customise
                  </label>
                  <div className="space-y-3">
                    {/* Premium Upgrade */}
                    <div className="card-brutal p-4">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-bold">Premium Upgrade (+&#8377;{PREMIUM_UPGRADE_PRICE})</p>
                          <p className="text-xs text-grey mt-0.5">Extra paneer/protein, premium spice blend</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setPremiumUpgrade(!premiumUpgrade)}
                          className={`w-12 h-6 border-2 border-black relative transition-colors duration-150 flex-shrink-0 ${
                            premiumUpgrade ? "bg-primary" : "bg-gray-200"
                          }`}
                        >
                          <div
                            className={`w-4 h-4 bg-white border-2 border-black absolute top-0.5 transition-all duration-150 ${
                              premiumUpgrade ? "left-[22px]" : "left-0.5"
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    {/* Dal Chawal Add-on */}
                    <div className="card-brutal p-4">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-bold">Dal Chawal Add-on (+&#8377;{DAL_CHAWAL_PRICE})</p>
                          <p className="text-xs text-grey mt-0.5">Dal + jeera rice side</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setDalChawal(!dalChawal)}
                          className={`w-12 h-6 border-2 border-black relative transition-colors duration-150 flex-shrink-0 ${
                            dalChawal ? "bg-primary" : "bg-gray-200"
                          }`}
                        >
                          <div
                            className={`w-4 h-4 bg-white border-2 border-black absolute top-0.5 transition-all duration-150 ${
                              dalChawal ? "left-[22px]" : "left-0.5"
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    {/* Extra Roti Pack */}
                    <div className="card-brutal p-4">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-bold">Extra Roti Pack (+&#8377;{EXTRA_ROTI_PRICE})</p>
                          <p className="text-xs text-grey mt-0.5">4 extra whole wheat rotis</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setExtraRoti(!extraRoti)}
                          className={`w-12 h-6 border-2 border-black relative transition-colors duration-150 flex-shrink-0 ${
                            extraRoti ? "bg-primary" : "bg-gray-200"
                          }`}
                        >
                          <div
                            className={`w-4 h-4 bg-white border-2 border-black absolute top-0.5 transition-all duration-150 ${
                              extraRoti ? "left-[22px]" : "left-0.5"
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* REFERRAL CODE */}
              <div>
                <label className="font-bold text-sm uppercase tracking-wider mb-2 block">
                  Referral Code{" "}
                  <span className="text-grey font-normal normal-case tracking-normal">
                    (Have a referral code?)
                  </span>
                </label>
                <input
                  type="text"
                  value={referralCode}
                  onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                  placeholder="PREP-XXXXX"
                  className="input-brutal"
                />
              </div>

              {/* ORDER TYPE */}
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
                    SUBSCRIBER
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
                    ONE-TIME
                  </button>
                </div>
              </div>

              {/* DELIVERY DATE */}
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
                <p className="text-xs text-grey mt-1">Mon&ndash;Fri only</p>
              </div>

              {/* DELIVERY SLOT */}
              <div>
                <label className="font-bold text-sm uppercase tracking-wider mb-2 block">
                  Delivery Slot
                </label>
                <input
                  type="text"
                  readOnly
                  value={DELIVERY_SLOT}
                  className="input-brutal bg-bg cursor-not-allowed"
                />
              </div>

              {/* SPECIAL INSTRUCTIONS */}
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

              {/* PAYMENT METHOD */}
              <div>
                <label className="font-bold text-sm uppercase tracking-wider mb-2 block">
                  Payment Method
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("online")}
                    className={`card-brutal p-4 cursor-pointer text-left transition-all duration-150 ${
                      paymentMethod === "online"
                        ? "border-primary bg-primary/5"
                        : ""
                    }`}
                  >
                    <CreditCard className="w-6 h-6 text-primary mb-2" />
                    <p className="font-bold text-sm">PAY ONLINE</p>
                    <p className="text-xs text-grey mt-1">
                      Credit/Debit Card, UPI, Net Banking
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("cod")}
                    className={`card-brutal p-4 cursor-pointer text-left transition-all duration-150 ${
                      paymentMethod === "cod"
                        ? "border-primary bg-primary/5"
                        : ""
                    }`}
                  >
                    <Banknote className="w-6 h-6 text-primary mb-2" />
                    <p className="font-bold text-sm">CASH ON DELIVERY</p>
                    <p className="text-xs text-grey mt-1">
                      Pay when your kit arrives
                    </p>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT — Order Summary */}
          <div className="md:w-2/5">
            <div className="card-brutal p-6 sticky top-24">
              <p className="font-bold text-xs uppercase tracking-[0.2em] text-grey mb-4">
                ORDER SUMMARY
              </p>

              <div className="space-y-0">
                <div className="flex justify-between text-sm py-1.5">
                  <span className="text-grey">Base Kit</span>
                  <span className="font-medium">&#8377;{BASE_PRICE}</span>
                </div>
                {premiumUpgrade && (
                  <div className="flex justify-between text-sm py-1.5">
                    <span className="text-grey">Premium Upgrade</span>
                    <span className="font-medium">+&#8377;{PREMIUM_UPGRADE_PRICE}</span>
                  </div>
                )}
                {dalChawal && (
                  <div className="flex justify-between text-sm py-1.5">
                    <span className="text-grey">Dal Chawal</span>
                    <span className="font-medium">+&#8377;{DAL_CHAWAL_PRICE}</span>
                  </div>
                )}
                {extraRoti && (
                  <div className="flex justify-between text-sm py-1.5">
                    <span className="text-grey">Extra Roti</span>
                    <span className="font-medium">+&#8377;{EXTRA_ROTI_PRICE}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm py-1.5 border-t border-black/10 mt-1 pt-1.5">
                  <span className="text-grey">Subtotal</span>
                  <span className="font-medium">&#8377;{subtotal}</span>
                </div>
                <div className="flex justify-between text-sm py-1.5">
                  <span className="text-grey">Tier Discount</span>
                  <span className="font-medium text-success">
                    {tierDiscount > 0 ? `-₹${tierDiscount}` : "-₹0"}
                  </span>
                </div>
              </div>

              <div className="border-t-2 border-black mt-3 pt-3">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-sm uppercase tracking-wider">
                    TOTAL
                  </span>
                  <span className="font-heading font-black text-3xl text-primary">
                    &#8377;{total}
                  </span>
                </div>
              </div>

              <p className="text-xs text-grey mt-2 flex items-center gap-1">
                {paymentMethod === "online" ? (
                  <>
                    <CreditCard className="w-3 h-3" /> Pay Online
                  </>
                ) : (
                  <>
                    <Banknote className="w-3 h-3" /> Cash on Delivery
                  </>
                )}
              </p>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={
                  isLoading ||
                  !name ||
                  !mobile ||
                  !address ||
                  !pincode ||
                  pincode.length !== 6 ||
                  !selectedDishId
                }
                className="btn-primary w-full mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading
                  ? "PROCESSING..."
                  : paymentMethod === "online"
                    ? `PAY ₹${total}`
                    : `CONFIRM ORDER — ₹${total} (COD)`}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* --- SIMULATED PAYMENT MODAL --- */}
      <AnimatePresence>
        {showPaymentModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
            onClick={() => {
              if (!paymentProcessing && !paymentSuccess) {
                setShowPaymentModal(false);
              }
            }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="card-brutal max-w-md w-full p-0 bg-white"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Payment Success State */}
              {paymentSuccess ? (
                <div className="p-10 text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    className="w-16 h-16 bg-success text-white font-black text-3xl flex items-center justify-center border-2 border-black mx-auto shadow-brutal"
                  >
                    <Check className="w-8 h-8" />
                  </motion.div>
                  <p className="font-heading font-black text-2xl mt-4">Payment Successful!</p>
                  <p className="text-grey text-sm mt-2">Redirecting to confirmation...</p>
                </div>
              ) : (
                <>
                  {/* Header */}
                  <div className="bg-secondary p-4 flex justify-between items-center border-b-2 border-black">
                    <span className="text-white font-heading font-bold text-lg">Prep-Eazy</span>
                    <span className="text-white font-heading font-bold text-lg">&#8377;{total}</span>
                  </div>

                  {/* Body */}
                  <div className="p-6">
                    {/* Tabs */}
                    <div className="flex gap-2 mb-6">
                      {(["upi", "card", "netbanking"] as PaymentTab[]).map((tab) => (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => setPaymentTab(tab)}
                          className={`badge-brutal cursor-pointer transition-all duration-150 ${
                            paymentTab === tab
                              ? "bg-primary text-white"
                              : "bg-white text-black"
                          }`}
                        >
                          {tab === "upi" ? "UPI" : tab === "card" ? "CARD" : "NET BANKING"}
                        </button>
                      ))}
                    </div>

                    {/* UPI Tab */}
                    {paymentTab === "upi" && (
                      <div className="space-y-4">
                        <div>
                          <label className="font-bold text-xs uppercase tracking-wider mb-1 block">
                            UPI ID
                          </label>
                          <input
                            type="text"
                            defaultValue="demo@upi"
                            className="input-brutal"
                            readOnly
                          />
                        </div>
                        <button
                          type="button"
                          onClick={handleDemoPayment}
                          disabled={paymentProcessing}
                          className="btn-primary w-full disabled:opacity-50"
                        >
                          {paymentProcessing ? (
                            <span className="flex items-center justify-center gap-2">
                              <Loader2 className="w-4 h-4 animate-spin" /> Processing...
                            </span>
                          ) : (
                            `PAY ₹${total}`
                          )}
                        </button>
                      </div>
                    )}

                    {/* Card Tab */}
                    {paymentTab === "card" && (
                      <div className="space-y-4">
                        <div>
                          <label className="font-bold text-xs uppercase tracking-wider mb-1 block">
                            Card Number
                          </label>
                          <input
                            type="text"
                            defaultValue="4111 1111 1111 1111"
                            className="input-brutal"
                            readOnly
                          />
                        </div>
                        <div className="flex gap-4">
                          <div className="flex-1">
                            <label className="font-bold text-xs uppercase tracking-wider mb-1 block">
                              Expiry
                            </label>
                            <input
                              type="text"
                              defaultValue="12/28"
                              className="input-brutal"
                              readOnly
                            />
                          </div>
                          <div className="flex-1">
                            <label className="font-bold text-xs uppercase tracking-wider mb-1 block">
                              CVV
                            </label>
                            <input
                              type="text"
                              defaultValue="123"
                              className="input-brutal"
                              readOnly
                            />
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={handleDemoPayment}
                          disabled={paymentProcessing}
                          className="btn-primary w-full disabled:opacity-50"
                        >
                          {paymentProcessing ? (
                            <span className="flex items-center justify-center gap-2">
                              <Loader2 className="w-4 h-4 animate-spin" /> Processing...
                            </span>
                          ) : (
                            `PAY ₹${total}`
                          )}
                        </button>
                      </div>
                    )}

                    {/* Net Banking Tab */}
                    {paymentTab === "netbanking" && (
                      <div className="space-y-4">
                        <div>
                          <label className="font-bold text-xs uppercase tracking-wider mb-1 block">
                            Select Bank
                          </label>
                          <select className="input-brutal appearance-none" defaultValue="sbi">
                            <option value="sbi">State Bank of India</option>
                            <option value="hdfc">HDFC Bank</option>
                            <option value="icici">ICICI Bank</option>
                            <option value="axis">Axis Bank</option>
                            <option value="kotak">Kotak Mahindra Bank</option>
                          </select>
                        </div>
                        <button
                          type="button"
                          onClick={handleDemoPayment}
                          disabled={paymentProcessing}
                          className="btn-primary w-full disabled:opacity-50"
                        >
                          {paymentProcessing ? (
                            <span className="flex items-center justify-center gap-2">
                              <Loader2 className="w-4 h-4 animate-spin" /> Processing...
                            </span>
                          ) : (
                            `PAY ₹${total}`
                          )}
                        </button>
                      </div>
                    )}

                    {/* Demo notice */}
                    <p className="text-[10px] text-grey text-center mt-4 uppercase tracking-wider">
                      Demo Mode &mdash; No real charges
                    </p>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
