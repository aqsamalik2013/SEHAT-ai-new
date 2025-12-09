export const mockExtractedPrescription = {
  medicines: [
    {
      name: "Panadol",
      dosage: "500mg",
      frequency: "2 times a day",
      duration: "3 days",
    },
  ],
  notes: "Take after meals. Drink plenty of water.",
};

export function mockPrescriptionText() {
  return JSON.stringify(mockExtractedPrescription, null, 2);
}

