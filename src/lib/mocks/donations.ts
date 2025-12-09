export type MockDonation = {
  id: string;
  name: string;
  expiry?: string;
  qty?: number;
  image?: string | null;
  notes?: string;
  available: boolean;
  claimedBy?: string | null;
};

let donations: MockDonation[] = [
  {
    id: "d1",
    name: "Augmentin",
    expiry: "2025-12-31",
    qty: 2,
    image: "/placeholder.png",
    notes: "Keep refrigerated",
    available: true,
    claimedBy: null,
  },
  {
    id: "d2",
    name: "Vitamin C",
    expiry: "2026-06-01",
    qty: 1,
    image: "/placeholder.png",
    notes: "Unopened box",
    available: true,
    claimedBy: null,
  },
];

export function listDonationsMock() {
  return donations;
}

export function availableDonationCountMock() {
  return donations.filter((d) => d.available).length;
}

export function addDonationMock(data: Omit<MockDonation, "id" | "available" | "claimedBy">) {
  const newDonation: MockDonation = {
    id: crypto.randomUUID(),
    ...data,
    available: true,
    claimedBy: null,
  };
  donations = [newDonation, ...donations];
  return newDonation;
}

export function claimDonationMock(id: string, userId: string) {
  donations = donations.map((d) =>
    d.id === id ? { ...d, available: false, claimedBy: userId } : d
  );
}

