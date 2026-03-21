"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Download, Package, AlertTriangle } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { Order } from "@/lib/types";

const STATUS_OPTIONS = [
  "received",
  "prepping",
  "packed",
  "out_for_delivery",
  "delivered",
];

function formatStatus(s: string) {
  return s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function getDayLabel(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-IN", { weekday: "short" });
}

type OrderWithDish = Order & { dish?: { name: string }; customer?: { name: string; phone: string } };

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);

  const [todayOrders, setTodayOrders] = useState<OrderWithDish[]>([]);
  const [weekOrders, setWeekOrders] = useState<OrderWithDish[]>([]);
  const [subscriberCount, setSubscriberCount] = useState(0);
  const [loading, setLoading] = useState(false);

  // Check localStorage on mount
  useEffect(() => {
    const session = localStorage.getItem("prepeazy_admin");
    if (session === "authenticated") {
      setAuthenticated(true);
    }
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
    const weekStart = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - 7
    ).toISOString();

    // Today's orders
    const { data: todayData } = await supabase
      .from("orders")
      .select("*, dish:dishes(name), customer:customers(name, phone)")
      .gte("created_at", todayStart)
      .order("created_at", { ascending: false });

    if (todayData) setTodayOrders(todayData as OrderWithDish[]);

    // Week's orders for analytics
    const { data: weekData } = await supabase
      .from("orders")
      .select("*, dish:dishes(name)")
      .gte("created_at", weekStart)
      .order("created_at", { ascending: false });

    if (weekData) setWeekOrders(weekData as OrderWithDish[]);

    // Subscriber count
    const { count } = await supabase
      .from("customers")
      .select("id", { count: "exact" })
      .eq("is_subscriber", true);

    setSubscriberCount(count || 0);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (authenticated) {
      fetchData();
    }
  }, [authenticated, fetchData]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "prepeazy2024") {
      setAuthenticated(true);
      localStorage.setItem("prepeazy_admin", "authenticated");
      setError("");
    } else {
      setError("Incorrect password");
      setShake(true);
      setTimeout(() => setShake(false), 500);
    }
  };

  const handleLogout = () => {
    setAuthenticated(false);
    localStorage.removeItem("prepeazy_admin");
    setPassword("");
  };

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    await supabase.from("orders").update({ status: newStatus }).eq("id", orderId);
    setTodayOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );
  };

  const handleMarkAllPacked = async () => {
    const toUpdate = todayOrders.filter(
      (o) => o.status === "received" || o.status === "prepping"
    );
    for (const order of toUpdate) {
      await supabase.from("orders").update({ status: "packed" }).eq("id", order.id);
    }
    setTodayOrders((prev) =>
      prev.map((o) =>
        o.status === "received" || o.status === "prepping"
          ? { ...o, status: "packed" }
          : o
      )
    );
  };

  const handleExportCSV = () => {
    const headers = [
      "Time",
      "Customer",
      "Phone",
      "Dish",
      "Type",
      "Pincode",
      "Status",
    ];
    const rows = todayOrders.map((o) => [
      new Date(o.created_at).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      o.customer?.name || "—",
      o.customer?.phone || "—",
      o.dish?.name || "—",
      o.order_type,
      "—",
      o.status,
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

  // Stats calculations
  const kitsToPack = todayOrders.filter(
    (o) => o.status === "received" || o.status === "prepping"
  ).length;
  const revenueToday = todayOrders.reduce((sum, o) => sum + (o.price || 0), 0);

  // Inventory: group today's orders by dish
  const inventoryMap = new Map<string, number>();
  todayOrders.forEach((o) => {
    const name = o.dish?.name || "Unknown";
    inventoryMap.set(name, (inventoryMap.get(name) || 0) + 1);
  });
  const inventory = Array.from(inventoryMap.entries())
    .map(([dish, count]) => ({ dish, count }))
    .sort((a, b) => b.count - a.count);

  // Weekly analytics: group by day
  const weekDayMap = new Map<string, number>();
  weekOrders.forEach((o) => {
    const day = getDayLabel(o.created_at);
    weekDayMap.set(day, (weekDayMap.get(day) || 0) + 1);
  });
  const weeklyData = Array.from(weekDayMap.entries()).map(([day, count]) => ({
    day,
    count,
  }));
  const maxWeekly = Math.max(...weeklyData.map((d) => d.count), 1);

  // Subscriber vs one-time split
  const subscriberOrders = weekOrders.filter(
    (o) => o.order_type === "subscriber"
  ).length;
  const totalWeekOrders = weekOrders.length;
  const subscriberPct =
    totalWeekOrders > 0 ? Math.round((subscriberOrders / totalWeekOrders) * 100) : 0;

  // Top dish this week
  const weekDishMap = new Map<string, number>();
  weekOrders.forEach((o) => {
    const name = o.dish?.name || "Unknown";
    weekDishMap.set(name, (weekDishMap.get(name) || 0) + 1);
  });
  let topDish = "—";
  let topDishCount = 0;
  weekDishMap.forEach((count, name) => {
    if (count > topDishCount) {
      topDish = name;
      topDishCount = count;
    }
  });

  const weekRevenue = weekOrders.reduce((sum, o) => sum + (o.price || 0), 0);

  // Login screen
  if (!authenticated) {
    return (
      <section className="max-w-sm mx-auto py-20 px-6">
        <h1 className="font-heading font-black text-5xl text-center mb-8">ADMIN</h1>

        <motion.div
          className="card-brutal p-8"
          animate={shake ? { x: [-10, 10, -10, 10, 0] } : {}}
          transition={{ duration: 0.4 }}
        >
          <form onSubmit={handleLogin}>
            <label className="block font-bold text-xs uppercase tracking-wider mb-2">
              PASSWORD
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="input-brutal"
            />
            {error && (
              <p className="text-red-500 text-sm mt-2 font-bold">{error}</p>
            )}
            <button type="submit" className="btn-primary w-full mt-4">
              LOGIN
            </button>
          </form>
        </motion.div>
      </section>
    );
  }

  // Admin Dashboard
  return (
    <>
      {/* Top bar */}
      <div className="flex justify-between items-center max-w-6xl mx-auto px-6 pt-8">
        <h1 className="font-heading font-black text-3xl">ADMIN PANEL</h1>
        <button
          onClick={handleLogout}
          className="btn-outline text-sm"
        >
          LOG OUT
        </button>
      </div>

      {loading && (
        <div className="max-w-6xl mx-auto px-6 py-4">
          <p className="text-grey font-bold animate-pulse">Loading data...</p>
        </div>
      )}

      {/* Stats */}
      <div className="max-w-6xl mx-auto px-6 py-6 grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "TODAY'S ORDERS", value: String(todayOrders.length) },
          { label: "KITS TO PACK", value: String(kitsToPack) },
          {
            label: "REVENUE TODAY",
            value: `₹${revenueToday.toLocaleString("en-IN")}`,
          },
          { label: "SUBSCRIBERS", value: String(subscriberCount) },
        ].map((stat) => (
          <div key={stat.label} className="card-brutal p-6 text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-grey">
              {stat.label}
            </p>
            <p className="font-heading font-black text-4xl text-primary mt-2">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Orders Table */}
      <div className="card-brutal p-6 mt-6 max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-bold text-xs uppercase tracking-[0.2em] text-grey">
            TODAY&apos;S ORDERS
          </h2>
          <button onClick={handleExportCSV} className="btn-outline text-xs">
            <Download size={14} /> EXPORT CSV
          </button>
        </div>

        {/* Desktop table */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full border-2 border-black">
            <thead>
              <tr className="bg-black text-white">
                <th className="uppercase text-xs tracking-wider p-3 text-left">Time</th>
                <th className="uppercase text-xs tracking-wider p-3 text-left">Customer</th>
                <th className="uppercase text-xs tracking-wider p-3 text-left">Phone</th>
                <th className="uppercase text-xs tracking-wider p-3 text-left">Dish</th>
                <th className="uppercase text-xs tracking-wider p-3 text-left">Type</th>
                <th className="uppercase text-xs tracking-wider p-3 text-left">Pincode</th>
                <th className="uppercase text-xs tracking-wider p-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody>
              {todayOrders.map((order) => (
                <tr key={order.id} className="border-t border-black/10">
                  <td className="p-3 text-sm">
                    {new Date(order.created_at).toLocaleTimeString("en-IN", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>
                  <td className="p-3 text-sm font-medium">
                    {order.customer?.name || "—"}
                  </td>
                  <td className="p-3 text-sm">
                    <a
                      href={`https://wa.me/91${order.customer?.phone || ""}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary underline"
                    >
                      {order.customer?.phone || "—"}
                    </a>
                  </td>
                  <td className="p-3 text-sm">{order.dish?.name || "—"}</td>
                  <td className="p-3">
                    <span
                      className={`badge-brutal text-xs ${
                        order.order_type === "subscriber"
                          ? "bg-primary text-white"
                          : "bg-bg"
                      }`}
                    >
                      {order.order_type === "subscriber" ? "SUB" : "STD"}
                    </span>
                  </td>
                  <td className="p-3 text-sm text-grey">—</td>
                  <td className="p-3">
                    <select
                      value={order.status}
                      onChange={(e) =>
                        handleStatusChange(order.id, e.target.value)
                      }
                      className="input-brutal text-xs py-1 w-auto"
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {formatStatus(s)}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
              {todayOrders.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-grey">
                    No orders today yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="lg:hidden space-y-4">
          {todayOrders.map((order) => (
            <div key={order.id} className="card-brutal p-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-bold text-sm">
                    {order.customer?.name || "—"}
                  </p>
                  <a
                    href={`https://wa.me/91${order.customer?.phone || ""}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-primary underline"
                  >
                    {order.customer?.phone || "—"}
                  </a>
                </div>
                <span className="text-xs text-grey">
                  {new Date(order.created_at).toLocaleTimeString("en-IN", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-sm font-medium">
                  {order.dish?.name || "—"}
                </span>
                <span
                  className={`badge-brutal text-xs ${
                    order.order_type === "subscriber"
                      ? "bg-primary text-white"
                      : "bg-bg"
                  }`}
                >
                  {order.order_type === "subscriber" ? "SUB" : "STD"}
                </span>
              </div>
              <div className="flex justify-between items-center mt-3">
                <span className="text-xs text-grey">₹{order.price}</span>
                <select
                  value={order.status}
                  onChange={(e) =>
                    handleStatusChange(order.id, e.target.value)
                  }
                  className="input-brutal text-xs py-1 w-auto"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {formatStatus(s)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
          {todayOrders.length === 0 && (
            <p className="text-grey text-center py-4">No orders today yet.</p>
          )}
        </div>

        <button onClick={handleMarkAllPacked} className="btn-primary mt-4">
          <Package size={14} className="inline mr-2" />
          MARK ALL PACKED
        </button>
      </div>

      {/* Inventory */}
      <div className="card-brutal p-6 mt-6 max-w-6xl mx-auto">
        <h2 className="font-bold text-xs uppercase tracking-[0.2em] text-grey mb-4">
          INVENTORY
        </h2>
        {inventory.length === 0 ? (
          <p className="text-grey">No orders to show inventory for.</p>
        ) : (
          <div className="space-y-3">
            {inventory.map((item) => (
              <div
                key={item.dish}
                className="flex justify-between items-center py-2 border-b border-black/10 last:border-0"
              >
                <span className="font-medium">{item.dish}</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-grey">
                    {item.count} order{item.count !== 1 ? "s" : ""}
                  </span>
                  {item.count <= 2 && (
                    <span className="badge-brutal bg-primary text-white text-xs">
                      <AlertTriangle size={12} className="inline mr-1" />
                      LOW STOCK
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Analytics */}
      <div className="card-brutal p-6 mt-6 max-w-6xl mx-auto mb-12">
        <h2 className="font-bold text-xs uppercase tracking-[0.2em] text-grey mb-6">
          THIS WEEK
        </h2>

        {/* Bar chart */}
        {weeklyData.length > 0 ? (
          <div className="flex items-end justify-center gap-6 h-48">
            {weeklyData.map((d) => (
              <div key={d.day} className="flex flex-col items-center gap-2">
                <span className="text-xs font-bold">{d.count}</span>
                <div
                  className="bg-primary w-12 transition-all duration-500"
                  style={{
                    height: `${Math.max((d.count / maxWeekly) * 140, 20)}px`,
                    minHeight: "20px",
                  }}
                />
                <span className="text-xs text-grey font-medium">{d.day}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-grey text-center py-8">No data this week yet.</p>
        )}

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4 mt-6">
          {/* Subscriber vs one-time */}
          <div className="card-brutal p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-grey mb-2">
              SUB VS ONE-TIME
            </p>
            <div className="h-4 border-2 border-black flex overflow-hidden">
              <div
                className="bg-primary h-full"
                style={{ width: `${subscriberPct}%` }}
              />
              <div
                className="bg-secondary h-full"
                style={{ width: `${100 - subscriberPct}%` }}
              />
            </div>
            <div className="flex justify-between mt-2 text-xs text-grey">
              <span>{subscriberPct}% Sub</span>
              <span>{100 - subscriberPct}% One-time</span>
            </div>
          </div>

          {/* Top dish */}
          <div className="card-brutal p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-grey mb-1">
              TOP DISH
            </p>
            <p className="font-heading font-bold text-primary">{topDish}</p>
            {topDishCount > 0 && (
              <p className="text-xs text-grey mt-1">
                {topDishCount} orders this week
              </p>
            )}
          </div>

          {/* Revenue */}
          <div className="card-brutal p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-grey mb-1">
              REVENUE
            </p>
            <p className="font-heading font-bold text-primary">
              ₹{weekRevenue.toLocaleString("en-IN")}
            </p>
            <p className="text-xs text-grey mt-1">this week</p>
          </div>
        </div>
      </div>
    </>
  );
}
