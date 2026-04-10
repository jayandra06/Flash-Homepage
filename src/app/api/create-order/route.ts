import Razorpay from "razorpay";
import { NextResponse } from "next/server";

type CreateOrderRequest = {
  amount: number;
  name: string;
  phone: string;
  email?: string;
  address?: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreateOrderRequest;
    const { amount, name, phone, email, address } = body;

    if (!amount || amount < 100) {
      return NextResponse.json(
        { error: "Minimum donation amount is Rs. 1." },
        { status: 400 },
      );
    }

    if (!name?.trim() || !phone?.trim()) {
      return NextResponse.json(
        { error: "Name and phone number are required." },
        { status: 400 },
      );
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return NextResponse.json(
        { error: "Razorpay keys are not configured." },
        { status: 500 },
      );
    }

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const order = await razorpay.orders.create({
      amount,
      currency: "INR",
      receipt: `flash_${Date.now()}`,
      notes: {
        donorName: name,
        donorPhone: phone,
        donorEmail: email || "Not provided",
        donorAddress: address || "Not provided",
      },
    });

    return NextResponse.json({
      keyId,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
    });
  } catch (error) {
    console.error("Create order failed:", error);
    return NextResponse.json(
      { error: "Unable to initiate payment at the moment." },
      { status: 500 },
    );
  }
}
