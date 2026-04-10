export type DonationRecord = {
  id: string;
  donorName: string;
  donorPhone: string;
  donorEmail?: string;
  donorAddress?: string;
  amountInPaise: number;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  createdAt: string;
};

type DonationStore = {
  records: DonationRecord[];
};

const globalForDonations = globalThis as typeof globalThis & {
  __flashDonationStore?: DonationStore;
};

const store = globalForDonations.__flashDonationStore ?? { records: [] };
globalForDonations.__flashDonationStore = store;

export function addDonationRecord(record: DonationRecord) {
  store.records.unshift(record);
}

export function getDonationRecords() {
  return store.records;
}
