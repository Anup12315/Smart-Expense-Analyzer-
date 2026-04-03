"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, CheckCircle, Trash2 } from "lucide-react";
import type { Transaction, Category } from "@/lib/types";
import { CATEGORIES } from "@/lib/types";

interface AddTransactionProps {
  onFinishAndAnalyze: (transactions: Transaction[]) => void;
  existingTransactions?: Transaction[];
}

export function AddTransaction({ onFinishAndAnalyze, existingTransactions = [] }: AddTransactionProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showForm, setShowForm] = useState(true);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split("T")[0],
    description: "",
    amount: "",
    type: "debit" as "debit" | "credit",
    category: "" as Category | "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.description || !formData.amount || !formData.date) return;

    const newTransaction: Transaction = {
      date: formData.date,
      description: formData.description,
      amount: parseFloat(formData.amount),
      type: formData.type,
      ...(formData.category && { category: formData.category }),
    };

    setTransactions((prev) => [...prev, newTransaction]);
    setFormData({
      date: new Date().toISOString().split("T")[0],
      description: "",
      amount: "",
      type: "debit",
      category: "",
    });
    setShowForm(false);
  };

  const handleAddAnother = () => {
    setShowForm(true);
  };

  const handleFinishAndAnalyze = () => {
    if (transactions.length > 0) {
      // Merge existing transactions with new ones
      const allTransactions = [...existingTransactions, ...transactions];
      onFinishAndAnalyze(allTransactions);
    }
  };

  const handleRemoveTransaction = (index: number) => {
    setTransactions((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-6 p-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Add Transactions</h2>
        <p className="text-muted-foreground">
          Manually enter your transactions one by one
        </p>
      </div>

      <div className="flex items-center gap-4">
        <Badge variant="secondary" className="px-4 py-2 text-sm">
          Transactions Added: {transactions.length}
        </Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Form Card */}
        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Plus className="h-5 w-5 text-primary" />
              {showForm ? "Enter Transaction Details" : "Transaction Added"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {showForm ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="date">Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, date: e.target.value }))
                    }
                    className="bg-input"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Category / Description</Label>
                  <Input
                    id="description"
                    list="categories-list"
                    type="text"
                    placeholder="Select or type a description"
                    value={formData.description}
                    onChange={(e) => {
                      const value = e.target.value;
                      const isCategory = CATEGORIES.includes(value as Category);
                      setFormData((prev) => ({
                        ...prev,
                        description: value,
                        category: isCategory ? (value as Category) : "",
                      }));
                    }}
                    className="bg-input"
                    required
                  />
                  <datalist id="categories-list">
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} />
                    ))}
                  </datalist>
                  <p className="text-xs text-muted-foreground">
                    Select from suggestions or type your own description
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="amount">Amount</Label>
                  <Input
                    id="amount"
                    type="number"
                    placeholder="Enter amount"
                    value={formData.amount}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        amount: e.target.value,
                      }))
                    }
                    className="bg-input"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="type">Transaction Type</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(value: "debit" | "credit") =>
                      setFormData((prev) => ({ ...prev, type: value }))
                    }
                  >
                    <SelectTrigger className="bg-input">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="debit">Debit (Expense)</SelectItem>
                      <SelectItem value="credit">Credit (Income)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button type="submit" className="w-full">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Transaction
                </Button>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <CheckCircle className="mb-3 h-12 w-12 text-primary" />
                  <p className="text-lg font-medium text-foreground">
                    Transaction Added Successfully!
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Would you like to add another transaction?
                  </p>
                </div>

                <div className="flex gap-3">
                  <Button
                    onClick={handleAddAnother}
                    variant="outline"
                    className="flex-1"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add Another
                  </Button>
                  <Button
                    onClick={handleFinishAndAnalyze}
                    className="flex-1"
                    disabled={transactions.length === 0}
                  >
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Finish & Analyze
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Preview Table Card */}
        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="text-lg">Transaction Preview</CardTitle>
          </CardHeader>
          <CardContent>
            {transactions.length > 0 ? (
              <div className="rounded-lg border border-border">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border hover:bg-transparent">
                      <TableHead className="text-muted-foreground">
                        Date
                      </TableHead>
                      <TableHead className="text-muted-foreground">
                        Description
                      </TableHead>
                      <TableHead className="text-right text-muted-foreground">
                        Amount
                      </TableHead>
                      <TableHead className="text-muted-foreground">
                        Type
                      </TableHead>
                      <TableHead className="w-10"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactions.map((t, index) => (
                      <TableRow key={index} className="border-border">
                        <TableCell className="font-mono text-sm">
                          {t.date}
                        </TableCell>
                        <TableCell className="max-w-[150px] truncate">
                          {t.description}
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {t.amount.toLocaleString()}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              t.type === "debit" ? "destructive" : "default"
                            }
                            className={
                              t.type === "credit"
                                ? "bg-primary/20 text-primary"
                                : ""
                            }
                          >
                            {t.type}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            onClick={() => handleRemoveTransaction(index)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="mb-4 rounded-full bg-muted p-4">
                  <Plus className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground">
                  No transactions added yet.
                </p>
                <p className="text-sm text-muted-foreground">
                  Fill out the form to add your first transaction.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Action Buttons */}
      {transactions.length > 0 && showForm && (
        <div className="flex justify-end gap-3">
          <Button
            onClick={handleFinishAndAnalyze}
            size="lg"
            className="px-8"
          >
            <CheckCircle className="mr-2 h-5 w-5" />
            Finish & Analyze ({transactions.length} transactions)
          </Button>
        </div>
      )}
    </div>
  );
}
