"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  FileText,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  DollarSign,
} from "lucide-react";
import type { AgentReport } from "@/lib/types";

interface SummaryReportProps {
  report: AgentReport;
}

export function SummaryReport({ report }: SummaryReportProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <FileText className="h-5 w-5 text-primary" />
          Monthly Summary Report
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1 rounded-lg bg-muted/50 p-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <DollarSign className="h-4 w-4" />
              Total Spending
            </div>
            <p className="text-2xl font-bold text-foreground">
              {report.totalSpent.toLocaleString()}
            </p>
          </div>

          <div className="space-y-1 rounded-lg bg-muted/50 p-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <TrendingUp className="h-4 w-4" />
              Highest Category
            </div>
            <p className="text-2xl font-bold text-foreground">
              {report.highestSpendingCategory}
            </p>
          </div>

          <div className="space-y-1 rounded-lg bg-muted/50 p-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <AlertTriangle className="h-4 w-4" />
              Anomalies
            </div>
            <p className="text-2xl font-bold text-foreground">
              {report.anomaliesDetected}
            </p>
          </div>

          <div className="space-y-1 rounded-lg bg-muted/50 p-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <TrendingUp className="h-4 w-4 text-primary" />
              Net Savings
            </div>
            <p className="text-2xl font-bold text-primary">
              {(report.totalIncome - report.totalSpent).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-chart-3" />
            <h3 className="font-semibold text-foreground">AI Insights</h3>
          </div>
          <div className="space-y-2">
            {report.insights.map((insight, index) => (
              <div
                key={index}
                className="flex items-start gap-3 rounded-lg border border-border bg-card p-3"
              >
                <Badge
                  variant="outline"
                  className="mt-0.5 bg-primary/10 text-primary"
                >
                  {index + 1}
                </Badge>
                <p className="text-sm text-foreground">{insight}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="font-semibold text-foreground">Category Breakdown</h3>
          <div className="space-y-2">
            {Object.entries(report.categoryBreakdown)
              .sort(([, a], [, b]) => b - a)
              .map(([category, amount]) => {
                const percentage = Math.round(
                  (amount / report.totalSpent) * 100
                );
                return (
                  <div key={category} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-foreground">{category}</span>
                      <span className="text-muted-foreground">
                        {amount.toLocaleString()} ({percentage}%)
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full bg-primary transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
