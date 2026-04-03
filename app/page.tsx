"use client";

import { useState, useCallback } from "react";
import { Sidebar } from "@/components/dashboard/sidebar";
import { StatCard } from "@/components/dashboard/stat-card";
import { TransactionTable } from "@/components/dashboard/transaction-table";
import { UploadPanel } from "@/components/dashboard/upload-panel";
import { SummaryReport } from "@/components/dashboard/summary-report";
import { ExpenseCharts } from "@/components/dashboard/expense-charts";
import { FilterBar } from "@/components/dashboard/filter-bar";
import { AddTransaction } from "@/components/dashboard/add-transaction";
import { runExpenseAgent } from "@/lib/agent/expense-agent";
import type { Transaction, AgentReport, Category } from "@/lib/types";
import {
  Receipt,
  TrendingDown,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [report, setReport] = useState<AgentReport | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<Category | "all">("all");
  const [showAnomaliesOnly, setShowAnomaliesOnly] = useState(false);

  const handleTransactionsLoaded = useCallback(
    (transactions: Transaction[]) => {
      const agentReport = runExpenseAgent(transactions);
      setReport(agentReport);
      setActiveTab("dashboard");
    },
    []
  );

  const filteredTransactions = report?.transactions.filter((t) => {
    if (showAnomaliesOnly && !t.isAnomaly) return false;
    if (categoryFilter !== "all" && t.category !== categoryFilter) return false;
    return true;
  });

  const renderContent = () => {
    // Add Transaction should always be accessible
    if (activeTab === "add-transaction") {
      // Get raw transactions from current report, preserving manual category if it was set
      const existingRawTransactions: Transaction[] = report?.transactions.map(t => ({
        date: t.date,
        description: t.description,
        amount: t.amount,
        type: t.type,
        category: t.category, // Preserve the category
      })) || [];
      
      return (
        <AddTransaction 
          onFinishAndAnalyze={handleTransactionsLoaded} 
          existingTransactions={existingRawTransactions}
        />
      );
    }

    if (!report) {
      return (
        <div className="flex h-full flex-col items-center justify-center gap-6 p-8">
          <div className="max-w-lg text-center">
            <h2 className="mb-2 text-2xl font-bold text-foreground">
              Welcome to Smart Expense Analyzer
            </h2>
            <p className="mb-8 text-muted-foreground">
              Upload your transaction data to get AI-powered insights,
              automatic categorization, and anomaly detection.
            </p>
          </div>
          <div className="w-full max-w-xl">
            <UploadPanel onTransactionsLoaded={handleTransactionsLoaded} />
          </div>
        </div>
      );
    }

    switch (activeTab) {

      case "dashboard":
        return (
          <div className="space-y-6 p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-foreground">
                  Dashboard Overview
                </h2>
                <p className="text-muted-foreground">
                  Analyze your financial transactions
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                title="Total Transactions"
                value={report.totalTransactions}
                icon={Receipt}
                variant="default"
              />
              <StatCard
                title="Total Expenses"
                value={`${report.totalSpent.toLocaleString()}`}
                icon={TrendingDown}
                variant="warning"
              />
              <StatCard
                title="Total Income"
                value={`${report.totalIncome.toLocaleString()}`}
                icon={TrendingUp}
                variant="success"
              />
              <StatCard
                title="Anomalies Detected"
                value={report.anomaliesDetected}
                icon={AlertTriangle}
                variant={
                  report.anomaliesDetected > 0 ? "destructive" : "default"
                }
              />
            </div>

            <ExpenseCharts report={report} />

            <TransactionTable
              transactions={report.transactions.slice(0, 10)}
              title="Recent Transactions"
            />
          </div>
        );

      case "transactions":
        return (
          <div className="space-y-6 p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-foreground">
                  All Transactions
                </h2>
                <p className="text-muted-foreground">
                  View and filter your transaction history
                </p>
              </div>
            </div>

            <FilterBar
              categoryFilter={categoryFilter}
              onCategoryChange={setCategoryFilter}
              showAnomaliesOnly={showAnomaliesOnly}
              onAnomaliesOnlyChange={setShowAnomaliesOnly}
              transactions={report.transactions}
            />

            <TransactionTable
              transactions={filteredTransactions || []}
              title={`Transactions (${filteredTransactions?.length || 0})`}
            />
          </div>
        );

      case "analytics":
        return (
          <div className="space-y-6 p-6">
            <div>
              <h2 className="text-2xl font-bold text-foreground">Analytics</h2>
              <p className="text-muted-foreground">
                Detailed spending analysis and trends
              </p>
            </div>

            <ExpenseCharts report={report} showDetailed />
          </div>
        );

      case "anomalies":
        return (
          <div className="space-y-6 p-6">
            <div>
              <h2 className="text-2xl font-bold text-foreground">
                Anomaly Detection
              </h2>
              <p className="text-muted-foreground">
                Unusual transactions flagged by the AI agent
              </p>
            </div>

            {report.anomalies.length > 0 ? (
              <TransactionTable
                transactions={report.anomalies}
                title={`Anomalies (${report.anomalies.length})`}
              />
            ) : (
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-12">
                <AlertTriangle className="mb-4 h-12 w-12 text-muted-foreground" />
                <p className="text-lg font-medium text-foreground">
                  No Anomalies Detected
                </p>
                <p className="text-muted-foreground">
                  All your transactions appear to be within normal range.
                </p>
              </div>
            )}
          </div>
        );

      case "report":
        return (
          <div className="space-y-6 p-6">
            <div>
              <h2 className="text-2xl font-bold text-foreground">
                Monthly Report
              </h2>
              <p className="text-muted-foreground">
                AI-generated summary and insights
              </p>
            </div>

            <SummaryReport report={report} />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="flex-1 overflow-auto">{renderContent()}</main>
    </div>
  );
}
