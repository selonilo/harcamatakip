"use client"

import { Card } from "@/components/ui/card"
import type { Expense } from "@/lib/types"
import { formatCurrency, getTotalAmount, getMonthlyExpenses } from "@/lib/utils/expense-stats"
import { TrendingUp, TrendingDown, Wallet, Calendar } from "lucide-react"

interface DashboardStatsProps {
  expenses: Expense[]
}

export function DashboardStats({ expenses }: DashboardStatsProps) {
  const monthlyExpenses = getMonthlyExpenses(expenses)
  const totalThisMonth = getTotalAmount(monthlyExpenses)
  const totalAllTime = getTotalAmount(expenses)
  const expenseCount = monthlyExpenses.length

  // Geçen ay ile karşılaştırma
  const lastMonth = new Date()
  lastMonth.setMonth(lastMonth.getMonth() - 1)
  const lastMonthExpenses = getMonthlyExpenses(expenses, lastMonth)
  const lastMonthTotal = getTotalAmount(lastMonthExpenses)
  const percentageChange = lastMonthTotal > 0 ? ((totalThisMonth - lastMonthTotal) / lastMonthTotal) * 100 : 0

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Bu Ay Toplam</p>
            <h3 className="text-2xl font-bold mt-2">{formatCurrency(totalThisMonth)}</h3>
          </div>
          <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
            <Wallet className="h-6 w-6 text-primary" />
          </div>
        </div>
        {percentageChange !== 0 && (
          <div className="flex items-center gap-1 mt-4">
            {percentageChange > 0 ? (
              <>
                <TrendingUp className="h-4 w-4 text-destructive" />
                <span className="text-sm text-destructive font-medium">
                  %{Math.abs(percentageChange).toFixed(1)} artış
                </span>
              </>
            ) : (
              <>
                <TrendingDown className="h-4 w-4 text-primary" />
                <span className="text-sm text-primary font-medium">
                  %{Math.abs(percentageChange).toFixed(1)} azalış
                </span>
              </>
            )}
            <span className="text-sm text-muted-foreground ml-1">geçen aya göre</span>
          </div>
        )}
      </Card>

      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Harcama Sayısı</p>
            <h3 className="text-2xl font-bold mt-2">{expenseCount}</h3>
          </div>
          <div className="h-12 w-12 rounded-full bg-chart-2/10 flex items-center justify-center">
            <Calendar className="h-6 w-6 text-chart-2" />
          </div>
        </div>
        <p className="text-sm text-muted-foreground mt-4">Bu ay {expenseCount} adet harcama</p>
      </Card>

      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Ortalama Harcama</p>
            <h3 className="text-2xl font-bold mt-2">
              {formatCurrency(expenseCount > 0 ? totalThisMonth / expenseCount : 0)}
            </h3>
          </div>
          <div className="h-12 w-12 rounded-full bg-chart-3/10 flex items-center justify-center">
            <TrendingUp className="h-6 w-6 text-chart-3" />
          </div>
        </div>
        <p className="text-sm text-muted-foreground mt-4">Harcama başına ortalama</p>
      </Card>

      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Toplam Harcama</p>
            <h3 className="text-2xl font-bold mt-2">{formatCurrency(totalAllTime)}</h3>
          </div>
          <div className="h-12 w-12 rounded-full bg-chart-4/10 flex items-center justify-center">
            <Wallet className="h-6 w-6 text-chart-4" />
          </div>
        </div>
        <p className="text-sm text-muted-foreground mt-4">Tüm zamanlar</p>
      </Card>
    </div>
  )
}
