"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  Star,
  Pause,
  CalendarDays,
  Copy,
  Check,
  LogOut,
  ArrowRight,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { getTier, getNextTier, pointsToNextTier } from "@/lib/tiers";
import type { Customer, Order, Referral } from "@/lib/types";
import type { User } from "@supabase/supabase-js";

/* ─── Status badge color map ─── */
const STATUS_BADGE: Record<string, string> = {
  received: "bg-[#f5f5f5] text-black",
  prepping: "bg-primary/20 text-primary",
  packed: "bg-[#D97706]/20 text-[#D97706]",
  out_for_delivery: "bg-[#1A3557]/20 text-[#1A3557]",
  delivered: "bg-success/20 text-success",
};

function formatStatus(s: string) {
  return s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

/* ═══════════════════════════════════════════════════════════════════════════ */

export default function DashboardPage() {
  /* ── auth state ── */
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  /* ── auth form state ── */
  const [authTab, setAuthTab] = useState<"phone" | "email">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [emailMode, setEmailMode] = useState<"signin" | "signup">("signin");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  /* ── dashboard data ── */
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [orders, setOrders] = useState<(Order & { dish?: { name: string } })[]>(
    []
  );
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [copied, setCopied] = useState(false);

  /* ── account settings ── */
  const [editName, setEditName] = useState("");
  const [editAddress, setEditAddress] = useState("");
  const [editPincode, setEditPincode] = useState("");
  const [editBirthday, setEditBirthday] = useState<number | "">("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  /* ─── Fetch all customer data ─── */
  const fetchCustomerData = useCallback(
    async (authUser: User) => {
      const isPhoneAuth = !!authUser.phone;
      const identifier = isPhoneAuth
        ? authUser.phone!.replace(/^\+91/, "")
        : authUser.email!;

      // Fetch customer
      let query = supabase.from("customers").select("*");
      if (isPhoneAuth) {
        query = query.eq("phone", identifier);
      } else {
        query = query.eq("email", identifier);
      }
      const { data: customerData } = await query.single();

      if (customerData) {
        setCustomer(customerData);
        setEditName(customerData.name || "");
        setEditAddress(customerData.address || "");
        setEditPincode(customerData.pincode || "");
        setEditBirthday(customerData.birthday_month || "");

        // Fetch referrals
        const { data: refData } = await supabase
          .from("referrals")
          .select("*, referred:referred_id(name)")
          .eq("referrer_id", customerData.id);
        if (refData) setReferrals(refData as Referral[]);
      } else {
        // Create customer if doesn't exist
        const newCustomer: Record<string, unknown> = {
          name: authUser.user_metadata?.name || name || "Customer",
          referral_code:
            Math.random().toString(36).substring(2, 8).toUpperCase(),
          ladle_points: 0,
          streak_count: 0,
          is_subscriber: false,
        };
        if (isPhoneAuth) {
          newCustomer.phone = identifier;
        } else {
          newCustomer.email = identifier;
          newCustomer.phone = "";
        }
        const { data: created } = await supabase
          .from("customers")
          .insert(newCustomer)
          .select()
          .single();
        if (created) {
          setCustomer(created);
          setEditName(created.name || "");
        }
      }

      // Fetch orders
      try {
        const param = isPhoneAuth
          ? `phone=${identifier}`
          : `email=${identifier}`;
        const res = await fetch(`/api/orders?${param}`);
        const ordersData = await res.json();
        if (Array.isArray(ordersData)) setOrders(ordersData);
      } catch {
        // silently fail
      }
    },
    [name]
  );

  /* ─── Check session on mount ─── */
  useEffect(() => {
    const checkSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session?.user) {
        setUser(session.user);
        await fetchCustomerData(session.user);
      }
      setLoading(false);
    };
    checkSession();
  }, [fetchCustomerData]);

  /* ─── Auth handlers ─── */
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length < 10) return;
    setAuthError("");
    setAuthLoading(true);

    const { error } = await supabase.auth.signInWithOtp({
      phone: "+91" + phone,
    });

    setAuthLoading(false);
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
    setAuthLoading(true);

    const { data, error } = await supabase.auth.verifyOtp({
      phone: "+91" + phone,
      token: otp,
      type: "sms",
    });

    setAuthLoading(false);
    if (error) {
      setAuthError(error.message);
      return;
    }
    if (data.user) {
      setUser(data.user);
      await fetchCustomerData(data.user);
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setAuthLoading(false);
    if (error) {
      setAuthError(error.message);
      return;
    }
    if (data.user) {
      setUser(data.user);
      await fetchCustomerData(data.user);
    }
  };

  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });

    setAuthLoading(false);
    if (error) {
      setAuthError(error.message);
      return;
    }
    if (data.user) {
      setUser(data.user);
      await fetchCustomerData(data.user);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setCustomer(null);
    setOrders([]);
    setReferrals([]);
    setOtpSent(false);
    setOtp("");
    setPhone("");
    setEmail("");
    setPassword("");
    setName("");
    setAuthError("");
  };

  /* ─── Rating handler ─── */
  const handleRating = async (orderId: string, rating: number) => {
    await supabase.from("orders").update({ rating }).eq("id", orderId);
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, rating } : o))
    );
  };

  /* ─── Copy referral code ─── */
  const copyReferral = () => {
    if (customer?.referral_code) {
      navigator.clipboard.writeText(customer.referral_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  /* ─── Save account settings ─── */
  const handleSaveSettings = async () => {
    if (!customer) return;
    setSaving(true);
    await supabase
      .from("customers")
      .update({
        name: editName,
        address: editAddress,
        pincode: editPincode,
        birthday_month: editBirthday === "" ? null : editBirthday,
      })
      .eq("id", customer.id);

    setCustomer({
      ...customer,
      name: editName,
      address: editAddress,
      pincode: editPincode,
      birthday_month: editBirthday === "" ? null : Number(editBirthday),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  /* ═══════════════════════════════════════════════════════════════════════ */
  /* LOADING                                                               */
  /* ═══════════════════════════════════════════════════════════════════════ */
  if (loading) {
    return (
      <section className="min-h-[70vh] flex items-center justify-center">
        <div className="font-heading font-black text-2xl animate-pulse">
          LOADING...
        </div>
      </section>
    );
  }

  /* ═══════════════════════════════════════════════════════════════════════ */
  /* AUTH SECTION (not logged in)                                          */
  /* ═══════════════════════════════════════════════════════════════════════ */
  if (!user) {
    return (
      <section className="max-w-sm mx-auto py-20 px-6">
        <h1 className="font-heading font-black text-5xl text-center mb-8">
          YOUR ACCOUNT
        </h1>

        <div className="card-brutal p-8">
          {/* Tabs */}
          <div className="flex gap-2 mb-6">
            <button
              onClick={() => {
                setAuthTab("phone");
                setAuthError("");
              }}
              className={`badge-brutal flex-1 text-center text-sm font-bold py-2 transition-colors ${
                authTab === "phone"
                  ? "bg-primary text-white border-primary"
                  : "bg-white text-black"
              }`}
            >
              PHONE OTP
            </button>
            <button
              onClick={() => {
                setAuthTab("email");
                setAuthError("");
              }}
              className={`badge-brutal flex-1 text-center text-sm font-bold py-2 transition-colors ${
                authTab === "email"
                  ? "bg-primary text-white border-primary"
                  : "bg-white text-black"
              }`}
            >
              EMAIL
            </button>
          </div>

          {/* ── Phone OTP Tab ── */}
          {authTab === "phone" && (
            <>
              {!otpSent ? (
                <form onSubmit={handleSendOtp}>
                  <label className="block font-bold text-xs uppercase tracking-wider mb-2">
                    MOBILE NUMBER
                  </label>
                  <div className="flex items-center border-2 border-black">
                    <span className="px-4 py-3 bg-[#f5f5f5] text-grey font-bold border-r-2 border-black select-none">
                      +91
                    </span>
                    <input
                      type="tel"
                      maxLength={10}
                      value={phone}
                      onChange={(e) =>
                        setPhone(e.target.value.replace(/\D/g, ""))
                      }
                      placeholder="9876543210"
                      className="input-brutal border-0 flex-1"
                    />
                  </div>
                  {authError && (
                    <p className="text-red-500 text-sm mt-2 font-bold">
                      {authError}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="btn-primary w-full mt-4"
                  >
                    {authLoading ? "SENDING..." : "SEND OTP"}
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
                    onChange={(e) =>
                      setOtp(e.target.value.replace(/\D/g, ""))
                    }
                    placeholder="123456"
                    className="input-brutal text-center text-2xl tracking-[0.5em]"
                  />
                  {authError && (
                    <p className="text-red-500 text-sm mt-2 font-bold">
                      {authError}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="btn-primary w-full mt-4"
                  >
                    {authLoading ? "VERIFYING..." : "VERIFY"}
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
            </>
          )}

          {/* ── Email Tab ── */}
          {authTab === "email" && (
            <>
              {/* Sign In / Sign Up toggle */}
              <div className="flex gap-2 mb-6">
                <button
                  onClick={() => {
                    setEmailMode("signin");
                    setAuthError("");
                  }}
                  className={`text-xs font-bold uppercase tracking-wider pb-1 border-b-2 transition-colors ${
                    emailMode === "signin"
                      ? "border-primary text-primary"
                      : "border-transparent text-grey"
                  }`}
                >
                  SIGN IN
                </button>
                <span className="text-grey">/</span>
                <button
                  onClick={() => {
                    setEmailMode("signup");
                    setAuthError("");
                  }}
                  className={`text-xs font-bold uppercase tracking-wider pb-1 border-b-2 transition-colors ${
                    emailMode === "signup"
                      ? "border-primary text-primary"
                      : "border-transparent text-grey"
                  }`}
                >
                  SIGN UP
                </button>
              </div>

              {emailMode === "signin" ? (
                <form onSubmit={handleEmailSignIn}>
                  <label className="block font-bold text-xs uppercase tracking-wider mb-2">
                    EMAIL
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="input-brutal w-full mb-4"
                  />
                  <label className="block font-bold text-xs uppercase tracking-wider mb-2">
                    PASSWORD
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="********"
                    className="input-brutal w-full"
                  />
                  {authError && (
                    <p className="text-red-500 text-sm mt-2 font-bold">
                      {authError}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="btn-primary w-full mt-4"
                  >
                    {authLoading ? "SIGNING IN..." : "SIGN IN"}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleEmailSignUp}>
                  <label className="block font-bold text-xs uppercase tracking-wider mb-2">
                    NAME
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="input-brutal w-full mb-4"
                  />
                  <label className="block font-bold text-xs uppercase tracking-wider mb-2">
                    EMAIL
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="input-brutal w-full mb-4"
                  />
                  <label className="block font-bold text-xs uppercase tracking-wider mb-2">
                    PASSWORD
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="********"
                    className="input-brutal w-full"
                  />
                  {authError && (
                    <p className="text-red-500 text-sm mt-2 font-bold">
                      {authError}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="btn-primary w-full mt-4"
                  >
                    {authLoading ? "CREATING..." : "CREATE ACCOUNT"}
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </section>
    );
  }

  /* ═══════════════════════════════════════════════════════════════════════ */
  /* DASHBOARD (logged in)                                                 */
  /* ═══════════════════════════════════════════════════════════════════════ */
  const ladlePoints = customer?.ladle_points || 0;
  const streakCount = customer?.streak_count || orders.length;
  const tier = getTier(ladlePoints);
  const nextTier = getNextTier(ladlePoints);
  const remaining = pointsToNextTier(ladlePoints);
  const latestOrder = orders.length > 0 ? orders[0] : null;
  const hasActiveOrder = latestOrder && latestOrder.status !== "delivered";

  // Progress bar percentage for tier
  const tierProgress = nextTier
    ? ((ladlePoints - tier.minPoints) /
        (nextTier.minPoints - tier.minPoints)) *
      100
    : 100;

  return (
    <>
      {/* ─── Header ─── */}
      <div className="max-w-5xl mx-auto px-6 pt-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="font-heading font-black text-3xl">
              WELCOME BACK, {customer?.name?.toUpperCase() || "CHEF"}
            </h1>
            <p className="text-grey mt-1">Your kitchen is waking up.</p>
          </div>
          <button onClick={handleLogout} className="btn-outline text-xs flex items-center gap-2">
            <LogOut size={14} />
            LOG OUT
          </button>
        </div>
      </div>

      {/* ─── Tier Banner ─── */}
      <div className="max-w-5xl mx-auto px-6 pt-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card-brutal p-6"
          style={{
            backgroundColor: `${tier.color}08`,
            borderColor: tier.color,
          }}
        >
          <div className="flex flex-col sm:flex-row justify-between gap-4">
            {/* Left */}
            <div className="flex items-center gap-4">
              <span className="text-4xl">{tier.icon}</span>
              <div>
                <h2
                  className="font-heading font-bold text-2xl"
                  style={{ color: tier.color }}
                >
                  {tier.name}
                </h2>
                <p className="text-grey text-sm">
                  {ladlePoints} Ladle Points
                </p>
              </div>
            </div>

            {/* Right — Progress */}
            <div className="flex-1 max-w-xs">
              {nextTier ? (
                <>
                  <p className="text-sm text-grey mb-2">
                    {remaining} more points to{" "}
                    <span className="font-bold">{nextTier.name}</span>
                  </p>
                  <div className="w-full h-4 border-2 border-black bg-white">
                    <div
                      className="bg-primary h-full transition-all duration-700"
                      style={{ width: `${Math.min(tierProgress, 100)}%` }}
                    />
                  </div>
                </>
              ) : (
                <p className="font-heading font-bold text-lg">
                  You&apos;ve reached the top! {"👑"}
                </p>
              )}
            </div>
          </div>

          {/* Discount badge */}
          {tier.discount > 0 && (
            <div className="mt-4">
              <span className="badge-brutal bg-success text-white text-sm">
                You save &#8377;{tier.discount} on every order
              </span>
            </div>
          )}
        </motion.div>
      </div>

      {/* ─── Grid ─── */}
      <div className="max-w-5xl mx-auto px-6 py-6 grid md:grid-cols-2 gap-6">
        {/* ── Card A: Cooking Streak ── */}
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
            {streakCount} COOKS THIS MONTH
          </h2>
          <div className="w-full h-4 border-2 border-black bg-white mt-3">
            <div
              className="bg-primary h-full transition-all duration-500"
              style={{ width: `${Math.min((streakCount / 10) * 100, 100)}%` }}
            />
          </div>
          <p className="text-sm text-grey mt-3">
            {streakCount >= 10 ? (
              <span className="font-bold text-success">
                Home Chef unlocked! {"🏅"}
              </span>
            ) : streakCount >= 5 ? (
              <span className="font-bold text-primary">
                5 cooks! Your kitchen is on fire! {"🔥"}
              </span>
            ) : (
              <span>{Math.max(10 - streakCount, 0)} more to Home Chef</span>
            )}
          </p>
        </motion.div>

        {/* ── Card B: Ladle Points ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="card-brutal p-6"
        >
          <p className="font-heading font-black text-4xl text-primary">
            {ladlePoints}
          </p>
          <p className="text-xs uppercase tracking-wider text-grey">
            LADLE POINTS
          </p>
          <div className="mt-3">
            <span
              className="badge-brutal text-sm font-bold"
              style={{
                backgroundColor: `${tier.color}20`,
                color: tier.color,
                borderColor: tier.color,
              }}
            >
              {tier.icon} {tier.name}
            </span>
          </div>
          {tier.discount > 0 && (
            <p className="text-sm mt-2">
              Your discount:{" "}
              <span className="font-bold">
                &#8377;{tier.discount} off every order
              </span>
            </p>
          )}
          <div className="mt-4 space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-grey">
              How to earn more
            </p>
            <p className="text-xs text-grey">Order a kit (+1pt)</p>
            <p className="text-xs text-grey">Refer a friend (+3pt)</p>
            <p className="text-xs text-grey">Photo review (+1pt)</p>
          </div>
        </motion.div>

        {/* ── Card C: Referral ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card-brutal p-6 md:col-span-2"
        >
          <p className="text-xs font-bold uppercase tracking-wider text-grey mb-2">
            YOUR REFERRAL CODE
          </p>
          <div className="flex items-center gap-4 flex-wrap">
            <span className="font-heading font-black text-3xl text-primary tracking-wider">
              {customer?.referral_code || "------"}
            </span>
            <button
              onClick={copyReferral}
              className="btn-outline text-xs flex items-center gap-1"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? "COPIED" : "COPY"}
            </button>
          </div>
          <p className="text-sm text-grey mt-3">
            Share with friends &mdash; you both earn 3 Ladle Points
          </p>
          <div className="mt-4">
            <p className="text-sm font-bold">
              {referrals.length} friend{referrals.length !== 1 ? "s" : ""}{" "}
              referred
            </p>
            {referrals.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {referrals.map((ref) => (
                  <span key={ref.id} className="badge-brutal text-xs">
                    {(ref.referred as unknown as { name: string })?.name ||
                      "Friend"}
                  </span>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* ── Card D: Active Order ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="card-brutal p-6 md:col-span-2"
        >
          <p className="text-xs font-bold uppercase tracking-wider text-grey mb-4">
            ACTIVE ORDER
          </p>
          {hasActiveOrder ? (
            <div className="flex justify-between items-center flex-wrap gap-4">
              <div>
                <h3 className="font-heading font-bold text-lg">
                  {latestOrder.dish?.name || "Your Order"}
                </h3>
                <p className="text-sm text-grey mt-1">
                  {new Date(latestOrder.delivery_date || latestOrder.created_at).toLocaleDateString(
                    "en-IN",
                    {
                      weekday: "long",
                      month: "short",
                      day: "numeric",
                    }
                  )}
                </p>
                <span
                  className={`badge-brutal text-xs mt-2 inline-block ${
                    STATUS_BADGE[latestOrder.status] || "bg-[#f5f5f5]"
                  }`}
                >
                  {formatStatus(latestOrder.status)}
                </span>
              </div>
              <Link
                href="/track"
                className="btn-primary text-sm flex items-center gap-2"
              >
                TRACK <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-grey">No active orders</p>
              <Link href="/order" className="btn-primary mt-4 inline-block">
                ORDER NOW
              </Link>
            </div>
          )}
        </motion.div>

        {/* ── Card E: Order History ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card-brutal p-6 md:col-span-2"
        >
          <p className="text-xs font-bold uppercase tracking-wider text-grey mb-4">
            ORDER HISTORY
          </p>

          {orders.length === 0 ? (
            <div className="text-center py-4">
              <p className="text-grey">No orders yet. Start cooking!</p>
              <Link href="/order" className="btn-primary mt-4 inline-block">
                ORDER NOW
              </Link>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full border-2 border-black">
                  <thead>
                    <tr className="bg-black text-white">
                      <th className="uppercase text-xs tracking-wider p-3 text-left">
                        Date
                      </th>
                      <th className="uppercase text-xs tracking-wider p-3 text-left">
                        Dish
                      </th>
                      <th className="uppercase text-xs tracking-wider p-3 text-left">
                        Amount
                      </th>
                      <th className="uppercase text-xs tracking-wider p-3 text-left">
                        Add-ons
                      </th>
                      <th className="uppercase text-xs tracking-wider p-3 text-left">
                        Status
                      </th>
                      <th className="uppercase text-xs tracking-wider p-3 text-left">
                        Rating
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order.id} className="border-t-2 border-black/10">
                        <td className="p-3 text-sm">
                          {new Date(order.created_at).toLocaleDateString(
                            "en-IN",
                            { month: "short", day: "numeric" }
                          )}
                        </td>
                        <td className="p-3 text-sm font-medium">
                          {order.dish?.name || "—"}
                        </td>
                        <td className="p-3 text-sm font-bold">
                          &#8377;{order.total_price || order.base_price}
                        </td>
                        <td className="p-3">
                          <div className="flex flex-wrap gap-1">
                            {order.premium_upgrade && (
                              <span className="badge-brutal text-[10px] bg-primary/10 text-primary">
                                Premium
                              </span>
                            )}
                            {order.dal_chawal_addon && (
                              <span className="badge-brutal text-[10px] bg-success/10 text-success">
                                Dal Chawal
                              </span>
                            )}
                            {order.extra_roti && (
                              <span className="badge-brutal text-[10px] bg-[#D97706]/10 text-[#D97706]">
                                Extra Roti
                              </span>
                            )}
                            {!order.premium_upgrade &&
                              !order.dal_chawal_addon &&
                              !order.extra_roti && (
                                <span className="text-xs text-grey">—</span>
                              )}
                          </div>
                        </td>
                        <td className="p-3">
                          <span
                            className={`badge-brutal text-xs ${
                              STATUS_BADGE[order.status] || "bg-[#f5f5f5]"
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
                          {new Date(order.created_at).toLocaleDateString(
                            "en-IN",
                            { month: "short", day: "numeric" }
                          )}
                        </p>
                      </div>
                      <span
                        className={`badge-brutal text-xs ${
                          STATUS_BADGE[order.status] || "bg-[#f5f5f5]"
                        }`}
                      >
                        {formatStatus(order.status)}
                      </span>
                    </div>
                    {/* Add-ons */}
                    <div className="flex flex-wrap gap-1 mt-2">
                      {order.premium_upgrade && (
                        <span className="badge-brutal text-[10px] bg-primary/10 text-primary">
                          Premium
                        </span>
                      )}
                      {order.dal_chawal_addon && (
                        <span className="badge-brutal text-[10px] bg-success/10 text-success">
                          Dal Chawal
                        </span>
                      )}
                      {order.extra_roti && (
                        <span className="badge-brutal text-[10px] bg-[#D97706]/10 text-[#D97706]">
                          Extra Roti
                        </span>
                      )}
                    </div>
                    <div className="flex justify-between items-center mt-3">
                      <span className="text-sm font-bold">
                        &#8377;{order.total_price || order.base_price}
                      </span>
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

        {/* ── Card F: Subscription ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="card-brutal p-6 md:col-span-2"
        >
          <div className="flex items-center gap-3 mb-4">
            <p className="text-xs font-bold uppercase tracking-wider text-grey">
              SUBSCRIPTION
            </p>
            {customer?.is_subscriber && (
              <span className="badge-brutal bg-success text-white text-xs">
                ACTIVE
              </span>
            )}
          </div>

          {customer?.is_subscriber ? (
            <>
              <p className="text-sm">
                Your subscription is active. Kits delivered on your chosen days.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 mt-4">
                <a
                  href="https://wa.me/919152130333?text=Hi%2C%20I%27d%20like%20to%20pause%20my%20subscription"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline text-sm flex items-center gap-2"
                >
                  <Pause size={16} /> PAUSE
                </a>
                <a
                  href="https://wa.me/919152130333?text=Hi%2C%20I%27d%20like%20to%20change%20my%20delivery%20days"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline text-sm flex items-center gap-2"
                >
                  <CalendarDays size={16} /> CHANGE DAYS
                </a>
              </div>
            </>
          ) : (
            <>
              <p className="text-grey">Not subscribed</p>
              <ul className="text-sm mt-3 space-y-1 text-grey">
                <li>- Priority delivery slots</li>
                <li>- Never miss a new dish</li>
                <li>- Pause or cancel anytime</li>
              </ul>
              <Link
                href="/subscribe"
                className="btn-primary mt-4 inline-block"
              >
                START SUBSCRIBING
              </Link>
            </>
          )}
        </motion.div>

        {/* ── Card G: Account Settings ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card-brutal p-6 md:col-span-2"
        >
          <p className="text-xs font-bold uppercase tracking-wider text-grey mb-4">
            ACCOUNT SETTINGS
          </p>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-xs uppercase tracking-wider mb-1">
                NAME
              </label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="input-brutal w-full"
              />
            </div>
            <div>
              <label className="block font-bold text-xs uppercase tracking-wider mb-1">
                PINCODE
              </label>
              <input
                type="text"
                maxLength={6}
                value={editPincode}
                onChange={(e) =>
                  setEditPincode(e.target.value.replace(/\D/g, ""))
                }
                className="input-brutal w-full"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-bold text-xs uppercase tracking-wider mb-1">
                ADDRESS
              </label>
              <input
                type="text"
                value={editAddress}
                onChange={(e) => setEditAddress(e.target.value)}
                className="input-brutal w-full"
              />
            </div>
            <div>
              <label className="block font-bold text-xs uppercase tracking-wider mb-1">
                BIRTHDAY MONTH
              </label>
              <select
                value={editBirthday}
                onChange={(e) =>
                  setEditBirthday(
                    e.target.value === "" ? "" : Number(e.target.value)
                  )
                }
                className="input-brutal w-full"
              >
                <option value="">Select month</option>
                {[
                  "January",
                  "February",
                  "March",
                  "April",
                  "May",
                  "June",
                  "July",
                  "August",
                  "September",
                  "October",
                  "November",
                  "December",
                ].map((m, i) => (
                  <option key={i + 1} value={i + 1}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            onClick={handleSaveSettings}
            disabled={saving}
            className="btn-primary mt-6 flex items-center gap-2"
          >
            {saving ? "SAVING..." : saved ? "SAVED!" : "SAVE CHANGES"}
            {saved && <Check size={16} />}
          </button>
        </motion.div>
      </div>
    </>
  );
}
