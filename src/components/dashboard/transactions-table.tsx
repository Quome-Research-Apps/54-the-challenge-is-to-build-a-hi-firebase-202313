"use client";

import { useState, useMemo, Dispatch, SetStateAction, useTransition } from "react";
import type { Transaction, Category } from "@/lib/types";
import { CATEGORIES } from "@/lib/types";
import { categorizeTransactions } from "@/ai/flows/categorize-transactions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2, ArrowUpDown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

type TransactionsTableProps = {
  transactions: Transaction[];
  setTransactions: Dispatch<SetStateAction<Transaction[] | null>>;
};

type SortKey = keyof Transaction | null;
type SortDirection = "asc" | "desc";

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
};

export function TransactionsTable({ transactions, setTransactions }: TransactionsTableProps) {
  const { toast } = useToast();
  const [categorizingIds, setCategorizingIds] = useState<Set<string>>(new Set());
  const [isBatchCategorizing, setIsBatchCategorizing] = useState(false);
  const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: SortDirection }>({ key: 'date', direction: 'desc' });
  const [isPending, startTransition] = useTransition();

  const sortedTransactions = useMemo(() => {
    let sortableItems = [...transactions];
    if (sortConfig.key !== null) {
      sortableItems.sort((a, b) => {
        const valA = a[sortConfig.key as keyof Transaction];
        const valB = b[sortConfig.key as keyof Transaction];
        if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
        if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return sortableItems;
  }, [transactions, sortConfig]);

  const requestSort = (key: SortKey) => {
    let direction: SortDirection = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };
  
  const handleCategoryChange = (transactionId: string, newCategory: Category) => {
    startTransition(() => {
        setTransactions(prev => 
            prev!.map(tx => tx.id === transactionId ? { ...tx, category: newCategory } : tx)
        );
    });
  };

  const handleAutoCategorize = async (transaction: Transaction) => {
    setCategorizingIds(prev => new Set(prev).add(transaction.id));
    try {
      const result = await categorizeTransactions({ transactionDescription: transaction.description });
      if (result.category && CATEGORIES.includes(result.category as Category)) {
        handleCategoryChange(transaction.id, result.category as Category);
      } else {
        toast({ variant: "destructive", title: "AI Error", description: `Could not categorize: ${result.category}` });
      }
    } catch (error) {
      toast({ variant: "destructive", title: "AI Error", description: "The AI assistant failed to respond." });
    } finally {
      setCategorizingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(transaction.id);
        return newSet;
      });
    }
  };

  const handleBatchCategorize = async () => {
    const uncategorized = transactions.filter(tx => tx.category === 'Other');
    if (uncategorized.length === 0) {
      toast({ title: "All set!", description: "No transactions are marked as 'Other'." });
      return;
    }

    setIsBatchCategorizing(true);
    const promises = uncategorized.map(tx => 
      categorizeTransactions({ transactionDescription: tx.description })
        .then(result => ({ id: tx.id, newCategory: result.category as Category}))
        .catch(() => ({ id: tx.id, newCategory: 'Other' as Category }))
    );

    const results = await Promise.all(promises);
    
    startTransition(() => {
        setTransactions(prev => {
            const updated = new Map(prev!.map(tx => [tx.id, tx]));
            results.forEach(({ id, newCategory }) => {
                if (updated.has(id) && CATEGORIES.includes(newCategory)) {
                    updated.get(id)!.category = newCategory;
                }
            });
            return Array.from(updated.values());
        });
    });

    setIsBatchCategorizing(false);
    toast({ title: "Batch complete", description: `Categorized ${uncategorized.length} transactions.` });
  };
  
  const uncategorizedCount = useMemo(() => transactions.filter(tx => tx.category === 'Other').length, [transactions]);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
                <CardTitle>All Transactions</CardTitle>
                <CardDescription>View, sort, and categorize your spending.</CardDescription>
            </div>
            {uncategorizedCount > 0 && (
                <Button onClick={handleBatchCategorize} disabled={isBatchCategorizing}>
                    {isBatchCategorizing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                    Auto-Categorize All ({uncategorizedCount})
                </Button>
            )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                    <Button variant="ghost" onClick={() => requestSort('date')}>
                        Date <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                </TableHead>
                <TableHead>
                    <Button variant="ghost" onClick={() => requestSort('description')}>
                        Description <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                </TableHead>
                <TableHead className="text-right">
                    <Button variant="ghost" onClick={() => requestSort('amount')}>
                        Amount <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                </TableHead>
                <TableHead>
                    <Button variant="ghost" onClick={() => requestSort('category')}>
                        Category <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedTransactions.map(tx => (
                <TableRow key={tx.id}>
                  <TableCell className="whitespace-nowrap">{new Date(tx.date).toLocaleDateString()}</TableCell>
                  <TableCell>{tx.description}</TableCell>
                  <TableCell className={`text-right font-medium ${tx.amount > 0 ? 'text-green-500' : 'text-foreground'}`}>
                    {formatCurrency(tx.amount)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                       <Select value={tx.category} onValueChange={(value: Category) => handleCategoryChange(tx.id, value)}>
                        <SelectTrigger className="w-[150px]">
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {CATEGORIES.map(cat => (
                            <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button variant="ghost" size="icon" onClick={() => handleAutoCategorize(tx)} disabled={categorizingIds.has(tx.id)}>
                        {categorizingIds.has(tx.id) ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Sparkles className="h-4 w-4 text-accent" />
                        )}
                        <span className="sr-only">Auto-categorize</span>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
