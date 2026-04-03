"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Upload, FileJson, Sparkles } from "lucide-react";
import type { Transaction } from "@/lib/types";
import { sampleTransactions } from "@/lib/data/sample-transactions";

interface UploadPanelProps {
  onTransactionsLoaded: (transactions: Transaction[]) => void;
}

export function UploadPanel({ onTransactionsLoaded }: UploadPanelProps) {
  const [jsonInput, setJsonInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateTransactions = (data: unknown): Transaction[] => {
    if (!Array.isArray(data)) {
      throw new Error("Data must be an array of transactions");
    }

    return data.map((item, index) => {
      if (!item.date || !item.description || typeof item.amount !== "number") {
        throw new Error(
          `Invalid transaction at index ${index}: missing required fields`
        );
      }
      if (item.type !== "debit" && item.type !== "credit") {
        throw new Error(
          `Invalid transaction at index ${index}: type must be "debit" or "credit"`
        );
      }
      return {
        date: item.date,
        description: item.description,
        amount: item.amount,
        type: item.type,
      };
    });
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const data = JSON.parse(content);
        const transactions = validateTransactions(data);
        setError(null);
        onTransactionsLoaded(transactions);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to parse JSON");
      }
    };
    reader.readAsText(file);
  };

  const handleJsonSubmit = () => {
    try {
      const data = JSON.parse(jsonInput);
      const transactions = validateTransactions(data);
      setError(null);
      onTransactionsLoaded(transactions);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to parse JSON");
    }
  };

  const handleLoadSample = () => {
    setError(null);
    setJsonInput(JSON.stringify(sampleTransactions, null, 2));
    onTransactionsLoaded(sampleTransactions);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Upload className="h-5 w-5 text-primary" />
          Import Transactions
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleFileUpload}
            className="hidden"
          />
          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            className="gap-2"
          >
            <FileJson className="h-4 w-4" />
            Upload JSON File
          </Button>
          <Button onClick={handleLoadSample} className="gap-2">
            <Sparkles className="h-4 w-4" />
            Load Sample Transactions
          </Button>
        </div>

        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            Or paste JSON data directly:
          </p>
          <Textarea
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            placeholder={`[
  {
    "date": "2024-01-01",
    "description": "Swiggy order",
    "amount": 450,
    "type": "debit"
  }
]`}
            className="h-32 resize-none font-mono text-sm"
          />
          <Button
            variant="secondary"
            onClick={handleJsonSubmit}
            disabled={!jsonInput.trim()}
            className="w-full"
          >
            Analyze Transactions
          </Button>
        </div>

        {error && (
          <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
