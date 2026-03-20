"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Star, ArrowRight, Pause, CalendarDays } from "lucide-react";

const orderHistory = [
  { date: "Mar 18", dish: "Paneer Butter Masala", price: 149, status: "Delivered", rating: 5 },
  { date: "Mar 17", dish: "Dal Tadka", price: 149, status: "Delivered", rating: 4 },
  { date: "Mar 13", dish: "Chole Bhature", price: 149, status: "Delivered", rating: 5 },
  { date: "Mar 11", dish: "Aloo Matar", price: 149, status: "Delivered", rating: 4 },
  { date: "Mar 10", dish: "Palak Paneer", price: 149, status: "Delivered", rating: 5 },
];

const favouriteDishes = [
  { name: "Paneer Butter Masala", count: 3 },
  { name: "Dal Tadka", count: 2 },
  { name: "Palak Paneer", count: 2 },
];

export default function DashboardPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [ratings, setRatings] = useState<number[]>(orderHistory.map((o) => o.rating));

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length >= 10) {
      setOtpSent(true);
    }
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length === 4) {
      setIsLoggedIn(true);
    }
  };

  // Login screen
  if (!isLoggedIn) {
    return (
      <section className="min-h-[70vh] flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-standard shadow-card p-8 w-full max-w-sm"
        >
          <h1 className="font-heading text-2xl font-bold text-secondary text-center">
            Welcome back
          </h1>
          <p className="text-grey text-sm text-center mt-2">
            Log in to your dashboard
          </p>

          {!otpSent ? (
            <form onSubmit={handleSendOtp} className="mt-6">
              <label className="block text-sm font-semibold text-secondary mb-2">
                Mobile number
              </label>
              <div className="flex items-center border-2 border-grey/20 rounded-standard overflow-hidden focus-within:border-primary transition">
                <span className="px-3 py-3 bg-grey/5 text-grey text-sm font-medium border-r border-grey/20">
                  +91
                </span>
                <input
                  type="tel"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                  placeholder="9876543210"
                  className="flex-1 px-3 py-3 outline-none bg-transparent text-secondary"
                />
              </div>
              <button
                type="submit"
                className="bg-primary text-white w-full py-3 rounded-standard font-bold mt-4 hover:opacity-90 transition"
              >
                Send OTP
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerify} className="mt-6">
              <p className="text-sm text-grey mb-4">
                OTP sent to +91 {phone}
              </p>
              <label className="block text-sm font-semibold text-secondary mb-2">
                Enter OTP
              </label>
              <input
                type="text"
                maxLength={4}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="1234"
                className="w-full border-2 border-grey/20 rounded-standard px-4 py-3 outline-none focus:border-primary transition text-center text-2xl tracking-[0.5em] text-secondary"
              />
              <button
                type="submit"
                className="bg-primary text-white w-full py-3 rounded-standard font-bold mt-4 hover:opacity-90 transition"
              >
                Verify
              </button>
              <button
                type="button"
                onClick={() => setOtpSent(false)}
                className="text-grey text-sm w-full text-center mt-3 hover:text-primary transition"
              >
                Change number
              </button>
            </form>
          )}
        </motion.div>
      </section>
    );
  }

  // Dashboard
  return (
    <section className="max-w-5xl mx-auto px-4 py-12">
      {/* Greeting */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="font-heading text-3xl font-bold text-secondary">
          Good evening, Priya {"👋"}
        </h1>
        <p className="text-grey mt-1">Your kitchen is waking up.</p>
      </motion.div>

      {/* Grid */}
      <div className="grid md:grid-cols-2 gap-6 mt-8">
        {/* Card A — Cooking Streak */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-standard shadow-card p-6 col-span-1"
        >
          <div className="text-5xl animate-flicker">{"🔥"}</div>
          <h2 className="font-heading text-xl font-bold text-secondary mt-3">
            You&apos;ve cooked 7 times this month
          </h2>
          <div className="h-3 rounded-full bg-grey/10 mt-4">
            <div
              className="h-3 rounded-full bg-primary transition-all duration-500"
              style={{ width: "70%" }}
            />
          </div>
          <p className="text-sm text-grey mt-2">
            3 more to Home Chef status
          </p>
          <p className="text-sm text-primary mt-1">
            Keep your streak going &mdash; this week&apos;s kits are ready
          </p>
        </motion.div>

        {/* Card B — Ladle Points */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-white rounded-standard shadow-card p-6 col-span-1"
        >
          <h2 className="font-heading text-2xl font-bold text-primary">
            7 Ladle Points
          </h2>
          <p className="text-sm text-grey mt-2">Earned this month: 4</p>
          <p className="text-sm text-grey">
            10 points = &#8377;50 off your next kit
          </p>
          <div className="mt-4">
            <p className="text-sm text-secondary font-semibold">
              3 more kits until your next reward
            </p>
            <div className="h-3 rounded-full bg-grey/10 mt-2">
              <div
                className="h-3 rounded-full bg-primary transition-all duration-500"
                style={{ width: "70%" }}
              />
            </div>
          </div>
        </motion.div>

        {/* Card C — Active Order */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-standard shadow-card p-6 col-span-full"
        >
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
            <div>
              <h3 className="font-heading text-lg font-bold text-secondary">
                Palak Paneer
              </h3>
              <p className="text-sm text-grey mt-1">Thursday, March 20</p>
              <span className="inline-block bg-primary/10 text-primary rounded-pill px-3 py-1 text-sm font-semibold mt-2">
                Out for delivery
              </span>
            </div>
            <Link
              href="/track"
              className="text-primary font-semibold flex items-center gap-1 hover:underline"
            >
              Track order <ArrowRight size={16} />
            </Link>
          </div>
        </motion.div>

        {/* Card D — Order History */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="bg-white rounded-standard shadow-card p-6 col-span-full"
        >
          <h3 className="font-heading text-xl font-bold text-secondary mb-4">
            Order History
          </h3>

          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-grey/10">
                  <th className="pb-3 text-sm font-semibold text-grey">Date</th>
                  <th className="pb-3 text-sm font-semibold text-grey">Dish</th>
                  <th className="pb-3 text-sm font-semibold text-grey">Price</th>
                  <th className="pb-3 text-sm font-semibold text-grey">Status</th>
                  <th className="pb-3 text-sm font-semibold text-grey">Rating</th>
                </tr>
              </thead>
              <tbody>
                {orderHistory.map((order, i) => (
                  <tr key={i} className="border-b border-grey/5">
                    <td className="py-3 text-sm text-secondary">{order.date}</td>
                    <td className="py-3 text-sm text-secondary font-medium">{order.dish}</td>
                    <td className="py-3 text-sm text-secondary">&#8377;{order.price}</td>
                    <td className="py-3">
                      <span className="text-xs bg-success/10 text-success rounded-pill px-2 py-0.5 font-semibold">
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3">
                      <div className="flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, si) => (
                          <button
                            key={si}
                            onClick={() => {
                              const updated = [...ratings];
                              updated[i] = si + 1;
                              setRatings(updated);
                            }}
                          >
                            <Star
                              size={14}
                              className={
                                si < ratings[i]
                                  ? "text-primary fill-current"
                                  : "text-grey/30"
                              }
                            />
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-4">
            {orderHistory.map((order, i) => (
              <div
                key={i}
                className="bg-background rounded-standard p-4"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium text-secondary">{order.dish}</p>
                    <p className="text-xs text-grey mt-1">{order.date}</p>
                  </div>
                  <span className="text-xs bg-success/10 text-success rounded-pill px-2 py-0.5 font-semibold">
                    {order.status}
                  </span>
                </div>
                <div className="flex justify-between items-center mt-3">
                  <span className="text-sm text-secondary font-semibold">
                    &#8377;{order.price}
                  </span>
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, si) => (
                      <button
                        key={si}
                        onClick={() => {
                          const updated = [...ratings];
                          updated[i] = si + 1;
                          setRatings(updated);
                        }}
                      >
                        <Star
                          size={14}
                          className={
                            si < ratings[i]
                              ? "text-primary fill-current"
                              : "text-grey/30"
                          }
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Card E — Subscription Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-standard shadow-card p-6 col-span-full"
        >
          <div className="flex items-center gap-3 mb-4">
            <h3 className="font-heading text-xl font-bold text-secondary">
              Subscription
            </h3>
            <span className="bg-success/10 text-success rounded-pill px-3 py-1 text-sm font-semibold">
              Active
            </span>
          </div>
          <p className="text-sm text-secondary">
            Next kit: <span className="font-semibold">Palak Paneer</span> &mdash; Thursday
          </p>
          <p className="text-sm text-grey mt-1">
            Delivery days: Mon, Wed, Thu
          </p>
          <div className="flex flex-col sm:flex-row gap-3 mt-4">
            <a
              href="https://wa.me/919876543210?text=Hi%2C%20I%27d%20like%20to%20pause%20my%20subscription"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 border-2 border-primary text-primary py-2.5 px-5 rounded-standard font-semibold hover:bg-primary hover:text-white transition"
            >
              <Pause size={16} /> Pause subscription
            </a>
            <a
              href="https://wa.me/919876543210?text=Hi%2C%20I%27d%20like%20to%20change%20my%20delivery%20days"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 border-2 border-primary text-primary py-2.5 px-5 rounded-standard font-semibold hover:bg-primary hover:text-white transition"
            >
              <CalendarDays size={16} /> Change days
            </a>
          </div>
        </motion.div>

        {/* Card F — My Dishes */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="bg-white rounded-standard shadow-card p-6 col-span-full"
        >
          <h3 className="font-heading text-xl font-bold text-secondary mb-4">
            Your favourites
          </h3>
          <div className="space-y-3">
            {favouriteDishes.map((dish) => (
              <div
                key={dish.name}
                className="flex justify-between items-center py-2 border-b border-grey/10 last:border-0"
              >
                <span className="text-secondary font-medium">{dish.name}</span>
                <span className="text-sm text-grey">
                  cooked {dish.count} times
                </span>
              </div>
            ))}
          </div>
          <Link
            href="/menu"
            className="text-primary font-semibold text-sm mt-4 inline-flex items-center gap-1 hover:underline"
          >
            You haven&apos;t tried Chole Bhature yet <ArrowRight size={14} />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
