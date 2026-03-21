"use client";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { supabase } from "@/lib/supabase";
import { User } from "@supabase/supabase-js";

interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  pincode: string | null;
  address: string | null;
  is_subscriber: boolean;
  ladle_points: number;
  streak_count: number;
  referral_code: string;
  referred_by: string | null;
  birthday_month: number | null;
}

interface AuthContextType {
  user: User | null;
  customer: Customer | null;
  loading: boolean;
  signInWithOtp: (phone: string) => Promise<{ error: Error | null }>;
  verifyOtp: (phone: string, token: string) => Promise<{ error: Error | null }>;
  signInWithEmail: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUpWithEmail: (email: string, password: string, name: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refreshCustomer: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);

  async function fetchOrCreateCustomer(u: User) {
    const phone = u.phone || "";
    const email = u.email || "";
    const name = u.user_metadata?.name || "";

    // Try phone first, then email
    let query = supabase.from("customers").select("*");
    if (phone) {
      query = query.eq("phone", phone);
    } else if (email) {
      query = query.eq("email", email);
    }

    const { data } = await query.single();
    if (data) {
      setCustomer(data);
      return;
    }

    // Create new customer
    const newCustomer: Record<string, unknown> = { name };
    if (phone) newCustomer.phone = phone;
    if (email) newCustomer.email = email;

    const { data: created } = await supabase
      .from("customers")
      .insert(newCustomer)
      .select()
      .single();
    if (created) setCustomer(created);
  }

  async function refreshCustomer() {
    if (user) await fetchOrCreateCustomer(user);
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user);
        fetchOrCreateCustomer(session.user);
      }
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user || null;
      setUser(u);
      if (u) fetchOrCreateCustomer(u);
      else setCustomer(null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signInWithOtp = async (phone: string) => {
    const { error } = await supabase.auth.signInWithOtp({ phone });
    return { error: error as Error | null };
  };

  const verifyOtp = async (phone: string, token: string) => {
    const { error } = await supabase.auth.verifyOtp({ phone, token, type: "sms" });
    return { error: error as Error | null };
  };

  const signInWithEmail = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error as Error | null };
  };

  const signUpWithEmail = async (email: string, password: string, name: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });
    return { error: error as Error | null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setCustomer(null);
  };

  return (
    <AuthContext.Provider value={{ user, customer, loading, signInWithOtp, verifyOtp, signInWithEmail, signUpWithEmail, signOut, refreshCustomer }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
