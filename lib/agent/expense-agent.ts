import type { Transaction, AgentReport, CategoryBreakdown } from "../types";
import { categorizeTransactions } from "../tools/transaction-categorizer";
import { detectAnomalies } from "../tools/anomaly-detector";

export function runExpenseAgent(transactions: Transaction[]): AgentReport {
  // Step 1: Load and validate transaction dataset
  if (!transactions || transactions.length === 0) {
    return {
      totalTransactions: 0,
      totalSpent: 0,
      totalIncome: 0,
      categoryBreakdown: {},
      anomaliesDetected: 0,
      highestSpendingCategory: "N/A",
      insights: ["No transactions to analyze."],
      transactions: [],
      anomalies: [],
    };
  }

  // Step 2: Call transaction categorizer tool
  const categorizedTransactions = categorizeTransactions(transactions);

  // Step 3: Call anomaly detection tool
  const anomalyResult = detectAnomalies(categorizedTransactions);

  // Step 4: Generate structured report
  const totalSpent = categorizedTransactions
    .filter((t) => t.type === "debit")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalIncome = categorizedTransactions
    .filter((t) => t.type === "credit")
    .reduce((sum, t) => sum + t.amount, 0);

  // Calculate category breakdown (only for expenses)
  const categoryBreakdown: CategoryBreakdown = {};
  categorizedTransactions
    .filter((t) => t.type === "debit")
    .forEach((t) => {
      categoryBreakdown[t.category] = (categoryBreakdown[t.category] || 0) + t.amount;
    });

  // Find highest spending category
  let highestSpendingCategory = "N/A";
  let highestAmount = 0;
  for (const [category, amount] of Object.entries(categoryBreakdown)) {
    if (amount > highestAmount) {
      highestAmount = amount;
      highestSpendingCategory = category;
    }
  }

  // Generate insights
  const insights: string[] = [];

  if (totalSpent > 0) {
    // Calculate percentage for highest spending category
    const highestPercentage = Math.round((highestAmount / totalSpent) * 100);
    insights.push(
      `${highestSpendingCategory} expenses are ${highestPercentage}% of total spending.`
    );

    // Add income vs expense insight
    if (totalIncome > 0) {
      const savingsRate = Math.round(((totalIncome - totalSpent) / totalIncome) * 100);
      if (savingsRate > 0) {
        insights.push(`You saved ${savingsRate}% of your income this period.`);
      } else {
        insights.push(
          `You spent ${Math.abs(savingsRate)}% more than your income this period.`
        );
      }
    }

    // Add anomaly insight
    if (anomalyResult.anomalyCount > 0) {
      insights.push(
        `${anomalyResult.anomalyCount} unusual transaction(s) detected above the threshold of ${anomalyResult.threshold.toLocaleString()}.`
      );
    }

    // Add category-specific insights
    if (categoryBreakdown["Food"] && totalSpent > 0) {
      const foodPercentage = Math.round((categoryBreakdown["Food"] / totalSpent) * 100);
      if (foodPercentage > 30) {
        insights.push(
          `Food spending is ${foodPercentage}% of total - consider meal planning to reduce costs.`
        );
      }
    }

    if (categoryBreakdown["Entertainment"] && totalSpent > 0) {
      const entertainmentPercentage = Math.round(
        (categoryBreakdown["Entertainment"] / totalSpent) * 100
      );
      if (entertainmentPercentage > 15) {
        insights.push(
          `Entertainment spending is ${entertainmentPercentage}% - review subscription services.`
        );
      }
    }
  }

  return {
    totalTransactions: categorizedTransactions.length,
    totalSpent: Math.round(totalSpent * 100) / 100,
    totalIncome: Math.round(totalIncome * 100) / 100,
    categoryBreakdown,
    anomaliesDetected: anomalyResult.anomalyCount,
    highestSpendingCategory,
    insights,
    transactions: categorizedTransactions,
    anomalies: anomalyResult.anomalies,
  };
}
