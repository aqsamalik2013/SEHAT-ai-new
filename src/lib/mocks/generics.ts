export type GenericPrice = {
  brand: string;
  generic: string;
  price: number;
  availability: string;
};

export const mockGenerics: GenericPrice[] = [
  { brand: "Panadol", generic: "Paracetamol", price: 20, availability: "In stock (Local)" },
  { brand: "Disprin", generic: "Aspirin", price: 10, availability: "In stock (Pharmacy)" },
  { brand: "Augmentin", generic: "Amoxicillin + Clavulanate", price: 35, availability: "Limited stock" },
];

export function findGenericsMock(name: string): GenericPrice[] {
  const key = name.trim().toLowerCase();
  const matches = mockGenerics.filter(
    (item) =>
      item.brand.toLowerCase().includes(key) ||
      item.generic.toLowerCase().includes(key)
  );
  return matches.length ? matches : mockGenerics;
}

