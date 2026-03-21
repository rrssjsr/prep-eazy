export interface Customer {
  id: string;
  name: string;
  phone: string;
  pincode: string | null;
  is_subscriber: boolean;
  ladle_points: number;
  streak_count: number;
  created_at: string;
}

export interface Dish {
  id: string;
  name: string;
  slug: string;
  day_of_week: string;
  description: string;
  cook_time_mins: number;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  fibre_g: number;
  price_subscriber: number;
  price_standard: number;
  cuisine: string;
  difficulty: string;
  serves: number;
  pouches: { color: string; label: string; contents: string }[];
  ingredients: string[];
  allergens: string[];
  is_available: boolean;
}

export interface Order {
  id: string;
  customer_id: string;
  dish_id: string;
  order_type: "subscriber" | "standard";
  price: number;
  delivery_date: string;
  delivery_slot: string;
  status: string;
  special_instructions: string | null;
  rating: number | null;
  payment_id: string | null;
  payment_status: string;
  created_at: string;
  // joined
  customer?: Customer;
  dish?: Dish;
}

export interface Subscription {
  id: string;
  customer_id: string;
  status: string;
  delivery_days: string[];
  paused_until: string | null;
  created_at: string;
}
