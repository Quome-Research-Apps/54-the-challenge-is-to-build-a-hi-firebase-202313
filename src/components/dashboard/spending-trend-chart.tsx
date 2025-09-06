"use client"

import * as React from "react"
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts"
import type { Transaction } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { format } from "date-fns";

type SpendingTrendChartProps = {
  transactions: Transaction[];
  className?: string;
};

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)
}

export function SpendingTrendChart({ transactions, className }: SpendingTrendChartProps) {
  const chartData = React.useMemo(() => {
    const monthlySpending = transactions
      .filter(tx => tx.amount < 0)
      .reduce((acc, tx) => {
        const month = format(tx.date, "yyyy-MM");
        acc[month] = (acc[month] || 0) + Math.abs(tx.amount);
        return acc;
      }, {} as Record<string, number>);

    return Object.entries(monthlySpending)
      .map(([month, total]) => ({
        name: format(new Date(month + "-02"), "MMM yy"), // Use day 2 to avoid timezone issues
        total,
      }))
      .sort((a,b) => new Date(a.name).getTime() - new Date(b.name).getTime());
  }, [transactions]);
  
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Spending Trend</CardTitle>
        <CardDescription>
          Your expenses over time.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {chartData.length > 1 ? (
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
              <defs>
                <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis
                dataKey="name"
                stroke="hsl(var(--foreground))"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="hsl(var(--foreground))"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `$${value}`}
              />
              <Tooltip
                cursor={{ stroke: 'hsl(var(--primary))', strokeWidth: 1, strokeDasharray: '3 3' }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="rounded-lg border bg-background p-2 shadow-sm">
                        <div className="font-bold text-foreground">
                           {formatCurrency(payload[0].value as number)}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {payload[0].payload.name}
                        </div>
                      </div>
                    )
                  }
                  return null
                }}
              />
              <Area type="monotone" dataKey="total" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorTotal)" />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-[350px] w-full items-center justify-center text-muted-foreground">
            Not enough data for a trend analysis.
          </div>
        )}
      </CardContent>
    </Card>
  )
}
