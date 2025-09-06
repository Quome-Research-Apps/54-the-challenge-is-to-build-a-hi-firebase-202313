export const CATEGORIES = [
  "Groceries",
  "Dining",
  "Utilities",
  "Transportation",
  "Entertainment",
  "Shopping",
  "Travel",
  "Income",
  "Rent",
  "Mortgage",
  "Insurance",
  "Healthcare",
  "Education",
  "Personal Care",
  "Gifts",
  "Charity",
  "Investments",
  "Fees",
  "Taxes",
  "Other",
] as const;

export type Category = typeof CATEGORIES[number];

export type Transaction = {
  id: string;
  date: Date;
  description: string;
  amount: number;
  category: Category;
};
