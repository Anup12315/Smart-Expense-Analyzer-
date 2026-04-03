export type Category =
  | "Food & Dining"
  | "Transport / Travel"
  | "Shopping"
  | "Bills & Utilities"
  | "Entertainment"
  | "Healthcare / Medical"
  | "Groceries"
  | "Education"
  | "Salary / Income"
  | "Investment"
  | "Recharge / Internet"
  | "Rent / Housing"
  | "Fuel / Petrol"
  | "Subscriptions"
  | "Others";

export const CATEGORIES: Category[] = [
  "Food & Dining",
  "Transport / Travel",
  "Shopping",
  "Bills & Utilities",
  "Entertainment",
  "Healthcare / Medical",
  "Groceries",
  "Education",
  "Salary / Income",
  "Investment",
  "Recharge / Internet",
  "Rent / Housing",
  "Fuel / Petrol",
  "Subscriptions",
  "Others",
];

export interface Transaction {
  date: string;
  description: string;
  amount: number;
  type: "debit" | "credit";
  category?: Category; // Optional manual category
}

export interface CategorizedTransaction extends Transaction {
  category: Category;
  isAnomaly: boolean;
}

export interface CategoryBreakdown {
  [key: string]: number;
}

export interface AnomalyResult {
  anomalies: CategorizedTransaction[];
  anomalyCount: number;
  mean: number;
  stdDev: number;
  threshold: number;
}

export interface AgentReport {
  totalTransactions: number;
  totalSpent: number;
  totalIncome: number;
  categoryBreakdown: CategoryBreakdown;
  anomaliesDetected: number;
  highestSpendingCategory: string;
  insights: string[];
  transactions: CategorizedTransaction[];
  anomalies: CategorizedTransaction[];
}
