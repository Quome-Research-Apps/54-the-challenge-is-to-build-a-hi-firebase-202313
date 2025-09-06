"use client";

import { useMemo } from "react";
import type { Transaction } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowDownCircle, ArrowUpCircle, Banknote, Scale } from "lucide-react";

type SummaryCardsProps = {
  transactions: Transaction[];
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
};

export function SummaryCards({ transactions }: SummaryCardsProps) {
  const summary = useMemo(() => {
    return transactions.reduce(
      (acc, tx) => {
        if (tx.amount > 0) {
          acc.income += tx.amount;
        } else {
          acc.expenses += tx.amount;
        }
        acc.net += tx.amount;
        return acc;
      },
      { income: 0, expenses: 0, net: 0 }
    );
  }, [transactions]);

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Income</CardTitle>
          <ArrowUpCircle className="h-4 w-4 text-green-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-500">
            {formatCurrency(summary.income)}
          </div>
          <p className="text-xs text-muted-foreground">
            All positive transactions
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
          <ArrowDownCircle className="h-4 w-4 text-red-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-red-500">
            {formatCurrency(summary.expenses)}
          </div>
          <p className="text-xs text-muted-foreground">
            All negative transactions
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Net Flow</CardTitle>
          <Scale className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${summary.net >= 0 ? 'text-foreground' : 'text-red-500'}`}>
            {formatCurrency(summary.net)}
          </div>
          <p className="text-xs text-muted-foreground">
            Income minus expenses
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
