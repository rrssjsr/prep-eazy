import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-server";

export async function POST(req: NextRequest) {
  const body = await req.json();

  // Upsert customer
  const { data: customer } = await supabaseAdmin
    .from("customers")
    .upsert(
      { phone: body.phone, name: body.name, pincode: body.pincode },
      { onConflict: "phone" }
    )
    .select()
    .single();

  // Create order
  const { data: order, error } = await supabaseAdmin
    .from("orders")
    .insert({
      customer_id: customer?.id,
      dish_id: body.dish_id,
      customer_name: body.name,
      customer_phone: body.phone,
      order_type: body.order_type,
      price: body.price,
      delivery_date: body.delivery_date,
      delivery_slot: body.delivery_slot || "5pm-7pm",
      special_instructions: body.special_instructions,
      payment_id: body.payment_id || null,
      payment_status: body.payment_status || "pending",
    })
    .select()
    .single();

  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(order);
}

export async function GET(req: NextRequest) {
  const phone = req.nextUrl.searchParams.get("phone");

  if (!phone)
    return NextResponse.json({ error: "Phone required" }, { status: 400 });

  const { data, error } = await supabaseAdmin
    .from("orders")
    .select("*, dish:dishes(*)")
    .eq("customer_phone", phone)
    .order("created_at", { ascending: false })
    .limit(10);

  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
