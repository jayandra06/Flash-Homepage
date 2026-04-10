import crypto from "crypto";
import { NextResponse } from "next/server";
import { addDonationRecord } from "@/lib/donation-store";

type VerifyPaymentRequest = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  donor?: {
    name: string;
    phone: string;
    email?: string;
    address?: string;
  };
  amountInPaise?: number;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as VerifyPaymentRequest;
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      donor,
      amountInPaise,
    } = body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { error: "Missing payment verification details." },
        { status: 400 },
      );
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return NextResponse.json(
        { error: "Razorpay secret key is not configured." },
        { status: 500 },
      );
    }

    const payload = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(payload)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return NextResponse.json(
        { error: "Payment verification failed." },
        { status: 400 },
      );
    }

    if (donor && amountInPaise && amountInPaise > 0) {
      addDonationRecord({
        id: crypto.randomUUID(),
        donorName: donor.name,
        donorPhone: donor.phone,
        donorEmail: donor.email,
        donorAddress: donor.address,
        amountInPaise,
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        createdAt: new Date().toISOString(),
      });
    }

    return NextResponse.json({ verified: true });
  } catch (error) {
    console.error("Payment verification failed:", error);
    return NextResponse.json(
      { error: "Unable to verify payment." },
      { status: 500 },
    );
  }
}
