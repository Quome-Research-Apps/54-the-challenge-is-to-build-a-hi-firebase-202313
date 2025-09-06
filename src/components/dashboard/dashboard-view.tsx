"use client";

import type { Dispatch, SetStateAction } from "react";
import type { Transaction } from "@/lib/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SummaryCards } from "./summary-cards";
import { CategoryChart } from "./category-chart";
import { SpendingTrendChart } from "./spending-trend-chart";
import { TransactionsTable } from "./transactions-table";

type DashboardViewProps = {
  transactions: Transaction[];
  setTransactions: Dispatch<SetStateAction<Transaction[] | null>>;
};

export function DashboardView({ transactions, setTransactions }: DashboardViewProps) {
  return (
    <Tabs defaultValue="overview" className="space-y-4">
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="transactions">Transactions</TabsTrigger>
      </TabsList>
      
      <TabsContent value="overview" className="space-y-4">
        <SummaryCards transactions={transactions} />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          <CategoryChart transactions={transactions} className="lg:col-span-4" />
          <SpendingTrendChart transactions={transactions} className="lg:col-span-3" />
        </div>
      </TabsContent>
      
      <TabsContent value="transactions">
        <TransactionsTable transactions={transactions} setTransactions={setTransactions} />
      </TabsContent>
    </Tabs>
  );
}
