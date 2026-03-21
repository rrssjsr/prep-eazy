export interface Customer {
  id: string;
  name: string;
  email: string | null;
  phone: string;
  pincode: string | null;
  address: string | null;
  is_subscriber: boolean;
  ladle_points: number;
  streak_count: number;
  referral_code: string;
  referred_by: string | null;
  birthday_month: number | null;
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
  base_price: number;
  premium_price: number;
  is_premium: boolean;
  cuisine: string;
  difficulty: string;
  serves: number;
  pouches: { color: string; label: string; contents: string }[];
  ingredients: string[];
  allergens: string[];
  is_available: boolean;
  image_url: string | null;
}

export interface Order {
  id: string;
  customer_id: string | null;
  dish_id: string | null;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  order_type: "subscriber" | "standard";
  base_price: number;
  premium_upgrade: boolean;
  dal_chawal_addon: boolean;
  extra_roti: boolean;
  discount_applied: number;
  total_price: number;
  delivery_date: string;
  delivery_slot: string;
  delivery_address: string | null;
  status: string;
  special_instructions: string | null;
  rating: number | null;
  payment_method: "online" | "cod";
  payment_id: string | null;
  payment_status: string;
  referral_code_used: string | null;
  created_at: string;
  // joined
  customer?: Customer;
  dish?: Dish;
}

export interface Referral {
  id: string;
  referrer_id: string;
  referred_id: string;
  points_awarded: boolean;
  created_at: string;
  referred?: Customer;
}

export interface Review {
  id: string;
  customer_id: string;
  order_id: string;
  rating: number;
  photo_url: string | null;
  comment: string | null;
  points_awarded: boolean;
  created_at: string;
}
