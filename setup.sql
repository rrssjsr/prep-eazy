-- Prep-Eazy Database Setup
-- Paste this entire block into your Supabase SQL Editor and run it

-- Enable necessary extensions
create extension if not exists "pgcrypto";

-- Customers table
create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  phone text unique not null,
  name text not null default '',
  pincode text,
  is_subscriber boolean default false,
  ladle_points integer default 0,
  streak_count integer default 0,
  created_at timestamptz default now()
);

-- Dishes table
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
  price_subscriber integer default 149,
  price_standard integer default 179,
  cuisine text default 'North Indian',
  difficulty text default 'Easy',
  serves integer default 1,
  pouches jsonb default '[]'::jsonb,
  ingredients text[] default '{}',
  allergens text[] default '{}',
  is_available boolean default true,
  created_at timestamptz default now()
);

-- Orders table
create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references customers(id) on delete set null,
  dish_id uuid references dishes(id) on delete set null,
  customer_name text not null default '',
  customer_phone text not null default '',
  order_type text check (order_type in ('subscriber','standard')) default 'standard',
  price integer not null,
  delivery_date date not null,
  delivery_slot text default '5pm-7pm',
  status text default 'received' check (status in ('received','prepping','packed','out_for_delivery','delivered','cancelled')),
  special_instructions text,
  rating integer check (rating >= 1 and rating <= 5),
  payment_id text,
  payment_status text default 'pending' check (payment_status in ('pending','paid','failed','refunded')),
  created_at timestamptz default now()
);

-- Subscriptions table
create table if not exists subscriptions (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references customers(id) on delete cascade,
  status text default 'active' check (status in ('active','paused','cancelled')),
  delivery_days text[] default '{}',
  paused_until date,
  created_at timestamptz default now()
);

-- Indexes
create index if not exists idx_orders_customer on orders(customer_id);
create index if not exists idx_orders_date on orders(delivery_date);
create index if not exists idx_orders_status on orders(status);
create index if not exists idx_customers_phone on customers(phone);
create index if not exists idx_dishes_slug on dishes(slug);
create index if not exists idx_dishes_day on dishes(day_of_week);

-- RLS Policies
alter table customers enable row level security;
alter table dishes enable row level security;
alter table orders enable row level security;
alter table subscriptions enable row level security;

-- Dishes: everyone can read
create policy "dishes_read" on dishes for select using (true);

-- Orders: service role can do everything (API routes use service key)
create policy "orders_service" on orders for all using (true);

-- Customers: service role can do everything
create policy "customers_service" on customers for all using (true);

-- Subscriptions: service role can do everything
create policy "subscriptions_service" on subscriptions for all using (true);

-- Seed dishes data
insert into dishes (name, slug, day_of_week, description, cook_time_mins, calories, protein_g, carbs_g, fat_g, fibre_g, cuisine, difficulty, pouches, ingredients, allergens) values
(
  'Dal Tadka', 'dal-tadka', 'Monday',
  'Restaurant-style toor dal with smoky tadka. Dal arrives pre-soaked overnight — you pressure-cook it fresh yourself (3 whistles). This is genuinely home-cooked dal, not reheated. Pre-cooked jeera rice included.',
  30, 410, 22, 48, 10, 12, 'North Indian', 'Easy',
  '[{"color":"#DC2626","label":"Open first","contents":"Tadka spices + ghee"},{"color":"#F59E0B","label":"Add second","contents":"Tomato purée + masala"},{"color":"#E8572A","label":"Main ingredient","contents":"Pre-soaked toor dal"},{"color":"#16A34A","label":"Finish","contents":"Fresh coriander + lemon"}]'::jsonb,
  ARRAY['Toor dal (pre-soaked)','Ghee','Cumin seeds','Mustard seeds','Dried red chillies','Garlic','Onion','Tomato purée','Turmeric','Red chilli powder','Salt','Fresh coriander','Lemon','Jeera rice (pre-cooked)'],
  ARRAY['None']
),
(
  'Paneer Butter Masala', 'paneer-butter-masala', 'Tuesday',
  'Creamy tomato-butter gravy with fresh paneer cubes. The base arrives pre-chopped raw — you sauté it yourself, which is where the real flavour builds. Pre-mixed butter masala spice blend. Whole wheat roti dough included.',
  22, 520, 18, 38, 22, 4, 'North Indian', 'Easy',
  '[{"color":"#DC2626","label":"Open first","contents":"Whole spices + oil"},{"color":"#F59E0B","label":"Add second","contents":"Tomato purée + masala blend"},{"color":"#E8572A","label":"Main ingredient","contents":"Paneer 100g"},{"color":"#16A34A","label":"Finish","contents":"Cream + kasuri methi + coriander"}]'::jsonb,
  ARRAY['Paneer (100g)','Butter','Oil','Bay leaf','Cardamom','Cloves','Onion paste','Tomato purée','Cashew paste','Butter masala blend','Cream','Kasuri methi','Coriander','Roti dough'],
  ARRAY['Dairy','Nuts (cashew)']
),
(
  'Chole Bhature', 'chole-bhature', 'Wednesday',
  'Weekend favourite on a weeknight. Chickpeas pre-soaked overnight — you cook them fresh in the masala. Bhature dough pre-portioned and ready to roll and fry. The dish that makes you feel like a proper cook.',
  35, 560, 19, 72, 14, 10, 'North Indian', 'Medium',
  '[{"color":"#DC2626","label":"Open first","contents":"Oil + whole spices"},{"color":"#F59E0B","label":"Add second","contents":"Chole masala blend"},{"color":"#E8572A","label":"Main ingredient","contents":"Pre-soaked chickpeas"},{"color":"#16A34A","label":"Finish","contents":"Garnish + onion rings"}]'::jsonb,
  ARRAY['Chickpeas (pre-soaked)','Oil','Bay leaf','Cinnamon','Cloves','Onion','Ginger-garlic paste','Tomato purée','Chole masala','Amchur','Onion rings','Coriander','Green chilli','Bhature dough'],
  ARRAY['Gluten']
),
(
  'Palak Paneer', 'palak-paneer', 'Thursday',
  'Iron-rich spinach gravy with paneer. Spinach arrives pre-blanched and puréed — the hardest part is already done. You build the base, add the purée, finish with cream. High protein, nutritionist''s favourite.',
  22, 480, 20, 32, 24, 6, 'North Indian', 'Easy',
  '[{"color":"#DC2626","label":"Open first","contents":"Oil + whole spices"},{"color":"#F59E0B","label":"Add second","contents":"Blanched spinach purée + masala"},{"color":"#E8572A","label":"Main ingredient","contents":"Paneer 80g"},{"color":"#16A34A","label":"Finish","contents":"Cream + kasuri methi"}]'::jsonb,
  ARRAY['Paneer (80g)','Spinach purée (pre-blanched)','Oil','Cumin seeds','Garlic','Green chilli','Onion','Ginger','Garam masala','Cream','Kasuri methi','Salt','Roti dough'],
  ARRAY['Dairy']
),
(
  'Aloo Matar', 'aloo-matar', 'Friday',
  'The budget hero. Comforting potato and peas curry — simple, fast, filling. Pre-peeled and cubed potatoes, pre-shelled peas, standard masala base. The dish students order most. Lowest calorie, highest value.',
  22, 380, 11, 52, 10, 8, 'North Indian', 'Easy',
  '[{"color":"#DC2626","label":"Open first","contents":"Oil + cumin"},{"color":"#F59E0B","label":"Add second","contents":"Masala blend"},{"color":"#E8572A","label":"Main ingredient","contents":"Potato + peas"},{"color":"#16A34A","label":"Finish","contents":"Coriander garnish"}]'::jsonb,
  ARRAY['Potato (pre-peeled, cubed)','Green peas (pre-shelled)','Oil','Cumin seeds','Onion','Ginger-garlic paste','Tomato','Turmeric','Red chilli powder','Garam masala','Coriander','Salt','Roti dough'],
  ARRAY['Gluten']
)
on conflict (slug) do nothing;
