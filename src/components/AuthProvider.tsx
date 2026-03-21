"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

export type Customer = {
  id: string;
  name: string;
  phone: string;
  pincode: string | null;
  is_subscriber: boolean;
  ladle_points: number;
  streak_count: number;
};

type AuthContextType = {
  user: User | null;
  customer: Customer | null;
  loading: boolean;
  signInWithOtp: (phone: string) => Promise<void>;
  verifyOtp: (phone: string, token: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

async function fetchOrCreateCustomer(user: User): Promise<Customer | null> {
  if (!user.phone) return null;

  const { data: existing, error: fetchError } = await supabase
    .from("customers")
    .select("*")
    .eq("phone", user.phone)
    .single();

  if (existing && !fetchError) {
    return existing as Customer;
  }

  // Customer not found — create a new row
  const { data: created, error: insertError } = await supabase
    .from("customers")
    .insert({
      name: "",
      phone: user.phone,
      pincode: null,
      is_subscriber: false,
      ladle_points: 0,
      streak_count: 0,
    })
    .select()
    .single();

  if (insertError) {
    console.error("Failed to create customer:", insertError);
    return null;
  }

  return created as Customer;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch customer whenever user changes
  useEffect(() => {
    if (user) {
      fetchOrCreateCustomer(user).then(setCustomer);
    } else {
      setCustomer(null);
    }
  }, [user]);

  // Check session on mount + listen for auth changes
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signInWithOtp = async (phone: string) => {
    const { error } = await supabase.auth.signInWithOtp({ phone });
    if (error) throw error;
  };

  const verifyOtp = async (phone: string, token: string) => {
    const { error } = await supabase.auth.verifyOtp({
      phone,
      token,
      type: "sms",
    });
    if (error) throw error;
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setUser(null);
    setCustomer(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, customer, loading, signInWithOtp, verifyOtp, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
