"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, MessageCircle } from "lucide-react";
import Link from "next/link";
import type { Order } from "@/lib/types";

const TRACKING_STEPS = [
  { key: "received", label: "Kit being prepped", description: "Your ingredients are being measured and prepped" },
  { key: "packed", label: "Kit packed & sealed", description: "Everything is sealed fresh for your kitchen" },
  { key: "out_for_delivery", label: "Out for delivery", description: "Your kit is on its way to you" },
  { key: "delivered", label: "Delivered", description: "Enjoy your cooking!" },
];

function getStepState(orderStatus: string, stepIndex: number) {
  // Map status to completed step count
  // received = step 0 active
  // prepping = step 0 done, step 1 not yet (still prepping)
  // packed = step 0-1 done, step 2 not yet
  // out_for_delivery = step 0-2 done, step 3 active
  // delivered = all done
  const completedUpTo: Record<string, number> = {
    received: -1,
    prepping: 0,
    packed: 1,
    out_for_delivery: 2,
    delivered: 3,
  };

  const completed = completedUpTo[orderStatus] ?? -1;

  if (stepIndex <= completed) return "completed";
  if (stepIndex === completed + 1) return "active";
  return "pending";
}

export default function TrackPage() {
  const [phone, setPhone] = useState("");
  const [tracking, setTracking] = useState(false);
  const [orderData, setOrderData] = useState<(Order & { dish?: { name: string } }) | null>(null);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length < 10) return;

    setLoading(true);
    setNotFound(false);
    setOrderData(null);

    try {
      const res = await fetch(`/api/orders?phone=${phone}`);
      const data = await res.json();

      if (data && data.length > 0) {
        setOrderData(data[0]);
        setTracking(true);
      } else {
        setTracking(true);
        setNotFound(true);
      }
    } catch {
      setTracking(true);
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Hero */}
      <section className="bg-primary py-12 text-center border-b-2 border-black">
        <h1 className="font-heading font-black text-5xl max-lg:text-3xl text-white">
          TRACK YOUR ORDER
        </h1>
      </section>

      {/* Content */}
      <section className="max-w-lg mx-auto px-6 py-12">
        <form onSubmit={handleSubmit}>
          <label className="block font-bold text-xs uppercase tracking-wider mb-2">
            YOUR MOBILE NUMBER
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
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full mt-4"
          >
            {loading ? "TRACKING..." : "TRACK"}
          </button>
        </form>

        {/* Tracking display */}
        {tracking && orderData && !notFound && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mt-8"
          >
            {/* Order info card */}
            <div className="card-brutal p-6">
              <h2 className="font-heading font-bold text-xl">
                {orderData.dish?.name || "Your Order"}
              </h2>
              <span className="badge-brutal bg-bg text-xs mt-2 inline-block">
                {orderData.delivery_slot || "Today, 5–7 PM"}
              </span>
            </div>

            {/* Progress timeline */}
            <div className="mt-8 pl-2">
              {TRACKING_STEPS.map((step, i) => {
                const state = getStepState(orderData.status, i);
                const isLast = i === TRACKING_STEPS.length - 1;

                return (
                  <div key={step.key} className="flex items-start gap-4 relative">
                    {/* Left: dot + line */}
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-5 h-5 border-2 border-black flex items-center justify-center flex-shrink-0 ${
                          state === "completed"
                            ? "bg-success"
                            : state === "active"
                            ? "bg-primary"
                            : "bg-white"
                        }`}
                      >
                        {state === "completed" && (
                          <Check size={12} className="text-white" strokeWidth={3} />
                        )}
                      </div>
                      {!isLast && (
                        <div
                          className={`w-0.5 h-full absolute left-[9px] top-5 ${
                            state === "completed" ? "bg-success" : "bg-black/20"
                          }`}
                          style={{ height: "calc(100% - 20px)" }}
                        />
                      )}
                    </div>

                    {/* Right: info */}
                    <div className="pb-8">
                      <p className="font-bold text-sm uppercase">{step.label}</p>
                      {state === "active" && (
                        <span className="text-xs text-primary font-bold mt-1 block">
                          IN PROGRESS
                        </span>
                      )}
                      {state === "completed" && (
                        <span className="text-xs text-success font-bold mt-1 block">
                          DONE
                        </span>
                      )}
                      <p className="text-grey text-sm mt-1">{step.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Estimated delivery */}
            <div className="card-brutal bg-primary text-white p-4 text-center font-bold mt-6">
              ESTIMATED: 5–7 PM TODAY
            </div>

            {/* WhatsApp button */}
            <a
              href={`https://wa.me/919152130333?text=${encodeURIComponent(
                `Hi, I have a question about my order #${orderData.id}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline w-full mt-4 text-center"
            >
              <MessageCircle size={18} />
              MESSAGE US ABOUT THIS ORDER
            </a>
          </motion.div>
        )}

        {/* No order found */}
        {tracking && notFound && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mt-8"
          >
            <div className="card-brutal p-8 text-center">
              <h2 className="font-heading font-bold text-xl">NO ORDERS FOUND</h2>
              <p className="text-grey mt-2">
                Try a different number or place your first order.
              </p>
              <Link href="/order" className="btn-primary mt-4 inline-block">
                ORDER NOW
              </Link>
            </div>
          </motion.div>
        )}
      </section>
    </>
  );
}
