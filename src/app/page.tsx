"use client";

import Script from "next/script";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

type DonationForm = {
  name: string;
  phone: string;
  email: string;
  address: string;
  amount: string;
};

const initialForm: DonationForm = {
  name: "",
  phone: "",
  email: "",
  address: "",
  amount: "",
};

export default function Home() {
  const router = useRouter();
  const [showDonateForm, setShowDonateForm] = useState(false);
  const [form, setForm] = useState<DonationForm>(initialForm);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const onSubmitDonate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatusMessage("");

    const amountInRupees = Number(form.amount);
    if (Number.isNaN(amountInRupees) || amountInRupees <= 0) {
      setStatusMessage("Please enter a valid donation amount.");
      return;
    }

    try {
      setLoading(true);

      const orderResponse = await fetch("/api/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: Math.round(amountInRupees * 100),
          name: form.name,
          phone: form.phone,
          email: form.email,
          address: form.address,
        }),
      });

      const orderData = await orderResponse.json();
      if (!orderResponse.ok) {
        throw new Error(orderData?.error ?? "Failed to create order.");
      }

      if (!window.Razorpay) {
        throw new Error(
          "Razorpay SDK not loaded. Please refresh the page and try again.",
        );
      }

      const options: RazorpayOptions = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "FLASH Forum",
        description: "Support legal aid, ambulance and health services",
        order_id: orderData.orderId,
        handler: async (response: RazorpayPaymentResponse) => {
          try {
            const verifyResponse = await fetch("/api/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ...response,
                donor: {
                  name: form.name,
                  phone: form.phone,
                  email: form.email,
                  address: form.address,
                },
                amountInPaise: orderData.amount,
              }),
            });

            const verifyData = await verifyResponse.json();
            if (!verifyResponse.ok || !verifyData.verified) {
              throw new Error(
                verifyData?.error ?? "Payment completed but verification failed.",
              );
            }

            setStatusMessage(
              `Payment verified. Thank you! Payment ID: ${response.razorpay_payment_id}`,
            );
            setForm(initialForm);
            setShowDonateForm(false);
            router.push(
              `/thank-you?paymentId=${encodeURIComponent(
                response.razorpay_payment_id,
              )}&amount=${encodeURIComponent((orderData.amount / 100).toFixed(2))}`,
            );
          } catch (error) {
            const errorMessage =
              error instanceof Error
                ? error.message
                : "Payment completed but verification failed.";
            setStatusMessage(errorMessage);
          }
        },
        modal: {
          ondismiss: () => setStatusMessage("Payment window closed."),
        },
        prefill: {
          name: form.name,
          contact: form.phone,
          email: form.email || undefined,
        },
        notes: {
          donorAddress: form.address || "Not provided",
        },
        theme: {
          color: "#dc2626",
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Something went wrong.";
      setStatusMessage(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" />

      <div className="min-h-screen bg-slate-50 text-slate-900">
        <header className="bg-white/95 shadow-sm backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-red-600">
                FLASH FORUM
              </p>
              <h1 className="text-xl font-bold">Ambulance, Social & Health Services</h1>
            </div>
            <button
              type="button"
              onClick={() => setShowDonateForm(true)}
              className="rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow hover:bg-red-700"
            >
              Donate Now
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-6 py-10">
          <section className="grid gap-8 rounded-3xl bg-white p-8 shadow md:grid-cols-2">
            <div className="space-y-4">
              <p className="text-sm font-semibold uppercase tracking-widest text-red-600">
                We Serve Society
              </p>
              <h2 className="text-4xl font-extrabold leading-tight">
                Legal support, ambulance help, social care, and health services.
              </h2>
              <p className="text-slate-600">
                Flash is an organization that supports people in need with legal services,
                free legal aid, ambulance support, health service guidance, and social
                problem resolution.
              </p>
            </div>

            <div className="rounded-2xl border-2 border-red-100 bg-red-50 p-6">
              <p className="text-sm font-semibold uppercase tracking-wider text-red-700">
                Support Flash
              </p>
              <h3 className="mt-2 text-2xl font-bold text-red-700">
                Your donation saves time, lives, and hope.
              </h3>
              <p className="mt-3 text-sm text-red-800/90">
                Every contribution helps us provide emergency ambulance access, legal aid,
                and health support for families who cannot afford it.
              </p>
              <button
                type="button"
                onClick={() => setShowDonateForm(true)}
                className="mt-5 w-full rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700"
              >
                Donate Now
              </button>
            </div>
          </section>
        </main>

        {showDonateForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
            <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
              <div className="mb-4 flex items-start justify-between">
                <div>
                  <h3 className="text-2xl font-bold text-slate-900">Donate to Flash</h3>
                  <p className="text-sm text-slate-500">
                    Fill your details and continue with Razorpay payment.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDonateForm(false)}
                  className="rounded-full px-2 py-1 text-slate-500 hover:bg-slate-100"
                >
                  X
                </button>
              </div>

              <form onSubmit={onSubmitDonate} className="space-y-4">
                <input
                  required
                  type="text"
                  placeholder="Name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none ring-red-600/40 focus:ring"
                />
                <input
                  required
                  type="tel"
                  placeholder="Phone Number"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none ring-red-600/40 focus:ring"
                />
                <input
                  type="email"
                  placeholder="Email (Optional)"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none ring-red-600/40 focus:ring"
                />
                <textarea
                  placeholder="Address (Optional)"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none ring-red-600/40 focus:ring"
                  rows={3}
                />
                <input
                  required
                  min={1}
                  step="0.01"
                  type="number"
                  placeholder="Donation Amount (INR)"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none ring-red-600/40 focus:ring"
                />

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-red-300"
                >
                  {loading ? "Processing..." : "Pay with Razorpay"}
                </button>
              </form>
            </div>
          </div>
        )}

        {statusMessage && (
          <p className="mx-auto mt-2 mb-8 max-w-6xl rounded-lg bg-white px-4 py-3 text-sm shadow">
            {statusMessage}
          </p>
        )}
      </div>
    </>
  );
}
