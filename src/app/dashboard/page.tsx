"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Star, Pause, CalendarDays } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { Customer, Order } from "@/lib/types";
import type { User } from "@supabase/supabase-js";

const STATUS_BADGE: Record<string, string> = {
  received: "bg-bg",
  prepping: "bg-primary/10",
  packed: "bg-primary/20",
  out_for_delivery: "bg-primary/30",
  delivered: "bg-success/10 text-success",
};

function formatStatus(s: string) {
  return s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [orders, setOrders] = useState<(Order & { dish?: { name: string } })[]>([]);
  const [authError, setAuthError] = useState("");

  // Check session on mount
  useEffect(() => {
    const checkSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.user?.phone) {
        setUser(session.user);
        await fetchCustomerData(session.user.phone);
      }
      setLoading(false);
    };
    checkSession();
  }, []);

  const fetchCustomerData = async (userPhone: string) => {
    // Strip the country code prefix if present
    const cleanPhone = userPhone.replace(/^\+91/, "");

    // Fetch customer
    const { data: customerData } = await supabase
      .from("customers")
      .select("*")
      .eq("phone", cleanPhone)
      .single();

    if (customerData) {
      setCustomer(customerData);
    }

    // Fetch orders
    try {
      const res = await fetch(`/api/orders?phone=${cleanPhone}`);
      const ordersData = await res.json();
      if (Array.isArray(ordersData)) {
        setOrders(ordersData);
      }
    } catch {
      // silently fail
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length < 10) return;
    setAuthError("");

    const { error } = await supabase.auth.signInWithOtp({
      phone: "+91" + phone,
    });

    if (error) {
      setAuthError(error.message);
      return;
    }
    setOtpSent(true);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length < 6) return;
    setAuthError("");

    const { data, error } = await supabase.auth.verifyOtp({
      phone: "+91" + phone,
      token: otp,
      type: "sms",
    });

    if (error) {
      setAuthError(error.message);
      return;
    }

    if (data.user) {
      setUser(data.user);
      await fetchCustomerData(data.user.phone || phone);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setCustomer(null);
    setOrders([]);
    setOtpSent(false);
    setOtp("");
    setPhone("");
  };

  const handleRating = async (orderId: string, rating: number) => {
    await supabase.from("orders").update({ rating }).eq("id", orderId);
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, rating } : o))
    );
  };

  // Determine time of day greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "GOOD MORNING";
    if (hour < 17) return "GOOD AFTERNOON";
    return "GOOD EVENING";
  };

  if (loading) {
    return (
      <section className="min-h-[70vh] flex items-center justify-center">
        <div className="font-heading font-black text-2xl animate-pulse">LOADING...</div>
      </section>
    );
  }

  // Login screen
  if (!user) {
    return (
      <section className="max-w-sm mx-auto py-20 px-6">
        <h1 className="font-heading font-black text-5xl text-center mb-8">LOGIN</h1>

        <div className="card-brutal p-8">
          {!otpSent ? (
            <form onSubmit={handleSendOtp}>
              <label className="block font-bold text-xs uppercase tracking-wider mb-2">
                MOBILE NUMBER
              </label>
              <div className="flex items-center border-2 border-black">
                <span className="px-4 py-3 bg-bg text-grey font-bold border-r-2 border-black select-none">
                  +91
                </span>
                <input
                  type="tel"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                  placeholder="9876543210"
                  className="input-brutal border-0 flex-1"
                />
              </div>
              {authError && (
                <p className="text-red-500 text-sm mt-2 font-bold">{authError}</p>
              )}
              <button type="submit" className="btn-primary w-full mt-4">
                SEND OTP
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp}>
              <p className="text-sm text-grey mb-4">
                OTP sent to +91 {phone}
              </p>
              <label className="block font-bold text-xs uppercase tracking-wider mb-2">
                ENTER OTP
              </label>
              <input
                type="text"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="123456"
                className="input-brutal text-center text-2xl tracking-[0.5em]"
              />
              {authError && (
                <p className="text-red-500 text-sm mt-2 font-bold">{authError}</p>
              )}
              <button type="submit" className="btn-primary w-full mt-4">
                VERIFY
              </button>
              <button
                type="button"
                onClick={() => {
                  setOtpSent(false);
                  setOtp("");
                  setAuthError("");
                }}
                className="text-grey text-sm w-full text-center mt-3 underline"
              >
                Change number
              </button>
            </form>
          )}
          <p className="text-grey text-xs mt-4 text-center">
            We&apos;ll send a 6-digit code to your WhatsApp
          </p>
        </div>
      </section>
    );
  }

  // Dashboard
  const streakCount = customer?.streak_count || orders.length;
  const ladlePoints = customer?.ladle_points || 0;
  const latestOrder = orders.length > 0 ? orders[0] : null;
  const hasActiveOrder = latestOrder && latestOrder.status !== "delivered";

  return (
    <>
      {/* Header */}
      <div className="max-w-5xl mx-auto px-6 pt-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="font-heading font-black text-4xl max-lg:text-2xl">
              {getGreeting()}, {customer?.name?.toUpperCase() || "CHEF"}
            </h1>
            <p className="text-grey mt-1">Your kitchen is waking up.</p>
          </div>
          <button
            onClick={handleLogout}
            className="text-sm text-grey underline hover:text-primary transition flex-shrink-0"
          >
            LOG OUT
          </button>
        </div>
      </div>

      {/* Grid */}
      <div className="max-w-5xl mx-auto px-6 py-8 grid md:grid-cols-2 gap-6">
        {/* Card A - Streak */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card-brutal p-6"
        >
          <div className="animate-flicker inline-block">
            <span className="text-5xl">{"🔥"}</span>
          </div>
          <h2 className="font-heading font-bold text-xl mt-2">
            You&apos;ve cooked {streakCount} times
          </h2>
          <div className="w-full h-4 bg-bg border-2 border-black mt-3">
            <div
              className="bg-primary h-full transition-all duration-500"
              style={{ width: `${Math.min((streakCount / 10) * 100, 100)}%` }}
            />
          </div>
          <p className="text-xs text-grey mt-2">
            {Math.max(10 - streakCount, 0)} more to Home Chef
          </p>
        </motion.div>

        {/* Card B - Ladle Points */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="card-brutal p-6"
        >
          <h2 className="font-heading font-black text-3xl text-primary">
            {ladlePoints} POINTS
          </h2>
          <p className="text-sm text-grey mt-1">10 points = ₹50 off</p>
          <div className="w-full h-4 bg-bg border-2 border-black mt-3">
            <div
              className="bg-primary h-full transition-all duration-500"
              style={{ width: `${Math.min((ladlePoints / 10) * 100, 100)}%` }}
            />
          </div>
          <p className="text-xs text-grey mt-2">
            {Math.max(10 - ladlePoints, 0)} more points to ₹50 off
          </p>
        </motion.div>

        {/* Card C - Active Order */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card-brutal p-6 md:col-span-2"
        >
          {hasActiveOrder ? (
            <div className="flex justify-between items-center flex-wrap gap-4">
              <div>
                <h3 className="font-heading font-bold text-lg">
                  {latestOrder.dish?.name || "Your Order"}
                </h3>
                <p className="text-sm text-grey mt-1">
                  {new Date(latestOrder.created_at).toLocaleDateString("en-IN", {
                    weekday: "long",
                    month: "short",
                    day: "numeric",
                  })}
                </p>
                <span
                  className={`badge-brutal text-xs mt-2 inline-block ${
                    STATUS_BADGE[latestOrder.status] || "bg-bg"
                  }`}
                >
                  {formatStatus(latestOrder.status)}
                </span>
              </div>
              <Link
                href="/track"
                className="text-primary font-bold text-sm uppercase hover:underline"
              >
                TRACK →
              </Link>
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-grey">
                No active orders. Your first kit is waiting.
              </p>
              <Link href="/order" className="btn-primary mt-4 inline-block">
                ORDER NOW
              </Link>
            </div>
          )}
        </motion.div>

        {/* Card D - Order History */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="card-brutal p-6 md:col-span-2"
        >
          <h3 className="font-bold text-xs uppercase tracking-[0.2em] text-grey mb-4">
            ORDER HISTORY
          </h3>

          {orders.length === 0 ? (
            <p className="text-grey">No orders yet.</p>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full border-2 border-black">
                  <thead>
                    <tr className="bg-black text-white">
                      <th className="uppercase text-xs tracking-wider p-3 text-left">Date</th>
                      <th className="uppercase text-xs tracking-wider p-3 text-left">Dish</th>
                      <th className="uppercase text-xs tracking-wider p-3 text-left">Price</th>
                      <th className="uppercase text-xs tracking-wider p-3 text-left">Status</th>
                      <th className="uppercase text-xs tracking-wider p-3 text-left">Rating</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order.id} className="border-t border-black/10">
                        <td className="p-3 text-sm">
                          {new Date(order.created_at).toLocaleDateString("en-IN", {
                            month: "short",
                            day: "numeric",
                          })}
                        </td>
                        <td className="p-3 text-sm font-medium">
                          {order.dish?.name || "—"}
                        </td>
                        <td className="p-3 text-sm">₹{order.price}</td>
                        <td className="p-3">
                          <span
                            className={`badge-brutal text-xs ${
                              STATUS_BADGE[order.status] || "bg-bg"
                            }`}
                          >
                            {formatStatus(order.status)}
                          </span>
                        </td>
                        <td className="p-3">
                          <div className="flex gap-0.5">
                            {Array.from({ length: 5 }).map((_, si) => (
                              <button
                                key={si}
                                onClick={() => handleRating(order.id, si + 1)}
                              >
                                <Star
                                  size={14}
                                  className={
                                    si < (order.rating || 0)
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
                {orders.map((order) => (
                  <div key={order.id} className="card-brutal p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-bold text-sm">
                          {order.dish?.name || "—"}
                        </p>
                        <p className="text-xs text-grey mt-1">
                          {new Date(order.created_at).toLocaleDateString("en-IN", {
                            month: "short",
                            day: "numeric",
                          })}
                        </p>
                      </div>
                      <span
                        className={`badge-brutal text-xs ${
                          STATUS_BADGE[order.status] || "bg-bg"
                        }`}
                      >
                        {formatStatus(order.status)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center mt-3">
                      <span className="text-sm font-bold">₹{order.price}</span>
                      <div className="flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, si) => (
                          <button
                            key={si}
                            onClick={() => handleRating(order.id, si + 1)}
                          >
                            <Star
                              size={14}
                              className={
                                si < (order.rating || 0)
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
            </>
          )}
        </motion.div>

        {/* Card E - Subscription */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card-brutal p-6 md:col-span-2"
        >
          <div className="flex items-center gap-3 mb-4">
            <h3 className="font-bold text-xs uppercase tracking-[0.2em] text-grey">
              SUBSCRIPTION
            </h3>
            {customer?.is_subscriber && (
              <span className="badge-brutal bg-success text-white text-xs">
                ACTIVE
              </span>
            )}
          </div>

          {customer?.is_subscriber ? (
            <>
              <p className="text-sm mt-2">
                Your subscription is active. Kits delivered on your chosen days.
              </p>
              {latestOrder && (
                <p className="text-sm text-grey mt-1">
                  Next kit: <span className="font-bold">{latestOrder.dish?.name}</span>
                </p>
              )}
              <div className="flex flex-col sm:flex-row gap-3 mt-4">
                <a
                  href="https://wa.me/919876543210?text=Hi%2C%20I%27d%20like%20to%20pause%20my%20subscription"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline text-sm"
                >
                  <Pause size={16} /> PAUSE
                </a>
                <a
                  href="https://wa.me/919876543210?text=Hi%2C%20I%27d%20like%20to%20change%20my%20delivery%20days"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline text-sm"
                >
                  <CalendarDays size={16} /> CHANGE DAYS
                </a>
              </div>
            </>
          ) : (
            <>
              <p className="text-grey mt-2">Not subscribed yet.</p>
              <Link href="/subscribe" className="btn-primary mt-4 inline-block">
                START SUBSCRIBING
              </Link>
            </>
          )}
        </motion.div>
      </div>
    </>
  );
}
