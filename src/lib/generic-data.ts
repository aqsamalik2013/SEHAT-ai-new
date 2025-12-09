export type GenericOption = {
  name: string;
  brand: string;
  price: string;
  availability: string;
};

export const genericCatalog: Record<string, GenericOption[]> = {
  atorvastatin: [
    { name: 'Atorvastatin 10mg', brand: 'Atorlip', price: '$12 / 10 tabs', availability: 'Local pharmacy' },
    { name: 'Atorvastatin 10mg', brand: 'Lipicure', price: '$9 / 10 tabs', availability: 'Online delivery' },
  ],
  amoxicillin: [
    { name: 'Amoxicillin 500mg', brand: 'Mox', price: '$6 / 10 caps', availability: 'Local pharmacy' },
    { name: 'Amoxicillin 500mg', brand: 'Amoxil', price: '$5 / 10 caps', availability: 'Online delivery' },
  ],
  metformin: [
    { name: 'Metformin 500mg', brand: 'Glyciphage', price: '$4 / 10 tabs', availability: 'Generic outlets' },
    { name: 'Metformin 500mg', brand: 'Obimet', price: '$5 / 10 tabs', availability: 'Local pharmacy' },
  ],
};

