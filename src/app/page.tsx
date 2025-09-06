"use client";

import { useState } from "react";
import type { Transaction } from "@/lib/types";
import { parseCsv } from "@/lib/csv-parser";
import { WelcomeScreen } from "@/components/dashboard/welcome-screen";
import { DashboardView } from "@/components/dashboard/dashboard-view";
import { AppHeader } from "@/components/layout/header";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [transactions, setTransactions] = useState<Transaction[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const [key, setKey] = useState(Date.now());

  const handleFileProcessed = async (file: File) => {
    setIsLoading(true);
    try {
      const fileContent = await file.text();
      const parsedTransactions = parseCsv(fileContent);

      if (parsedTransactions.length === 0) {
        toast({
          variant: "destructive",
          title: "File Error",
          description: "Could not find any transactions in the file. Please check the format.",
        });
        setIsLoading(false);
        return;
      }
      
      setTransactions(parsedTransactions);
      toast({
        title: "Success!",
        description: `Loaded ${parsedTransactions.length} transactions.`,
      });
    } catch (error) {
      console.error("Error processing file:", error);
      toast({
        variant: "destructive",
        title: "Oh no! Something went wrong.",
        description: "There was an issue parsing your file. Please ensure it's a valid CSV.",
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleReset = () => {
    setTransactions(null);
    setKey(Date.now()); // Reset file input
  };

  return (
    <>
      <AppHeader onReset={handleReset} showReset={!!transactions} />
      <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {transactions ? (
          <DashboardView transactions={transactions} setTransactions={setTransactions} />
        ) : (
          <WelcomeScreen key={key} onFileProcessed={handleFileProcessed} isLoading={isLoading} />
        )}
      </main>
    </>
  );
}
