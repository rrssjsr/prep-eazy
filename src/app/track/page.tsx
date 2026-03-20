"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, MessageCircle } from "lucide-react";

const trackingSteps = [
  { label: "Kit being prepped", time: "9:00 AM", status: "completed" as const },
  { label: "Kit packed and sealed", time: "1:30 PM", status: "completed" as const },
  { label: "Out for delivery", time: "5:15 PM", status: "active" as const },
  { label: "Delivered", time: "", status: "pending" as const },
];

export default function TrackPage() {
  const [phone, setPhone] = useState("");
  const [isTracking, setIsTracking] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length >= 10) {
      setIsTracking(true);
    }
  };

  return (
    <>
      {/* Hero */}
      <section className="py-12 text-center bg-primary">
        <h1 className="font-heading text-4xl font-bold text-white">
          Track your order
        </h1>
      </section>

      {/* Content */}
      <section className="max-w-lg mx-auto px-4 py-12">
        <form onSubmit={handleSubmit}>
          <label
            htmlFor="phone"
            className="block text-sm font-semibold text-secondary mb-2"
          >
            Enter your mobile number
          </label>
          <div className="flex items-center border-2 border-grey/20 rounded-standard overflow-hidden focus-within:border-primary transition">
            <span className="px-4 py-3 bg-grey/5 text-grey font-medium border-r border-grey/20">
              +91
            </span>
            <input
              id="phone"
              type="tel"
              maxLength={10}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
              placeholder="9876543210"
              className="flex-1 px-4 py-3 outline-none bg-transparent text-secondary"
            />
          </div>
          <button
            type="submit"
            className="bg-primary text-white w-full py-3 rounded-standard font-bold mt-4 hover:opacity-90 transition"
          >
            Track
          </button>
        </form>

        {/* Tracking display */}
        {isTracking && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mt-8"
          >
            {/* Order info card */}
            <div className="bg-white rounded-standard shadow-card p-6">
              <h2 className="font-heading text-xl font-bold text-secondary">
                Paneer Butter Masala
              </h2>
              <p className="text-grey text-sm mt-1">
                Delivery: Today, 5:00&ndash;7:00 PM
              </p>
            </div>

            {/* Progress timeline */}
            <div className="mt-8 pl-2">
              {trackingSteps.map((step, i) => {
                const isLast = i === trackingSteps.length - 1;
                return (
                  <div key={step.label} className="flex items-start gap-4">
                    {/* Left: dot + line */}
                    <div className="flex flex-col items-center">
                      {/* Dot */}
                      {step.status === "completed" ? (
                        <div className="w-4 h-4 rounded-full bg-success flex items-center justify-center flex-shrink-0">
                          <Check size={10} className="text-white" strokeWidth={3} />
                        </div>
                      ) : step.status === "active" ? (
                        <div className="w-4 h-4 rounded-full bg-primary ring-4 ring-primary/20 flex-shrink-0 animate-pulse" />
                      ) : (
                        <div className="w-4 h-4 rounded-full bg-grey/30 flex-shrink-0" />
                      )}
                      {/* Line */}
                      {!isLast && (
                        <div
                          className={`w-0.5 h-12 ${
                            step.status === "completed" && trackingSteps[i + 1]?.status !== "pending"
                              ? "bg-success"
                              : step.status === "completed"
                              ? "bg-success"
                              : "bg-grey/20"
                          }`}
                        />
                      )}
                    </div>
                    {/* Right: info */}
                    <div className="pb-8">
                      <p className="font-semibold text-secondary">{step.label}</p>
                      {step.time && (
                        <p className="text-sm text-grey">{step.time}</p>
                      )}
                      {step.status === "active" && (
                        <span className="inline-block text-xs text-primary font-semibold mt-1">
                          In progress
                        </span>
                      )}
                      {step.status === "pending" && (
                        <span className="inline-block text-xs text-grey/50 mt-1">
                          Pending
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Estimated delivery */}
            <div className="bg-primary/10 text-primary rounded-standard p-4 text-center font-semibold mt-6">
              Estimated delivery: 5:00&ndash;7:00 PM today
            </div>

            {/* WhatsApp button */}
            <a
              href="https://wa.me/919876543210?text=Hi%2C%20I%20have%20a%20question%20about%20my%20order"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 border-2 border-primary text-primary w-full py-3 rounded-standard font-semibold mt-4 text-center hover:bg-primary hover:text-white transition"
            >
              <MessageCircle size={18} />
              Message us about this order
            </a>
          </motion.div>
        )}
      </section>
    </>
  );
}
