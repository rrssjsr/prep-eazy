"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Download,
  Package,
  Search,
  Plus,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronUp,
  Users,
  ShoppingBag,
  BarChart3,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { getTier } from "@/lib/tiers";
import type { Order, Dish, Customer } from "@/lib/types";

const STATUS_OPTIONS = [
  "received",
  "prepping",
  "packed",
  "out_for_delivery",
  "delivered",
];

const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

function formatStatus(s: string) {
  return s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

type OrderWithDish = Order & {
  dish?: { name: string };
  customer?: { name: string; phone: string };
};

type TabKey = "orders" | "menu" | "customers" | "analytics";

const EMPTY_DISH: Partial<Dish> = {
  name: "",
  slug: "",
  day_of_week: "Monday",
  description: "",
  cook_time_mins: 30,
  calories: 0,
  protein_g: 0,
  carbs_g: 0,
  fat_g: 0,
  fibre_g: 0,
  base_price: 120,
  premium_price: 180,
  is_premium: false,
  cuisine: "Indian",
  difficulty: "Easy",
  ingredients: [],
  allergens: [],
  is_available: true,
};

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>("orders");

  // Orders state
  const [todayOrders, setTodayOrders] = useState<OrderWithDish[]>([]);
  const [subscriberCount, setSubscriberCount] = useState(0);
  const [loading, setLoading] = useState(false);

  // Menu state
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [showDishModal, setShowDishModal] = useState(false);
  const [editingDish, setEditingDish] = useState<Partial<Dish> | null>(null);
  const [dishForm, setDishForm] = useState<Partial<Dish>>(EMPTY_DISH);
  const [ingredientsText, setIngredientsText] = useState("");
  const [allergensText, setAllergensText] = useState("");

  // Customers state
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [customerSearch, setCustomerSearch] = useState("");
  const [expandedCustomer, setExpandedCustomer] = useState<string | null>(null);
  const [customerOrders, setCustomerOrders] = useState<
    Record<string, OrderWithDish[]>
  >({});
  const [pointsInput, setPointsInput] = useState<Record<string, number>>({});

  // Analytics state
  const [analyticsPeriod, setAnalyticsPeriod] = useState<
    "today" | "week" | "month"
  >("today");
  const [allOrders, setAllOrders] = useState<OrderWithDish[]>([]);

  useEffect(() => {
    const session = localStorage.getItem("prepeazy_admin");
    if (session === "authenticated") {
      setAuthenticated(true);
    }
  }, []);

  const fetchOrders = useCallback(async () => {
    const now = new Date();
    const todayStart = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    ).toISOString();

    const { data: todayData } = await supabase
      .from("orders")
      .select("*, dish:dishes(name), customer:customers(name, phone)")
      .gte("created_at", todayStart)
      .order("created_at", { ascending: false });

    if (todayData) setTodayOrders(todayData as OrderWithDish[]);

    const { count } = await supabase
      .from("customers")
      .select("id", { count: "exact" })
      .eq("is_subscriber", true);

    setSubscriberCount(count || 0);
  }, []);

  const fetchDishes = useCallback(async () => {
    const { data } = await supabase.from("dishes").select("*");
    if (data) setDishes(data as Dish[]);
  }, []);

  const fetchCustomers = useCallback(async () => {
    const { data } = await supabase
      .from("customers")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setCustomers(data as Customer[]);
  }, []);

  const fetchAllOrders = useCallback(async () => {
    const now = new Date();
    const monthStart = new Date(
      now.getFullYear(),
      now.getMonth(),
      1
    ).toISOString();

    const { data } = await supabase
      .from("orders")
      .select("*, dish:dishes(name), customer:customers(name, phone)")
      .gte("created_at", monthStart)
      .order("created_at", { ascending: false });

    if (data) setAllOrders(data as OrderWithDish[]);
  }, []);

  useEffect(() => {
    if (authenticated) {
      setLoading(true);
      Promise.all([
        fetchOrders(),
        fetchDishes(),
        fetchCustomers(),
        fetchAllOrders(),
      ]).finally(() => setLoading(false));
    }
  }, [authenticated, fetchOrders, fetchDishes, fetchCustomers, fetchAllOrders]);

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
    await supabase
      .from("orders")
      .update({ status: newStatus })
      .eq("id", orderId);
    setTodayOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );
  };

  const handleMarkAllPacked = async () => {
    const toUpdate = todayOrders.filter(
      (o) => o.status === "received" || o.status === "prepping"
    );
    for (const order of toUpdate) {
      await supabase
        .from("orders")
        .update({ status: "packed" })
        .eq("id", order.id);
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
      "Premium Upgrade",
      "Dal Chawal Add-on",
      "Extra Roti",
      "Amount",
      "Payment Method",
      "Payment Status",
      "Status",
    ];
    const rows = todayOrders.map((o) => [
      new Date(o.created_at).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      o.customer_name || o.customer?.name || "—",
      o.customer_phone || o.customer?.phone || "—",
      o.dish?.name || "—",
      o.premium_upgrade ? "Yes" : "No",
      o.dal_chawal_addon ? "Yes" : "No",
      o.extra_roti ? "Yes" : "No",
      `₹${o.total_price}`,
      o.payment_method,
      o.payment_status,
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

  // Dish CRUD
  const openAddDish = () => {
    setEditingDish(null);
    setDishForm({ ...EMPTY_DISH });
    setIngredientsText("");
    setAllergensText("");
    setShowDishModal(true);
  };

  const openEditDish = (dish: Dish) => {
    setEditingDish(dish);
    setDishForm({ ...dish });
    setIngredientsText(dish.ingredients?.join(", ") || "");
    setAllergensText(dish.allergens?.join(", ") || "");
    setShowDishModal(true);
  };

  const handleSaveDish = async () => {
    const slug =
      dishForm.slug ||
      (dishForm.name || "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

    const dishData = {
      ...dishForm,
      slug,
      ingredients: ingredientsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      allergens: allergensText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };

    if (editingDish?.id) {
      await supabase.from("dishes").update(dishData).eq("id", editingDish.id);
    } else {
      await supabase.from("dishes").insert(dishData);
    }

    setShowDishModal(false);
    fetchDishes();
  };

  const handleDeleteDish = async (id: string) => {
    if (!confirm("Are you sure you want to delete this dish?")) return;
    await supabase.from("dishes").delete().eq("id", id);
    fetchDishes();
  };

  const handleToggleAvailability = async (
    id: string,
    currentValue: boolean
  ) => {
    await supabase
      .from("dishes")
      .update({ is_available: !currentValue })
      .eq("id", id);
    setDishes((prev) =>
      prev.map((d) =>
        d.id === id ? { ...d, is_available: !currentValue } : d
      )
    );
  };

  // Customer points
  const handleAdjustPoints = async (
    customerId: string,
    amount: number,
    action: "add" | "subtract"
  ) => {
    const customer = customers.find((c) => c.id === customerId);
    if (!customer) return;
    const newPoints =
      action === "add"
        ? customer.ladle_points + amount
        : Math.max(0, customer.ladle_points - amount);

    await supabase
      .from("customers")
      .update({ ladle_points: newPoints })
      .eq("id", customerId);
    setCustomers((prev) =>
      prev.map((c) =>
        c.id === customerId ? { ...c, ladle_points: newPoints } : c
      )
    );
    setPointsInput((prev) => ({ ...prev, [customerId]: 0 }));
  };

  const fetchCustomerOrders = async (customerId: string) => {
    const { data } = await supabase
      .from("orders")
      .select("*, dish:dishes(name)")
      .eq("customer_id", customerId)
      .order("created_at", { ascending: false });
    if (data) {
      setCustomerOrders((prev) => ({
        ...prev,
        [customerId]: data as OrderWithDish[],
      }));
    }
  };

  const toggleCustomerExpand = (customerId: string) => {
    if (expandedCustomer === customerId) {
      setExpandedCustomer(null);
    } else {
      setExpandedCustomer(customerId);
      if (!customerOrders[customerId]) {
        fetchCustomerOrders(customerId);
      }
    }
  };

  // Stats calculations
  const kitsToPack = todayOrders.filter(
    (o) => o.status === "received" || o.status === "prepping"
  ).length;
  const revenueToday = todayOrders.reduce(
    (sum, o) => sum + (o.total_price || 0),
    0
  );

  // Analytics calculations
  const getFilteredOrders = () => {
    const now = new Date();
    if (analyticsPeriod === "today") {
      const todayStart = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate()
      );
      return allOrders.filter(
        (o) => new Date(o.created_at) >= todayStart
      );
    } else if (analyticsPeriod === "week") {
      const weekStart = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() - 7
      );
      return allOrders.filter(
        (o) => new Date(o.created_at) >= weekStart
      );
    }
    return allOrders;
  };

  const filteredOrders = getFilteredOrders();
  const periodRevenue = filteredOrders.reduce(
    (sum, o) => sum + (o.total_price || 0),
    0
  );

  // Last 7 days bar chart
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d;
  });

  const dailyCounts = last7Days.map((day) => {
    const dayStart = new Date(
      day.getFullYear(),
      day.getMonth(),
      day.getDate()
    );
    const dayEnd = new Date(
      day.getFullYear(),
      day.getMonth(),
      day.getDate() + 1
    );
    const count = allOrders.filter((o) => {
      const d = new Date(o.created_at);
      return d >= dayStart && d < dayEnd;
    }).length;
    return {
      day: day.toLocaleDateString("en-IN", { weekday: "short" }),
      count,
    };
  });
  const maxDailyCount = Math.max(...dailyCounts.map((d) => d.count), 1);

  // Analytics stats
  const subscriberOrders = filteredOrders.filter(
    (o) => o.order_type === "subscriber"
  ).length;
  const subscriberPct =
    filteredOrders.length > 0
      ? Math.round((subscriberOrders / filteredOrders.length) * 100)
      : 0;

  const dishCountMap = new Map<string, number>();
  filteredOrders.forEach((o) => {
    const name = o.dish?.name || "Unknown";
    dishCountMap.set(name, (dishCountMap.get(name) || 0) + 1);
  });
  let topDish = "—";
  let topDishCount = 0;
  dishCountMap.forEach((count, name) => {
    if (count > topDishCount) {
      topDish = name;
      topDishCount = count;
    }
  });

  const onlineOrders = filteredOrders.filter(
    (o) => o.payment_method === "online"
  ).length;
  const onlinePct =
    filteredOrders.length > 0
      ? Math.round((onlineOrders / filteredOrders.length) * 100)
      : 0;

  const avgOrderValue =
    filteredOrders.length > 0
      ? Math.round(periodRevenue / filteredOrders.length)
      : 0;

  const customerOrderCounts = new Map<string, number>();
  filteredOrders.forEach((o) => {
    const cid = o.customer_id || o.customer_phone;
    if (cid) customerOrderCounts.set(cid, (customerOrderCounts.get(cid) || 0) + 1);
  });
  const repeatCustomers = Array.from(customerOrderCounts.values()).filter(
    (c) => c > 1
  ).length;
  const totalUniqueCustomers = customerOrderCounts.size;
  const repeatRate =
    totalUniqueCustomers > 0
      ? Math.round((repeatCustomers / totalUniqueCustomers) * 100)
      : 0;

  // Customer filtering
  const filteredCustomers = customers.filter((c) => {
    if (!customerSearch) return true;
    const q = customerSearch.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) || c.phone.toLowerCase().includes(q)
    );
  });

  // Customer order count from allOrders
  const customerOrderCountMap = new Map<string, number>();
  allOrders.forEach((o) => {
    if (o.customer_id) {
      customerOrderCountMap.set(
        o.customer_id,
        (customerOrderCountMap.get(o.customer_id) || 0) + 1
      );
    }
  });

  // Login screen
  if (!authenticated) {
    return (
      <section className="max-w-sm mx-auto py-20 px-6">
        <h1 className="font-heading font-black text-5xl text-center mb-8">
          ADMIN
        </h1>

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

  // Tab config
  const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: "orders", label: "ORDERS", icon: <ShoppingBag size={14} /> },
    { key: "menu", label: "MENU", icon: <UtensilsCrossed size={14} /> },
    { key: "customers", label: "CUSTOMERS", icon: <Users size={14} /> },
    { key: "analytics", label: "ANALYTICS", icon: <BarChart3 size={14} /> },
  ];

  return (
    <>
      {/* Top bar */}
      <div className="flex justify-between items-center max-w-6xl mx-auto px-6 pt-8">
        <h1 className="font-heading font-black text-3xl">ADMIN PANEL</h1>
        <button onClick={handleLogout} className="btn-outline text-xs">
          LOG OUT
        </button>
      </div>

      {/* Tab Navigation */}
      <div className="max-w-6xl mx-auto px-6 pt-6">
        <div className="flex gap-2 flex-wrap">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`badge-brutal px-4 py-2 text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-colors ${
                activeTab === tab.key
                  ? "bg-primary text-white border-2 border-black"
                  : "bg-white border-2 border-black hover:bg-gray-100"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="max-w-6xl mx-auto px-6 py-4">
          <p className="text-grey font-bold animate-pulse">Loading data...</p>
        </div>
      )}

      {/* ==================== ORDERS TAB ==================== */}
      {activeTab === "orders" && (
        <div className="max-w-6xl mx-auto px-6 pb-12">
          {/* Stats row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-6">
            {[
              {
                label: "TODAY'S ORDERS",
                value: String(todayOrders.length),
              },
              { label: "KITS TO PACK", value: String(kitsToPack) },
              {
                label: "REVENUE TODAY",
                value: `₹${revenueToday.toLocaleString("en-IN")}`,
              },
              {
                label: "ACTIVE SUBSCRIBERS",
                value: String(subscriberCount),
              },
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

          {/* Orders table */}
          <div className="card-brutal p-6 mt-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-xs uppercase tracking-[0.2em] text-grey">
                TODAY&apos;S ORDERS
              </h2>
              <button onClick={handleExportCSV} className="btn-outline text-xs">
                <Download size={14} className="inline mr-1" /> EXPORT CSV
              </button>
            </div>

            {/* Desktop table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full border-2 border-black">
                <thead>
                  <tr className="bg-black text-white">
                    <th className="uppercase text-xs tracking-wider p-3 text-left">
                      Time
                    </th>
                    <th className="uppercase text-xs tracking-wider p-3 text-left">
                      Customer
                    </th>
                    <th className="uppercase text-xs tracking-wider p-3 text-left">
                      Phone
                    </th>
                    <th className="uppercase text-xs tracking-wider p-3 text-left">
                      Dish
                    </th>
                    <th className="uppercase text-xs tracking-wider p-3 text-left">
                      Add-ons
                    </th>
                    <th className="uppercase text-xs tracking-wider p-3 text-left">
                      Amount
                    </th>
                    <th className="uppercase text-xs tracking-wider p-3 text-left">
                      Payment
                    </th>
                    <th className="uppercase text-xs tracking-wider p-3 text-left">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {todayOrders.map((order) => (
                    <tr key={order.id} className="border-t border-black/10">
                      <td className="p-3 text-sm">
                        {new Date(order.created_at).toLocaleTimeString(
                          "en-IN",
                          {
                            hour: "2-digit",
                            minute: "2-digit",
                          }
                        )}
                      </td>
                      <td className="p-3 text-sm font-medium">
                        {order.customer_name || order.customer?.name || "—"}
                      </td>
                      <td className="p-3 text-sm">
                        <a
                          href={`https://wa.me/91${order.customer_phone || order.customer?.phone || ""}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary underline"
                        >
                          {order.customer_phone ||
                            order.customer?.phone ||
                            "—"}
                        </a>
                      </td>
                      <td className="p-3 text-sm">
                        {order.dish?.name || "—"}
                      </td>
                      <td className="p-3">
                        <div className="flex flex-wrap gap-1">
                          {order.premium_upgrade && (
                            <span className="badge-brutal text-xs bg-primary text-white">
                              PREMIUM
                            </span>
                          )}
                          {order.dal_chawal_addon && (
                            <span className="badge-brutal text-xs bg-secondary">
                              DAL-CHAWAL
                            </span>
                          )}
                          {order.extra_roti && (
                            <span className="badge-brutal text-xs bg-secondary">
                              ROTI
                            </span>
                          )}
                          {!order.premium_upgrade &&
                            !order.dal_chawal_addon &&
                            !order.extra_roti && (
                              <span className="text-xs text-grey">—</span>
                            )}
                        </div>
                      </td>
                      <td className="p-3 text-sm font-bold">
                        ₹{order.total_price}
                      </td>
                      <td className="p-3">
                        <div className="flex flex-col gap-1">
                          <span
                            className={`badge-brutal text-xs ${
                              order.payment_method === "online"
                                ? "bg-green-100"
                                : "bg-yellow-100"
                            }`}
                          >
                            {order.payment_method === "online"
                              ? "ONLINE"
                              : "COD"}
                          </span>
                          <span
                            className={`badge-brutal text-xs ${
                              order.payment_status === "paid"
                                ? "bg-green-200"
                                : "bg-red-100"
                            }`}
                          >
                            {order.payment_status === "paid"
                              ? "PAID"
                              : "PENDING"}
                          </span>
                        </div>
                      </td>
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
                      <td colSpan={8} className="p-6 text-center text-grey">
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
                        {order.customer_name || order.customer?.name || "—"}
                      </p>
                      <a
                        href={`https://wa.me/91${order.customer_phone || order.customer?.phone || ""}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-primary underline"
                      >
                        {order.customer_phone ||
                          order.customer?.phone ||
                          "—"}
                      </a>
                    </div>
                    <span className="text-xs text-grey">
                      {new Date(order.created_at).toLocaleTimeString("en-IN", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    <span className="text-sm font-medium">
                      {order.dish?.name || "—"}
                    </span>
                    {order.premium_upgrade && (
                      <span className="badge-brutal text-xs bg-primary text-white">
                        PREMIUM
                      </span>
                    )}
                    {order.dal_chawal_addon && (
                      <span className="badge-brutal text-xs bg-secondary">
                        DAL-CHAWAL
                      </span>
                    )}
                    {order.extra_roti && (
                      <span className="badge-brutal text-xs bg-secondary">
                        ROTI
                      </span>
                    )}
                  </div>
                  <div className="flex justify-between items-center mt-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold">
                        ₹{order.total_price}
                      </span>
                      <span
                        className={`badge-brutal text-xs ${
                          order.payment_method === "online"
                            ? "bg-green-100"
                            : "bg-yellow-100"
                        }`}
                      >
                        {order.payment_method === "online" ? "ONLINE" : "COD"}
                      </span>
                    </div>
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
                <p className="text-grey text-center py-4">
                  No orders today yet.
                </p>
              )}
            </div>

            <button onClick={handleMarkAllPacked} className="btn-primary mt-4">
              <Package size={14} className="inline mr-2" />
              MARK ALL PACKED
            </button>
          </div>
        </div>
      )}

      {/* ==================== MENU TAB ==================== */}
      {activeTab === "menu" && (
        <div className="max-w-6xl mx-auto px-6 py-6 pb-12">
          <div className="card-brutal p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-bold text-xs uppercase tracking-[0.2em] text-grey">
                MANAGE MENU
              </h2>
              <button onClick={openAddDish} className="btn-primary text-xs">
                <Plus size={14} className="inline mr-1" /> ADD DISH
              </button>
            </div>

            <div className="space-y-0">
              {dishes.map((dish) => (
                <div
                  key={dish.id}
                  className="flex justify-between items-center py-3 border-b border-black/10 last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <div>
                      <span className="font-medium">{dish.name}</span>
                      <span className="badge-brutal text-xs ml-2 bg-gray-100">
                        {dish.day_of_week}
                      </span>
                      <span className="text-sm text-grey ml-2">
                        ₹{dish.base_price}
                        {dish.is_premium && ` / ₹${dish.premium_price}`}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() =>
                        handleToggleAvailability(dish.id, dish.is_available)
                      }
                      className={`badge-brutal text-xs cursor-pointer ${
                        dish.is_available
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {dish.is_available ? "Available" : "Unavailable"}
                    </button>
                    <button
                      onClick={() => openEditDish(dish)}
                      className="btn-outline text-xs"
                    >
                      <Pencil size={12} className="inline mr-1" /> EDIT
                    </button>
                    <button
                      onClick={() => handleDeleteDish(dish.id)}
                      className="text-red-500 text-xs font-bold uppercase tracking-wider hover:text-red-700 border-2 border-red-300 px-3 py-1"
                    >
                      <Trash2 size={12} className="inline mr-1" /> DELETE
                    </button>
                  </div>
                </div>
              ))}
              {dishes.length === 0 && (
                <p className="text-grey text-center py-6">
                  No dishes added yet.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Dish Modal */}
      {showDishModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="card-brutal max-w-lg w-full p-6 bg-white max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-heading font-bold text-xl">
                {editingDish ? "EDIT DISH" : "ADD DISH"}
              </h2>
              <button
                onClick={() => setShowDishModal(false)}
                className="text-grey hover:text-black"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block font-bold text-xs uppercase tracking-wider mb-1">
                  Name
                </label>
                <input
                  className="input-brutal"
                  value={dishForm.name || ""}
                  onChange={(e) => {
                    const name = e.target.value;
                    const slug = name
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, "-")
                      .replace(/(^-|-$)/g, "");
                    setDishForm((prev) => ({ ...prev, name, slug }));
                  }}
                  placeholder="Dish name"
                />
              </div>

              <div>
                <label className="block font-bold text-xs uppercase tracking-wider mb-1">
                  Slug
                </label>
                <input
                  className="input-brutal"
                  value={dishForm.slug || ""}
                  onChange={(e) =>
                    setDishForm((prev) => ({ ...prev, slug: e.target.value }))
                  }
                  placeholder="auto-generated-slug"
                />
              </div>

              <div>
                <label className="block font-bold text-xs uppercase tracking-wider mb-1">
                  Day of Week
                </label>
                <select
                  className="input-brutal"
                  value={dishForm.day_of_week || "Monday"}
                  onChange={(e) =>
                    setDishForm((prev) => ({
                      ...prev,
                      day_of_week: e.target.value,
                    }))
                  }
                >
                  {DAYS_OF_WEEK.map((day) => (
                    <option key={day} value={day}>
                      {day}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-xs uppercase tracking-wider mb-1">
                  Description
                </label>
                <textarea
                  className="input-brutal min-h-[80px]"
                  value={dishForm.description || ""}
                  onChange={(e) =>
                    setDishForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Dish description"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-xs uppercase tracking-wider mb-1">
                    Cook Time
                  </label>
                  <input
                    className="input-brutal"
                    type="number"
                    value={dishForm.cook_time_mins || 0}
                    onChange={(e) =>
                      setDishForm((prev) => ({
                        ...prev,
                        cook_time_mins: Number(e.target.value),
                      }))
                    }
                  />
                </div>
                <div>
                  <label className="block font-bold text-xs uppercase tracking-wider mb-1">
                    Calories
                  </label>
                  <input
                    className="input-brutal"
                    type="number"
                    value={dishForm.calories || 0}
                    onChange={(e) =>
                      setDishForm((prev) => ({
                        ...prev,
                        calories: Number(e.target.value),
                      }))
                    }
                  />
                </div>
                <div>
                  <label className="block font-bold text-xs uppercase tracking-wider mb-1">
                    Protein
                  </label>
                  <input
                    className="input-brutal"
                    type="number"
                    value={dishForm.protein_g || 0}
                    onChange={(e) =>
                      setDishForm((prev) => ({
                        ...prev,
                        protein_g: Number(e.target.value),
                      }))
                    }
                  />
                </div>
                <div>
                  <label className="block font-bold text-xs uppercase tracking-wider mb-1">
                    Carbs
                  </label>
                  <input
                    className="input-brutal"
                    type="number"
                    value={dishForm.carbs_g || 0}
                    onChange={(e) =>
                      setDishForm((prev) => ({
                        ...prev,
                        carbs_g: Number(e.target.value),
                      }))
                    }
                  />
                </div>
                <div>
                  <label className="block font-bold text-xs uppercase tracking-wider mb-1">
                    Fat
                  </label>
                  <input
                    className="input-brutal"
                    type="number"
                    value={dishForm.fat_g || 0}
                    onChange={(e) =>
                      setDishForm((prev) => ({
                        ...prev,
                        fat_g: Number(e.target.value),
                      }))
                    }
                  />
                </div>
                <div>
                  <label className="block font-bold text-xs uppercase tracking-wider mb-1">
                    Fibre
                  </label>
                  <input
                    className="input-brutal"
                    type="number"
                    value={dishForm.fibre_g || 0}
                    onChange={(e) =>
                      setDishForm((prev) => ({
                        ...prev,
                        fibre_g: Number(e.target.value),
                      }))
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-xs uppercase tracking-wider mb-1">
                    Base Price
                  </label>
                  <input
                    className="input-brutal"
                    type="number"
                    value={dishForm.base_price || 120}
                    onChange={(e) =>
                      setDishForm((prev) => ({
                        ...prev,
                        base_price: Number(e.target.value),
                      }))
                    }
                  />
                </div>
                <div>
                  <label className="block font-bold text-xs uppercase tracking-wider mb-1">
                    Premium Price
                  </label>
                  <input
                    className="input-brutal"
                    type="number"
                    value={dishForm.premium_price || 180}
                    onChange={(e) =>
                      setDishForm((prev) => ({
                        ...prev,
                        premium_price: Number(e.target.value),
                      }))
                    }
                  />
                </div>
              </div>

              <div className="flex items-center gap-3">
                <label className="font-bold text-xs uppercase tracking-wider">
                  Is Premium
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setDishForm((prev) => ({
                      ...prev,
                      is_premium: !prev.is_premium,
                    }))
                  }
                  className={`w-12 h-6 border-2 border-black relative transition-colors ${
                    dishForm.is_premium ? "bg-primary" : "bg-gray-200"
                  }`}
                >
                  <div
                    className={`w-4 h-4 bg-white border-2 border-black absolute top-0.5 transition-all ${
                      dishForm.is_premium ? "left-5" : "left-0.5"
                    }`}
                  />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-xs uppercase tracking-wider mb-1">
                    Cuisine
                  </label>
                  <select
                    className="input-brutal"
                    value={dishForm.cuisine || "Indian"}
                    onChange={(e) =>
                      setDishForm((prev) => ({
                        ...prev,
                        cuisine: e.target.value,
                      }))
                    }
                  >
                    <option value="Indian">Indian</option>
                    <option value="South Indian">South Indian</option>
                    <option value="Chinese">Chinese</option>
                    <option value="Italian">Italian</option>
                    <option value="Continental">Continental</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-xs uppercase tracking-wider mb-1">
                    Difficulty
                  </label>
                  <select
                    className="input-brutal"
                    value={dishForm.difficulty || "Easy"}
                    onChange={(e) =>
                      setDishForm((prev) => ({
                        ...prev,
                        difficulty: e.target.value,
                      }))
                    }
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-xs uppercase tracking-wider mb-1">
                  Ingredients (comma-separated)
                </label>
                <textarea
                  className="input-brutal min-h-[60px]"
                  value={ingredientsText}
                  onChange={(e) => setIngredientsText(e.target.value)}
                  placeholder="Rice, Dal, Ghee, Spices"
                />
              </div>

              <div>
                <label className="block font-bold text-xs uppercase tracking-wider mb-1">
                  Allergens (comma-separated)
                </label>
                <textarea
                  className="input-brutal min-h-[60px]"
                  value={allergensText}
                  onChange={(e) => setAllergensText(e.target.value)}
                  placeholder="Dairy, Nuts, Gluten"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button onClick={handleSaveDish} className="btn-primary flex-1">
                  SAVE
                </button>
                <button
                  onClick={() => setShowDishModal(false)}
                  className="btn-outline flex-1"
                >
                  CANCEL
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== CUSTOMERS TAB ==================== */}
      {activeTab === "customers" && (
        <div className="max-w-6xl mx-auto px-6 py-6 pb-12">
          <div className="card-brutal p-6">
            <h2 className="font-bold text-xs uppercase tracking-[0.2em] text-grey mb-4">
              CUSTOMERS
            </h2>

            <div className="relative mb-4">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-grey"
              />
              <input
                className="input-brutal pl-10"
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                placeholder="Search by name or phone..."
              />
            </div>

            {/* Desktop table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full border-2 border-black">
                <thead>
                  <tr className="bg-black text-white">
                    <th className="uppercase text-xs tracking-wider p-3 text-left">
                      Name
                    </th>
                    <th className="uppercase text-xs tracking-wider p-3 text-left">
                      Phone
                    </th>
                    <th className="uppercase text-xs tracking-wider p-3 text-left">
                      Email
                    </th>
                    <th className="uppercase text-xs tracking-wider p-3 text-left">
                      Points
                    </th>
                    <th className="uppercase text-xs tracking-wider p-3 text-left">
                      Tier
                    </th>
                    <th className="uppercase text-xs tracking-wider p-3 text-left">
                      Orders
                    </th>
                    <th className="uppercase text-xs tracking-wider p-3 text-left">
                      Subscriber
                    </th>
                    <th className="uppercase text-xs tracking-wider p-3 text-left"></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCustomers.map((customer) => {
                    const tier = getTier(customer.ladle_points);
                    const isExpanded = expandedCustomer === customer.id;
                    return (
                      <>
                        <tr
                          key={customer.id}
                          className="border-t border-black/10 cursor-pointer hover:bg-gray-50"
                          onClick={() => toggleCustomerExpand(customer.id)}
                        >
                          <td className="p-3 text-sm font-medium">
                            {customer.name}
                          </td>
                          <td className="p-3 text-sm">
                            <a
                              href={`https://wa.me/91${customer.phone}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary underline"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {customer.phone}
                            </a>
                          </td>
                          <td className="p-3 text-sm text-grey">
                            {customer.email || "—"}
                          </td>
                          <td className="p-3 text-sm font-bold">
                            {customer.ladle_points}
                          </td>
                          <td className="p-3">
                            <span
                              className="badge-brutal text-xs"
                              style={{
                                backgroundColor: tier.color + "20",
                                color: tier.color,
                                borderColor: tier.color,
                              }}
                            >
                              {tier.icon} {tier.name}
                            </span>
                          </td>
                          <td className="p-3 text-sm">
                            {customerOrderCountMap.get(customer.id) || 0}
                          </td>
                          <td className="p-3">
                            <span
                              className={`badge-brutal text-xs ${
                                customer.is_subscriber
                                  ? "bg-primary text-white"
                                  : "bg-gray-100"
                              }`}
                            >
                              {customer.is_subscriber ? "YES" : "NO"}
                            </span>
                          </td>
                          <td className="p-3">
                            {isExpanded ? (
                              <ChevronUp size={16} />
                            ) : (
                              <ChevronDown size={16} />
                            )}
                          </td>
                        </tr>
                        {isExpanded && (
                          <tr key={`${customer.id}-expanded`}>
                            <td colSpan={8} className="p-4 bg-gray-50">
                              <div className="grid md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <p className="text-xs font-bold uppercase tracking-wider text-grey">
                                    Details
                                  </p>
                                  <p className="text-sm">
                                    <span className="font-bold">Address:</span>{" "}
                                    {customer.address || "—"}
                                  </p>
                                  <p className="text-sm">
                                    <span className="font-bold">Pincode:</span>{" "}
                                    {customer.pincode || "—"}
                                  </p>
                                  <p className="text-sm">
                                    <span className="font-bold">
                                      Referral Code:
                                    </span>{" "}
                                    {customer.referral_code}
                                  </p>
                                  <p className="text-sm">
                                    <span className="font-bold">
                                      Referred By:
                                    </span>{" "}
                                    {customer.referred_by || "—"}
                                  </p>
                                  <p className="text-sm">
                                    <span className="font-bold">
                                      Birthday Month:
                                    </span>{" "}
                                    {customer.birthday_month
                                      ? new Date(
                                          2000,
                                          customer.birthday_month - 1
                                        ).toLocaleDateString("en-IN", {
                                          month: "long",
                                        })
                                      : "—"}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-xs font-bold uppercase tracking-wider text-grey mb-2">
                                    Adjust Points
                                  </p>
                                  <div className="flex items-center gap-2">
                                    <input
                                      className="input-brutal w-24"
                                      type="number"
                                      min={0}
                                      value={pointsInput[customer.id] || 0}
                                      onChange={(e) =>
                                        setPointsInput((prev) => ({
                                          ...prev,
                                          [customer.id]: Number(e.target.value),
                                        }))
                                      }
                                      onClick={(e) => e.stopPropagation()}
                                    />
                                    <button
                                      className="btn-primary text-xs"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleAdjustPoints(
                                          customer.id,
                                          pointsInput[customer.id] || 0,
                                          "add"
                                        );
                                      }}
                                    >
                                      ADD
                                    </button>
                                    <button
                                      className="btn-outline text-xs"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleAdjustPoints(
                                          customer.id,
                                          pointsInput[customer.id] || 0,
                                          "subtract"
                                        );
                                      }}
                                    >
                                      SUBTRACT
                                    </button>
                                  </div>
                                </div>
                              </div>

                              {/* Order History */}
                              <div className="mt-4">
                                <p className="text-xs font-bold uppercase tracking-wider text-grey mb-2">
                                  Order History
                                </p>
                                {customerOrders[customer.id] ? (
                                  customerOrders[customer.id].length > 0 ? (
                                    <div className="space-y-2">
                                      {customerOrders[customer.id].map(
                                        (order) => (
                                          <div
                                            key={order.id}
                                            className="flex justify-between items-center py-2 border-b border-black/10 last:border-0 text-sm"
                                          >
                                            <div>
                                              <span className="font-medium">
                                                {order.dish?.name || "—"}
                                              </span>
                                              <span className="text-grey ml-2">
                                                {new Date(
                                                  order.created_at
                                                ).toLocaleDateString("en-IN")}
                                              </span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                              <span className="font-bold">
                                                ₹{order.total_price}
                                              </span>
                                              <span
                                                className={`badge-brutal text-xs ${
                                                  order.status === "delivered"
                                                    ? "bg-green-100"
                                                    : "bg-yellow-100"
                                                }`}
                                              >
                                                {formatStatus(order.status)}
                                              </span>
                                            </div>
                                          </div>
                                        )
                                      )}
                                    </div>
                                  ) : (
                                    <p className="text-sm text-grey">
                                      No orders yet.
                                    </p>
                                  )
                                ) : (
                                  <p className="text-sm text-grey animate-pulse">
                                    Loading orders...
                                  </p>
                                )}
                              </div>
                            </td>
                          </tr>
                        )}
                      </>
                    );
                  })}
                  {filteredCustomers.length === 0 && (
                    <tr>
                      <td colSpan={8} className="p-6 text-center text-grey">
                        No customers found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="lg:hidden space-y-4">
              {filteredCustomers.map((customer) => {
                const tier = getTier(customer.ladle_points);
                const isExpanded = expandedCustomer === customer.id;
                return (
                  <div key={customer.id} className="card-brutal p-4">
                    <div
                      className="flex justify-between items-start cursor-pointer"
                      onClick={() => toggleCustomerExpand(customer.id)}
                    >
                      <div>
                        <p className="font-bold text-sm">{customer.name}</p>
                        <a
                          href={`https://wa.me/91${customer.phone}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-primary underline"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {customer.phone}
                        </a>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className="badge-brutal text-xs"
                          style={{
                            backgroundColor: tier.color + "20",
                            color: tier.color,
                            borderColor: tier.color,
                          }}
                        >
                          {tier.icon} {tier.name}
                        </span>
                        {isExpanded ? (
                          <ChevronUp size={14} />
                        ) : (
                          <ChevronDown size={14} />
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-2 text-xs text-grey">
                      <span>{customer.ladle_points} pts</span>
                      <span>|</span>
                      <span>
                        {customerOrderCountMap.get(customer.id) || 0} orders
                      </span>
                      {customer.is_subscriber && (
                        <span className="badge-brutal text-xs bg-primary text-white">
                          SUB
                        </span>
                      )}
                    </div>

                    {isExpanded && (
                      <div className="mt-4 pt-4 border-t border-black/10">
                        <div className="space-y-2 text-sm">
                          <p>
                            <span className="font-bold">Email:</span>{" "}
                            {customer.email || "—"}
                          </p>
                          <p>
                            <span className="font-bold">Address:</span>{" "}
                            {customer.address || "—"}
                          </p>
                          <p>
                            <span className="font-bold">Pincode:</span>{" "}
                            {customer.pincode || "—"}
                          </p>
                          <p>
                            <span className="font-bold">Referral:</span>{" "}
                            {customer.referral_code}
                          </p>
                        </div>

                        <div className="mt-3">
                          <p className="text-xs font-bold uppercase tracking-wider text-grey mb-2">
                            Adjust Points
                          </p>
                          <div className="flex items-center gap-2">
                            <input
                              className="input-brutal w-20"
                              type="number"
                              min={0}
                              value={pointsInput[customer.id] || 0}
                              onChange={(e) =>
                                setPointsInput((prev) => ({
                                  ...prev,
                                  [customer.id]: Number(e.target.value),
                                }))
                              }
                            />
                            <button
                              className="btn-primary text-xs"
                              onClick={() =>
                                handleAdjustPoints(
                                  customer.id,
                                  pointsInput[customer.id] || 0,
                                  "add"
                                )
                              }
                            >
                              ADD
                            </button>
                            <button
                              className="btn-outline text-xs"
                              onClick={() =>
                                handleAdjustPoints(
                                  customer.id,
                                  pointsInput[customer.id] || 0,
                                  "subtract"
                                )
                              }
                            >
                              SUBTRACT
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
              {filteredCustomers.length === 0 && (
                <p className="text-grey text-center py-4">
                  No customers found.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== ANALYTICS TAB ==================== */}
      {activeTab === "analytics" && (
        <div className="max-w-6xl mx-auto px-6 py-6 pb-12">
          {/* Revenue section */}
          <div className="card-brutal p-6">
            <div className="flex items-center gap-2 mb-4">
              {(["today", "week", "month"] as const).map((period) => (
                <button
                  key={period}
                  onClick={() => setAnalyticsPeriod(period)}
                  className={`badge-brutal px-4 py-2 text-xs font-bold uppercase cursor-pointer transition-colors ${
                    analyticsPeriod === period
                      ? "bg-primary text-white border-2 border-black"
                      : "bg-white border-2 border-black hover:bg-gray-100"
                  }`}
                >
                  {period === "today"
                    ? "TODAY"
                    : period === "week"
                      ? "THIS WEEK"
                      : "THIS MONTH"}
                </button>
              ))}
            </div>
            <div className="text-center py-4">
              <p className="text-xs font-bold uppercase tracking-wider text-grey">
                TOTAL REVENUE
              </p>
              <p className="font-heading font-black text-5xl text-primary mt-2">
                ₹{periodRevenue.toLocaleString("en-IN")}
              </p>
              <p className="text-sm text-grey mt-1">
                {filteredOrders.length} orders
              </p>
            </div>
          </div>

          {/* Bar chart */}
          <div className="card-brutal p-6 mt-6">
            <h2 className="font-bold text-xs uppercase tracking-[0.2em] text-grey mb-6">
              ORDERS BY DAY
            </h2>
            {dailyCounts.some((d) => d.count > 0) ? (
              <div className="flex items-end justify-center gap-6 h-48">
                {dailyCounts.map((d, i) => (
                  <div key={i} className="flex flex-col items-center gap-2">
                    <span className="text-xs font-bold">{d.count}</span>
                    <div
                      className="bg-primary w-12 transition-all duration-500"
                      style={{
                        height: `${Math.max((d.count / maxDailyCount) * 140, 8)}px`,
                        minHeight: "8px",
                      }}
                    />
                    <span className="text-xs text-grey font-medium">
                      {d.day}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-grey text-center py-8">No data yet.</p>
            )}
          </div>

          {/* Stats grid */}
          <div className="grid md:grid-cols-3 gap-4 mt-6">
            {/* Subscriber vs One-time */}
            <div className="card-brutal p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-grey mb-2">
                SUBSCRIBER VS ONE-TIME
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
                <span>{subscriberPct}% Subscriber</span>
                <span>{100 - subscriberPct}% One-time</span>
              </div>
            </div>

            {/* Top Dish */}
            <div className="card-brutal p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-grey mb-1">
                TOP DISH
              </p>
              <p className="font-heading font-bold text-primary">{topDish}</p>
              {topDishCount > 0 && (
                <p className="text-xs text-grey mt-1">
                  {topDishCount} orders
                </p>
              )}
            </div>

            {/* Payment Split */}
            <div className="card-brutal p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-grey mb-1">
                PAYMENT SPLIT
              </p>
              <div className="flex items-center gap-4 mt-2">
                <div>
                  <p className="font-heading font-bold text-primary">
                    {onlinePct}%
                  </p>
                  <p className="text-xs text-grey">Online</p>
                </div>
                <div className="h-8 w-px bg-black/20" />
                <div>
                  <p className="font-heading font-bold">
                    {100 - onlinePct}%
                  </p>
                  <p className="text-xs text-grey">COD</p>
                </div>
              </div>
            </div>

            {/* Average Order Value */}
            <div className="card-brutal p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-grey mb-1">
                AVG ORDER VALUE
              </p>
              <p className="font-heading font-bold text-primary text-2xl">
                ₹{avgOrderValue}
              </p>
            </div>

            {/* Repeat Customer Rate */}
            <div className="card-brutal p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-grey mb-1">
                REPEAT CUSTOMER RATE
              </p>
              <p className="font-heading font-bold text-primary text-2xl">
                {repeatRate}%
              </p>
              <p className="text-xs text-grey mt-1">
                {repeatCustomers} of {totalUniqueCustomers} customers
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
