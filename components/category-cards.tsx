"use client"

import { Card } from "@/components/ui/card"
import { type Expense, CATEGORY_ICONS } from "@/lib/types"
import { calculateCategoryStats, getMonthlyExpenses, formatCurrency } from "@/lib/utils/expense-stats"
import { ArrowRight } from "lucide-react"
import Link from "next/link"

interface CategoryCardsProps {
  expenses: Expense[]
}

export function CategoryCards({ expenses }: CategoryCardsProps) {
  const monthlyExpenses = getMonthlyExpenses(expenses)
  const stats = calculateCategoryStats(monthlyExpenses)

  if (stats.length === 0) {
    return (
      <Card className="p-8 text-center">
        <p className="text-muted-foreground">Henüz harcama bulunmuyor</p>
      </Card>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {stats.map((stat) => (
        <Link key={stat.category} href={`/category/${encodeURIComponent(stat.category)}`}>
          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">{CATEGORY_ICONS[stat.category]}</span>
                  <h3 className="font-semibold">{stat.category}</h3>
                </div>
                <p className="text-2xl font-bold mb-1">{formatCurrency(stat.total)}</p>
                <p className="text-sm text-muted-foreground">
                  {stat.count} harcama • %{stat.percentage.toFixed(1)}
                </p>
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="mt-4 h-2 bg-secondary rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${stat.percentage}%`,
                  backgroundColor: stat.color,
                }}
              />
            </div>
          </Card>
        </Link>
      ))}
    </div>
  )
}
