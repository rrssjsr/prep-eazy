"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  LogOut,
  Download,
  Package,
  AlertTriangle,
  TrendingUp,
} from "lucide-react";

interface Order {
  time: string;
  customer: string;
  phone: string;
  dish: string;
  type: string;
  pincode: string;
  status: string;
  notes: string;
}

const initialOrders: Order[] = [
  { time: "9:12 AM", customer: "Priya Sharma", phone: "9876543210", dish: "Paneer Butter Masala", type: "Subscriber", pincode: "400069", status: "Out for delivery", notes: "Ring doorbell twice" },
  { time: "9:30 AM", customer: "Rohan Mehta", phone: "9823456789", dish: "Dal Tadka", type: "Subscriber", pincode: "400076", status: "Packed", notes: "" },
  { time: "9:45 AM", customer: "Sneha Iyer", phone: "9812345678", dish: "Palak Paneer", type: "One-time", pincode: "400069", status: "Prepping", notes: "Extra spice request" },
  { time: "10:01 AM", customer: "Arjun Desai", phone: "9867543210", dish: "Chole Bhature", type: "Subscriber", pincode: "400076", status: "Received", notes: "" },
  { time: "10:15 AM", customer: "Kavita Nair", phone: "9854321098", dish: "Aloo Matar", type: "One-time", pincode: "400069", status: "Prepping", notes: "Call before delivery" },
  { time: "10:22 AM", customer: "Amit Patel", phone: "9843210987", dish: "Paneer Butter Masala", type: "Subscriber", pincode: "400053", status: "Received", notes: "" },
  { time: "10:40 AM", customer: "Neha Gupta", phone: "9832109876", dish: "Dal Tadka", type: "One-time", pincode: "400069", status: "Packed", notes: "Leave at security" },
  { time: "10:55 AM", customer: "Vikram Singh", phone: "9821098765", dish: "Palak Paneer", type: "Subscriber", pincode: "400076", status: "Delivered", notes: "" },
];

const statusOptions = ["Received", "Prepping", "Packed", "Out for delivery", "Delivered"];

const inventory = [
  { dish: "Paneer Butter Masala", kits: 6, low: false },
  { dish: "Dal Tadka", kits: 5, low: false },
  { dish: "Palak Paneer", kits: 4, low: false },
  { dish: "Aloo Matar", kits: 3, low: false },
  { dish: "Chole Bhature", kits: 2, low: true },
];

const weeklyData = [
  { day: "Mon", kits: 4 },
  { day: "Tue", kits: 6 },
  { day: "Wed", kits: 5 },
  { day: "Thu", kits: 8 },
  { day: "Fri", kits: 3 },
];

const maxKits = Math.max(...weeklyData.map((d) => d.kits));

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [orderStatuses, setOrderStatuses] = useState<string[]>(
    initialOrders.map((o) => o.status)
  );

  useEffect(() => {
    const session = localStorage.getItem("prepeazy_admin");
    if (session === "authenticated") {
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "prepeazy2024") {
      setIsAuthenticated(true);
      localStorage.setItem("prepeazy_admin", "authenticated");
      setError("");
    } else {
      setError("Incorrect password");
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem("prepeazy_admin");
    setPassword("");
  };

  const handleStatusChange = (index: number, newStatus: string) => {
    const updated = [...orderStatuses];
    updated[index] = newStatus;
    setOrderStatuses(updated);
  };

  const handleMarkAllPacked = () => {
    setOrderStatuses(orderStatuses.map((s) => (s === "Received" || s === "Prepping" ? "Packed" : s)));
  };

  const handleExportCSV = () => {
    const headers = ["Time", "Customer", "Phone", "Dish", "Type", "Pincode", "Status", "Notes"];
    const rows = initialOrders.map((o, i) => [
      o.time,
      o.customer,
      o.phone,
      o.dish,
      o.type,
      o.pincode,
      orderStatuses[i],
      o.notes,
    ]);
    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `orders-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Login screen
  if (!isAuthenticated) {
    return (
      <section className="min-h-[70vh] flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-standard shadow-card p-8 w-full max-w-sm"
        >
          <h1 className="font-heading text-2xl font-bold text-secondary text-center">
            Admin Access
          </h1>
          <form onSubmit={handleLogin} className="mt-6">
            <label className="block text-sm font-semibold text-secondary mb-2">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="w-full border-2 border-grey/20 rounded-standard px-4 py-3 outline-none focus:border-primary transition text-secondary"
            />
            {error && (
              <p className="text-red-500 text-sm mt-2">{error}</p>
            )}
            <button
              type="submit"
              className="bg-primary text-white w-full py-3 rounded-standard font-bold mt-4 hover:opacity-90 transition"
            >
              Login
            </button>
          </form>
        </motion.div>
      </section>
    );
  }

  // Admin Dashboard
  return (
    <section className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="font-heading text-3xl font-bold text-secondary">
          Admin Dashboard
        </h1>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-grey hover:text-primary transition font-semibold text-sm"
        >
          <LogOut size={16} /> Logout
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Today's Orders", value: "23" },
          { label: "Kits to Pack", value: "8" },
          { label: "Revenue Today", value: "\u20B93,887" },
          { label: "Active Subscribers", value: "14" },
        ].map((stat) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-standard shadow-card p-6"
          >
            <p className="text-sm text-grey">{stat.label}</p>
            <p className="font-heading text-3xl font-bold text-primary mt-1">
              {stat.value}
            </p>
          </motion.div>
        ))}
      </div>

      {/* Order Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-standard shadow-card p-6 mt-6"
      >
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-4">
          <h2 className="font-heading text-xl font-bold text-secondary">
            Today&apos;s Orders
          </h2>
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 border-2 border-primary text-primary px-4 py-2 rounded-standard font-semibold text-sm hover:bg-primary hover:text-white transition"
          >
            <Download size={14} /> Export CSV
          </button>
        </div>

        {/* Desktop table */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b-2 border-grey/10">
                <th className="pb-3 font-semibold text-grey">Time</th>
                <th className="pb-3 font-semibold text-grey">Customer</th>
                <th className="pb-3 font-semibold text-grey">Phone</th>
                <th className="pb-3 font-semibold text-grey">Dish</th>
                <th className="pb-3 font-semibold text-grey">Type</th>
                <th className="pb-3 font-semibold text-grey">Pincode</th>
                <th className="pb-3 font-semibold text-grey">Status</th>
                <th className="pb-3 font-semibold text-grey">Notes</th>
              </tr>
            </thead>
            <tbody>
              {initialOrders.map((order, i) => (
                <tr key={i} className="border-b border-grey/5">
                  <td className="py-3 text-secondary">{order.time}</td>
                  <td className="py-3 text-secondary font-medium">{order.customer}</td>
                  <td className="py-3">
                    <a
                      href={`https://wa.me/91${order.phone}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      {order.phone}
                    </a>
                  </td>
                  <td className="py-3 text-secondary">{order.dish}</td>
                  <td className="py-3">
                    <span
                      className={`text-xs rounded-pill px-2 py-0.5 font-semibold ${
                        order.type === "Subscriber"
                          ? "bg-primary/10 text-primary"
                          : "bg-secondary/10 text-secondary"
                      }`}
                    >
                      {order.type}
                    </span>
                  </td>
                  <td className="py-3 text-secondary">{order.pincode}</td>
                  <td className="py-3">
                    <select
                      value={orderStatuses[i]}
                      onChange={(e) => handleStatusChange(i, e.target.value)}
                      className={`text-xs rounded-standard px-2 py-1 border outline-none font-semibold ${
                        orderStatuses[i] === "Delivered"
                          ? "border-success/30 bg-success/10 text-success"
                          : orderStatuses[i] === "Out for delivery"
                          ? "border-primary/30 bg-primary/10 text-primary"
                          : "border-grey/20 bg-grey/5 text-secondary"
                      }`}
                    >
                      {statusOptions.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 text-grey text-xs max-w-[140px] truncate">
                    {order.notes || "\u2014"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="lg:hidden space-y-4">
          {initialOrders.map((order, i) => (
            <div key={i} className="bg-background rounded-standard p-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-medium text-secondary">{order.customer}</p>
                  <a
                    href={`https://wa.me/91${order.phone}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-primary hover:underline"
                  >
                    {order.phone}
                  </a>
                </div>
                <span className="text-xs text-grey">{order.time}</span>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-sm text-secondary font-medium">{order.dish}</span>
                <span
                  className={`text-xs rounded-pill px-2 py-0.5 font-semibold ${
                    order.type === "Subscriber"
                      ? "bg-primary/10 text-primary"
                      : "bg-secondary/10 text-secondary"
                  }`}
                >
                  {order.type}
                </span>
              </div>
              <div className="flex justify-between items-center mt-3">
                <span className="text-xs text-grey">{order.pincode}</span>
                <select
                  value={orderStatuses[i]}
                  onChange={(e) => handleStatusChange(i, e.target.value)}
                  className={`text-xs rounded-standard px-2 py-1 border outline-none font-semibold ${
                    orderStatuses[i] === "Delivered"
                      ? "border-success/30 bg-success/10 text-success"
                      : orderStatuses[i] === "Out for delivery"
                      ? "border-primary/30 bg-primary/10 text-primary"
                      : "border-grey/20 bg-grey/5 text-secondary"
                  }`}
                >
                  {statusOptions.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              {order.notes && (
                <p className="text-xs text-grey mt-2">{order.notes}</p>
              )}
            </div>
          ))}
        </div>

        <button
          onClick={handleMarkAllPacked}
          className="bg-primary text-white px-6 py-2.5 rounded-standard font-semibold text-sm mt-4 hover:opacity-90 transition"
        >
          <Package size={14} className="inline mr-2" />
          Mark all packed
        </button>
      </motion.div>

      {/* Inventory */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-standard shadow-card p-6 mt-6"
      >
        <h2 className="font-heading text-xl font-bold text-secondary mb-4">
          Inventory Check
        </h2>
        <div className="space-y-3">
          {inventory.map((item) => (
            <div
              key={item.dish}
              className="flex justify-between items-center py-2 border-b border-grey/5 last:border-0"
            >
              <span className="text-secondary font-medium">{item.dish}</span>
              <div className="flex items-center gap-2">
                <span className="text-sm text-grey">{item.kits} kits</span>
                {item.low && (
                  <span className="flex items-center gap-1 text-primary text-sm font-semibold">
                    <AlertTriangle size={14} /> Low stock
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Analytics */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white rounded-standard shadow-card p-6 mt-6"
      >
        <h2 className="font-heading text-xl font-bold text-secondary mb-6">
          This Week
        </h2>

        {/* Bar chart */}
        <div className="flex items-end justify-center gap-6 h-48">
          {weeklyData.map((d) => (
            <div key={d.day} className="flex flex-col items-center gap-2">
              <span className="text-xs font-semibold text-secondary">
                {d.kits}
              </span>
              <div
                className="bg-primary rounded-t-lg w-12 transition-all duration-500"
                style={{ height: `${(d.kits / maxKits) * 140}px` }}
              />
              <span className="text-xs text-grey font-medium">{d.day}</span>
            </div>
          ))}
        </div>

        {/* Stats below chart */}
        <div className="grid sm:grid-cols-3 gap-4 mt-8">
          {/* Subscriber vs One-time */}
          <div className="bg-background rounded-standard p-4">
            <p className="text-sm font-semibold text-secondary mb-2">
              Subscriber vs One-time
            </p>
            <div className="h-3 rounded-full overflow-hidden flex">
              <div className="bg-primary h-full" style={{ width: "65%" }} />
              <div className="bg-secondary h-full" style={{ width: "35%" }} />
            </div>
            <div className="flex justify-between mt-2 text-xs text-grey">
              <span>65% Subscriber</span>
              <span>35% One-time</span>
            </div>
          </div>

          {/* Top dish */}
          <div className="bg-background rounded-standard p-4">
            <p className="text-sm font-semibold text-secondary mb-1">
              Top dish
            </p>
            <p className="text-primary font-bold">
              Paneer Butter Masala
            </p>
            <p className="text-xs text-grey mt-1">8 orders this week</p>
          </div>

          {/* Revenue */}
          <div className="bg-background rounded-standard p-4">
            <p className="text-sm font-semibold text-secondary mb-1">
              Revenue
            </p>
            <p className="text-primary font-bold">
              &#8377;4,200 this week
            </p>
            <p className="text-xs text-grey mt-1 flex items-center gap-1">
              vs &#8377;3,800 last week
              <TrendingUp size={12} className="text-success" />
            </p>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
