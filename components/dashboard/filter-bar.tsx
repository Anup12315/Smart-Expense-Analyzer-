"use client";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Download, Filter, AlertTriangle } from "lucide-react";
import type { CategorizedTransaction, Category } from "@/lib/types";

interface FilterBarProps {
  categoryFilter: Category | "all";
  onCategoryChange: (category: Category | "all") => void;
  showAnomaliesOnly: boolean;
  onAnomaliesOnlyChange: (show: boolean) => void;
  transactions: CategorizedTransaction[];
}

const categories: (Category | "all")[] = [
  "all",
  "Food",
  "Transport",
  "Shopping",
  "Bills",
  "Entertainment",
  "Healthcare",
  "Salary / Income",
  "Others",
];

export function FilterBar({
  categoryFilter,
  onCategoryChange,
  showAnomaliesOnly,
  onAnomaliesOnlyChange,
  transactions,
}: FilterBarProps) {
  const exportToCSV = () => {
    const headers = ["Date", "Description", "Amount", "Type", "Category", "Anomaly"];
    const rows = transactions.map((t) => [
      t.date,
      t.description,
      t.amount.toString(),
      t.type,
      t.category,
      t.isAnomaly ? "Yes" : "No",
    ]);

    const csvContent = [headers, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);

    link.setAttribute("href", url);
    link.setAttribute("download", `transactions_${new Date().toISOString().split("T")[0]}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Card>
      <CardContent className="flex flex-wrap items-center gap-4 p-4">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">Filters:</span>
        </div>

        <div className="flex items-center gap-2">
          <Label
            htmlFor="category-filter"
            className="text-sm text-muted-foreground"
          >
            Category
          </Label>
          <Select
            value={categoryFilter}
            onValueChange={(value) => onCategoryChange(value as Category | "all")}
          >
            <SelectTrigger id="category-filter" className="w-[180px]">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category === "all" ? "All Categories" : category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <Switch
            id="anomalies-only"
            checked={showAnomaliesOnly}
            onCheckedChange={onAnomaliesOnlyChange}
          />
          <Label
            htmlFor="anomalies-only"
            className="flex cursor-pointer items-center gap-1.5 text-sm text-muted-foreground"
          >
            <AlertTriangle className="h-4 w-4" />
            Anomalies Only
          </Label>
        </div>

        <div className="ml-auto">
          <Button variant="outline" onClick={exportToCSV} className="gap-2">
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
