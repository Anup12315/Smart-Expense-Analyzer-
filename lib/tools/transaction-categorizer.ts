import type { Transaction, Category, CategorizedTransaction } from "../types";

const categoryKeywords: Record<Category, string[]> = {
  "Food & Dining": [
    "swiggy",
    "zomato",
    "restaurant",
    "food",
    "pizza",
    "burger",
    "cafe",
    "coffee",
    "starbucks",
    "mcdonalds",
    "kfc",
    "dominos",
    "subway",
    "dining",
    "lunch",
    "dinner",
    "breakfast",
    "eat",
    "meal",
    "biryani",
    "dosa",
  ],
  "Transport / Travel": [
    "uber",
    "ola",
    "metro",
    "bus",
    "train",
    "taxi",
    "lyft",
    "cab",
    "parking",
    "toll",
    "flight",
    "airline",
    "rapido",
    "travel",
    "trip",
    "vacation",
    "hotel",
    "booking",
  ],
  Shopping: [
    "amazon",
    "flipkart",
    "myntra",
    "shopping",
    "mall",
    "store",
    "retail",
    "ebay",
    "walmart",
    "target",
    "clothes",
    "fashion",
    "electronics",
    "gadget",
    "ajio",
    "nykaa",
  ],
  "Bills & Utilities": [
    "electricity",
    "water bill",
    "gas bill",
    "utility",
    "maintenance",
    "society",
  ],
  Entertainment: [
    "netflix",
    "spotify",
    "movie",
    "cinema",
    "theatre",
    "concert",
    "game",
    "gaming",
    "playstation",
    "xbox",
    "disney",
    "hotstar",
    "prime video",
    "youtube premium",
    "party",
    "club",
  ],
  "Healthcare / Medical": [
    "hospital",
    "doctor",
    "medicine",
    "pharmacy",
    "medical",
    "health",
    "clinic",
    "dentist",
    "gym",
    "fitness",
    "wellness",
    "apollo",
    "diagnostic",
    "test",
    "lab",
  ],
  Groceries: [
    "grocery",
    "supermarket",
    "bigbasket",
    "blinkit",
    "zepto",
    "instamart",
    "vegetables",
    "fruits",
    "milk",
    "dmart",
    "reliance fresh",
  ],
  Education: [
    "school",
    "college",
    "university",
    "course",
    "udemy",
    "coursera",
    "book",
    "tuition",
    "class",
    "exam",
    "certification",
  ],
  "Salary / Income": [
    "salary",
    "income",
    "wage",
    "bonus",
    "dividend",
    "interest",
    "refund",
    "cashback",
    "deposit",
    "transfer received",
    "payment received",
  ],
  Investment: [
    "mutual fund",
    "stock",
    "share",
    "sip",
    "investment",
    "zerodha",
    "groww",
    "fd",
    "fixed deposit",
    "ppf",
    "nps",
  ],
  "Recharge / Internet": [
    "recharge",
    "internet",
    "wifi",
    "broadband",
    "phone",
    "mobile",
    "airtel",
    "jio",
    "vodafone",
    "vi",
    "bsnl",
    "data pack",
  ],
  "Rent / Housing": [
    "rent",
    "housing",
    "apartment",
    "flat",
    "landlord",
    "lease",
    "accommodation",
  ],
  "Fuel / Petrol": [
    "fuel",
    "petrol",
    "diesel",
    "gas station",
    "hp",
    "indian oil",
    "bharat petroleum",
    "shell",
    "cng",
  ],
  Subscriptions: [
    "subscription",
    "membership",
    "premium",
    "annual",
    "monthly plan",
  ],
  Others: [],
};

export function categorizeTransaction(transaction: Transaction): Category {
  // If manual category is provided, use it
  if (transaction.category) {
    return transaction.category;
  }

  const description = transaction.description.toLowerCase();

  // Check if it's income based on type
  if (transaction.type === "credit") {
    return "Salary / Income";
  }

  // Check keywords for each category
  for (const [category, keywords] of Object.entries(categoryKeywords)) {
    if (category === "Others") continue;
    for (const keyword of keywords) {
      if (description.includes(keyword.toLowerCase())) {
        return category as Category;
      }
    }
  }

  return "Others";
}

export function categorizeTransactions(
  transactions: Transaction[]
): CategorizedTransaction[] {
  return transactions.map((transaction) => ({
    ...transaction,
    category: categorizeTransaction(transaction),
    isAnomaly: false,
  }));
}
