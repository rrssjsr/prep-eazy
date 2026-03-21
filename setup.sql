-- Prep-Eazy Database Setup v2
-- Paste this entire block into Supabase SQL Editor and run

create extension if not exists "pgcrypto";

-- Customers
create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  phone text unique,
  email text unique,
  name text not null default '',
  pincode text,
  address text,
  is_subscriber boolean default false,
  ladle_points integer default 0,
  streak_count integer default 0,
  referral_code text unique default ('PE' || substr(md5(random()::text), 1, 6)),
  referred_by text,
  birthday_month integer,
  created_at timestamptz default now()
);

-- Dishes
create table if not exists dishes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  day_of_week text not null,
  description text,
  cook_time_mins integer default 25,
  calories integer,
  protein_g numeric,
  carbs_g numeric,
  fat_g numeric,
  fibre_g numeric,
  base_price integer default 120,
  premium_price integer default 180,
  is_premium boolean default false,
  cuisine text default 'North Indian',
  difficulty text default 'Easy',
  serves integer default 1,
  pouches jsonb default '[]'::jsonb,
  ingredients text[] default '{}',
  allergens text[] default '{}',
  is_available boolean default true,
  image_url text,
  created_at timestamptz default now()
);

-- Orders
create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references customers(id) on delete set null,
  dish_id uuid references dishes(id) on delete set null,
  customer_name text not null default '',
  customer_phone text not null default '',
  customer_email text,
  order_type text check (order_type in ('subscriber','standard')) default 'standard',
  base_price integer not null default 120,
  premium_upgrade boolean default false,
  dal_chawal_addon boolean default false,
  extra_roti boolean default false,
  discount_applied integer default 0,
  total_price integer not null,
  delivery_date date not null,
  delivery_slot text default '5pm-7pm',
  delivery_address text,
  status text default 'received' check (status in ('received','prepping','packed','out_for_delivery','delivered','cancelled')),
  special_instructions text,
  rating integer check (rating >= 1 and rating <= 5),
  payment_method text default 'online' check (payment_method in ('online','cod')),
  payment_id text,
  payment_status text default 'pending' check (payment_status in ('pending','paid','failed','refunded')),
  referral_code_used text,
  created_at timestamptz default now()
);

-- Subscriptions
create table if not exists subscriptions (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references customers(id) on delete cascade,
  status text default 'active' check (status in ('active','paused','cancelled')),
  delivery_days text[] default '{}',
  paused_until date,
  created_at timestamptz default now()
);

-- Referrals
create table if not exists referrals (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid references customers(id) on delete cascade,
  referred_id uuid references customers(id) on delete cascade,
  points_awarded boolean default false,
  created_at timestamptz default now()
);

-- Reviews
create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references customers(id) on delete cascade,
  order_id uuid references orders(id) on delete cascade,
  rating integer check (rating >= 1 and rating <= 5),
  photo_url text,
  comment text,
  points_awarded boolean default false,
  created_at timestamptz default now()
);

-- Indexes
create index if not exists idx_orders_customer on orders(customer_id);
create index if not exists idx_orders_date on orders(delivery_date);
create index if not exists idx_orders_status on orders(status);
create index if not exists idx_orders_phone on orders(customer_phone);
create index if not exists idx_customers_phone on customers(phone);
create index if not exists idx_customers_email on customers(email);
create index if not exists idx_customers_referral on customers(referral_code);
create index if not exists idx_dishes_slug on dishes(slug);
create index if not exists idx_referrals_referrer on referrals(referrer_id);

-- RLS
alter table customers enable row level security;
alter table dishes enable row level security;
alter table orders enable row level security;
alter table subscriptions enable row level security;
alter table referrals enable row level security;
alter table reviews enable row level security;

-- Policies — allow all for service role, read for dishes
create policy "dishes_read" on dishes for select using (true);
create policy "orders_all" on orders for all using (true);
create policy "customers_all" on customers for all using (true);
create policy "subscriptions_all" on subscriptions for all using (true);
create policy "referrals_all" on referrals for all using (true);
create policy "reviews_all" on reviews for all using (true);

-- Seed dishes
insert into dishes (name, slug, day_of_week, description, cook_time_mins, calories, protein_g, carbs_g, fat_g, fibre_g, base_price, premium_price, is_premium, cuisine, difficulty, pouches, ingredients, allergens) values
(
  'Dal Tadka', 'dal-tadka', 'Monday',
  'Restaurant-style toor dal with smoky tadka. Dal arrives pre-soaked overnight — you pressure-cook it fresh yourself (3 whistles). Genuinely home-cooked dal, not reheated.',
  30, 410, 22, 48, 10, 12, 120, 180, false, 'North Indian', 'Easy',
  '[{"color":"#DC2626","label":"Open first","contents":"Tadka spices + ghee"},{"color":"#F59E0B","label":"Add second","contents":"Tomato purée + masala"},{"color":"#E8572A","label":"Main ingredient","contents":"Pre-soaked toor dal"},{"color":"#16A34A","label":"Finish","contents":"Fresh coriander + lemon"}]'::jsonb,
  ARRAY['Toor dal (pre-soaked)','Ghee','Cumin seeds','Mustard seeds','Dried red chillies','Garlic','Onion','Tomato purée','Turmeric','Red chilli powder','Salt','Fresh coriander','Lemon'],
  ARRAY['None']
),
(
  'Paneer Butter Masala', 'paneer-butter-masala', 'Tuesday',
  'Creamy tomato-butter gravy with fresh paneer cubes. The base arrives pre-chopped raw — you sauté it yourself. Pre-mixed butter masala spice blend included.',
  22, 520, 18, 38, 22, 4, 180, 180, false, 'North Indian', 'Easy',
  '[{"color":"#DC2626","label":"Open first","contents":"Whole spices + oil"},{"color":"#F59E0B","label":"Add second","contents":"Tomato purée + masala blend"},{"color":"#E8572A","label":"Main ingredient","contents":"Paneer 100g"},{"color":"#16A34A","label":"Finish","contents":"Cream + kasuri methi + coriander"}]'::jsonb,
  ARRAY['Paneer (100g)','Butter','Oil','Bay leaf','Cardamom','Cloves','Onion paste','Tomato purée','Cashew paste','Butter masala blend','Cream','Kasuri methi','Coriander'],
  ARRAY['Dairy','Nuts (cashew)']
),
(
  'Chole Bhature', 'chole-bhature', 'Wednesday',
  'Weekend favourite on a weeknight. Chickpeas pre-soaked overnight — you cook them fresh in the masala. Bhature dough pre-portioned and ready to roll and fry.',
  35, 560, 19, 72, 14, 10, 120, 180, false, 'North Indian', 'Medium',
  '[{"color":"#DC2626","label":"Open first","contents":"Oil + whole spices"},{"color":"#F59E0B","label":"Add second","contents":"Chole masala blend"},{"color":"#E8572A","label":"Main ingredient","contents":"Pre-soaked chickpeas"},{"color":"#16A34A","label":"Finish","contents":"Garnish + onion rings"}]'::jsonb,
  ARRAY['Chickpeas (pre-soaked)','Oil','Bay leaf','Cinnamon','Cloves','Onion','Ginger-garlic paste','Tomato purée','Chole masala','Amchur','Onion rings','Coriander','Green chilli','Bhature dough'],
  ARRAY['Gluten']
),
(
  'Palak Paneer', 'palak-paneer', 'Thursday',
  'Iron-rich spinach gravy with paneer. Spinach arrives pre-blanched and puréed — the hardest part is already done. High protein, nutritionist''s favourite.',
  22, 480, 20, 32, 24, 6, 180, 180, false, 'North Indian', 'Easy',
  '[{"color":"#DC2626","label":"Open first","contents":"Oil + whole spices"},{"color":"#F59E0B","label":"Add second","contents":"Blanched spinach purée + masala"},{"color":"#E8572A","label":"Main ingredient","contents":"Paneer 80g"},{"color":"#16A34A","label":"Finish","contents":"Cream + kasuri methi"}]'::jsonb,
  ARRAY['Paneer (80g)','Spinach purée (pre-blanched)','Oil','Cumin seeds','Garlic','Green chilli','Onion','Ginger','Garam masala','Cream','Kasuri methi','Salt'],
  ARRAY['Dairy']
),
(
  'Aloo Matar', 'aloo-matar', 'Friday',
  'The budget hero. Comforting potato and peas curry — simple, fast, filling. Pre-peeled and cubed potatoes, pre-shelled peas. The dish students order most.',
  22, 380, 11, 52, 10, 8, 120, 180, false, 'North Indian', 'Easy',
  '[{"color":"#DC2626","label":"Open first","contents":"Oil + cumin"},{"color":"#F59E0B","label":"Add second","contents":"Masala blend"},{"color":"#E8572A","label":"Main ingredient","contents":"Potato + peas"},{"color":"#16A34A","label":"Finish","contents":"Coriander garnish"}]'::jsonb,
  ARRAY['Potato (pre-peeled, cubed)','Green peas (pre-shelled)','Oil','Cumin seeds','Onion','Ginger-garlic paste','Tomato','Turmeric','Red chilli powder','Garam masala','Coriander','Salt'],
  ARRAY['None']
)
on conflict (slug) do nothing;
