import Link from "next/link";

type ThankYouPageProps = {
  searchParams: Promise<{
    paymentId?: string;
    amount?: string;
  }>;
};

export default async function ThankYouPage({ searchParams }: ThankYouPageProps) {
  const params = await searchParams;
  const paymentId = params.paymentId || "N/A";
  const amount = params.amount || "0";

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-12">
      <div className="mx-auto max-w-2xl rounded-3xl bg-white p-8 shadow">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-green-600">
          Donation Successful
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-900">
          Thank you for supporting Flash.
        </h1>
        <p className="mt-4 text-slate-600">
          Your support helps us continue legal aid, ambulance support, social care,
          and health services for people in need.
        </p>

        <div className="mt-6 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
          <p>
            <span className="font-semibold text-slate-700">Payment ID:</span>{" "}
            {paymentId}
          </p>
          <p>
            <span className="font-semibold text-slate-700">Amount:</span> Rs. {amount}
          </p>
        </div>

        <Link
          href="/"
          className="mt-8 inline-flex rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
        >
          Back to Home
        </Link>
      </div>
    </main>
  );
}
