import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";

export async function POST(req: NextRequest) {
  const { amount, dish_name, customer_name } = await req.json();

  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;

  if (!key_id || !key_secret) {
    return NextResponse.json(
      { error: "Razorpay not configured" },
      { status: 503 }
    );
  }

  const razorpay = new Razorpay({ key_id, key_secret });

  const order = await razorpay.orders.create({
    amount, // in paise
    currency: "INR",
    receipt: `prepeazy_${Date.now()}`,
    notes: { dish_name, customer_name },
  });

  return NextResponse.json(order);
}
