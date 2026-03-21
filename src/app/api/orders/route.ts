import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-server";

export async function POST(req: NextRequest) {
  const body = await req.json();

  // Upsert customer
  const customerData: Record<string, unknown> = {
    name: body.name,
    pincode: body.pincode,
    address: body.address,
  };

  // Support both phone and email-based customers
  if (body.phone) {
    customerData.phone = body.phone;
  }
  if (body.email) {
    customerData.email = body.email;
  }

  const { data: customer } = await supabaseAdmin
    .from("customers")
    .upsert(customerData, { onConflict: body.phone ? "phone" : "email" })
    .select()
    .single();

  // Handle referral code
  if (body.referral_code_used && customer) {
    const { data: referrer } = await supabaseAdmin
      .from("customers")
      .select("id")
      .eq("referral_code", body.referral_code_used)
      .single();

    if (referrer) {
      // Check if this is first order
      const { count } = await supabaseAdmin
        .from("orders")
        .select("*", { count: "exact", head: true })
        .eq("customer_id", customer.id);

      if (count === 0) {
        // Award points to both
        await supabaseAdmin
          .from("customers")
          .update({ ladle_points: (customer.ladle_points || 0) + 3 })
          .eq("id", customer.id);
        await supabaseAdmin.rpc("increment_points", {
          customer_uuid: referrer.id,
          points_to_add: 3,
        });
        await supabaseAdmin.from("referrals").insert({
          referrer_id: referrer.id,
          referred_id: customer.id,
          points_awarded: true,
        });
      }
    }
  }

  // Create order
  const { data: order, error } = await supabaseAdmin
    .from("orders")
    .insert({
      customer_id: customer?.id,
      dish_id: body.dish_id,
      customer_name: body.name,
      customer_phone: body.phone || "",
      customer_email: body.email,
      order_type: body.order_type || "standard",
      base_price: body.base_price || 120,
      premium_upgrade: body.premium_upgrade || false,
      dal_chawal_addon: body.dal_chawal_addon || false,
      extra_roti: body.extra_roti || false,
      discount_applied: body.discount_applied || 0,
      total_price: body.total_price,
      delivery_date: body.delivery_date,
      delivery_slot: body.delivery_slot || "5pm-7pm",
      delivery_address: body.address,
      special_instructions: body.special_instructions,
      payment_method: body.payment_method || "online",
      payment_id: body.payment_id,
      payment_status: body.payment_status || "pending",
      referral_code_used: body.referral_code_used,
    })
    .select()
    .single();

  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });

  // Award 1 ladle point for the order
  if (customer) {
    await supabaseAdmin
      .from("customers")
      .update({
        ladle_points: (customer.ladle_points || 0) + 1,
        streak_count: (customer.streak_count || 0) + 1,
      })
      .eq("id", customer.id);

    // Check if first order — award 2 bonus points
    const { count } = await supabaseAdmin
      .from("orders")
      .select("*", { count: "exact", head: true })
      .eq("customer_id", customer.id);

    if (count === 1) {
      await supabaseAdmin
        .from("customers")
        .update({ ladle_points: (customer.ladle_points || 0) + 3 }) // 1 for order + 2 bonus
        .eq("id", customer.id);
    }
  }

  return NextResponse.json(order);
}

export async function GET(req: NextRequest) {
  const phone = req.nextUrl.searchParams.get("phone");
  const email = req.nextUrl.searchParams.get("email");

  if (!phone && !email)
    return NextResponse.json(
      { error: "Phone or email required" },
      { status: 400 }
    );

  let query = supabaseAdmin
    .from("orders")
    .select("*, dish:dishes(*)");

  if (phone) query = query.eq("customer_phone", phone);
  else if (email) query = query.eq("customer_email", email);

  const { data, error } = await query
    .order("created_at", { ascending: false })
    .limit(20);

  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
