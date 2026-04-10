import { NextResponse } from "next/server";
import { getDonationRecords } from "@/lib/donation-store";

export async function GET() {
  return NextResponse.json({
    count: getDonationRecords().length,
    donations: getDonationRecords(),
  });
}
