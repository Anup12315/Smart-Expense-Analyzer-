"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { CategorizedTransaction, Category } from "@/lib/types";
import { AlertTriangle } from "lucide-react";

interface TransactionTableProps {
  transactions: CategorizedTransaction[];
  title?: string;
  showAnomalyFilter?: boolean;
}

const categoryColors: Record<Category, string> = {
  Food: "bg-chart-3/20 text-chart-3 border-chart-3/30",
  Transport: "bg-chart-2/20 text-chart-2 border-chart-2/30",
  Shopping: "bg-chart-4/20 text-chart-4 border-chart-4/30",
  Bills: "bg-chart-5/20 text-chart-5 border-chart-5/30",
  Entertainment: "bg-primary/20 text-primary border-primary/30",
  Healthcare: "bg-chart-1/20 text-chart-1 border-chart-1/30",
  "Salary / Income": "bg-primary/20 text-primary border-primary/30",
  Others: "bg-muted text-muted-foreground border-border",
};

export function TransactionTable({
  transactions,
  title = "Recent Transactions",
}: TransactionTableProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold">{title}</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground">Date</TableHead>
                <TableHead className="text-muted-foreground">
                  Description
                </TableHead>
                <TableHead className="text-right text-muted-foreground">
                  Amount
                </TableHead>
                <TableHead className="text-muted-foreground">
                  Category
                </TableHead>
                <TableHead className="text-center text-muted-foreground">
                  Status
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="py-8 text-center text-muted-foreground"
                  >
                    No transactions to display
                  </TableCell>
                </TableRow>
              ) : (
                transactions.map((transaction, index) => (
                  <TableRow
                    key={`${transaction.date}-${index}`}
                    className={cn(
                      "border-border transition-colors",
                      transaction.isAnomaly &&
                        "bg-destructive/5 hover:bg-destructive/10"
                    )}
                  >
                    <TableCell className="font-medium text-foreground">
                      {formatDate(transaction.date)}
                    </TableCell>
                    <TableCell className="text-foreground">
                      {transaction.description}
                    </TableCell>
                    <TableCell
                      className={cn(
                        "text-right font-semibold",
                        transaction.type === "credit"
                          ? "text-primary"
                          : "text-foreground"
                      )}
                    >
                      {transaction.type === "credit" ? "+" : "-"}
                      {transaction.amount.toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={cn(
                          "font-medium",
                          categoryColors[transaction.category]
                        )}
                      >
                        {transaction.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      {transaction.isAnomaly ? (
                        <div className="flex items-center justify-center gap-1.5 text-destructive">
                          <AlertTriangle className="h-4 w-4" />
                          <span className="text-xs font-medium">Anomaly</span>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          Normal
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
