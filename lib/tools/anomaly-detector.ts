import type { CategorizedTransaction, AnomalyResult } from "../types";

function calculateMean(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, val) => sum + val, 0) / values.length;
}

function calculateStdDev(values: number[], mean: number): number {
  if (values.length === 0) return 0;
  const squaredDiffs = values.map((val) => Math.pow(val - mean, 2));
  const avgSquaredDiff = squaredDiffs.reduce((sum, val) => sum + val, 0) / values.length;
  return Math.sqrt(avgSquaredDiff);
}

function calculateMedian(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function calculateIQR(values: number[]): { q1: number; q3: number; iqr: number } {
  if (values.length < 4) return { q1: 0, q3: 0, iqr: 0 };
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const lowerHalf = sorted.slice(0, mid);
  const upperHalf = sorted.length % 2 !== 0 ? sorted.slice(mid + 1) : sorted.slice(mid);
  const q1 = calculateMedian(lowerHalf);
  const q3 = calculateMedian(upperHalf);
  return { q1, q3, iqr: q3 - q1 };
}

export function detectAnomalies(
  transactions: CategorizedTransaction[]
): AnomalyResult {
  // Only consider debit transactions for anomaly detection
  const debits = transactions.filter((t) => t.type === "debit");
  const amounts = debits.map((t) => t.amount);

  const mean = calculateMean(amounts);
  const stdDev = calculateStdDev(amounts, mean);
  const median = calculateMedian(amounts);
  const { q1, q3, iqr } = calculateIQR(amounts);

  // Use multiple methods for anomaly detection:
  // 1. Statistical: mean + 1.5 * stdDev (more sensitive than 2*stdDev)
  // 2. IQR method: q3 + 1.5 * iqr (box plot outlier detection)
  // 3. Relative: more than 3x the median
  const statisticalThreshold = mean + 1.5 * stdDev;
  const iqrThreshold = iqr > 0 ? q3 + 1.5 * iqr : Infinity;
  const relativeThreshold = median * 3;

  // Use the most lenient threshold that still catches outliers
  // But ensure at least one method flags it as anomalous
  const threshold = Math.min(
    statisticalThreshold,
    iqrThreshold,
    relativeThreshold
  );

  const anomalies: CategorizedTransaction[] = [];

  // Mark anomalies in the original transactions array
  transactions.forEach((transaction) => {
    if (transaction.type === "debit") {
      const isStatisticalAnomaly = transaction.amount > statisticalThreshold;
      const isIQRAnomaly = iqr > 0 && transaction.amount > iqrThreshold;
      const isRelativeAnomaly = transaction.amount > relativeThreshold;
      
      // Flag as anomaly if it triggers any detection method
      if (isStatisticalAnomaly || isIQRAnomaly || isRelativeAnomaly) {
        transaction.isAnomaly = true;
        anomalies.push(transaction);
      }
    }
  });

  return {
    anomalies,
    anomalyCount: anomalies.length,
    mean: Math.round(mean * 100) / 100,
    stdDev: Math.round(stdDev * 100) / 100,
    threshold: Math.round(threshold * 100) / 100,
  };
}
