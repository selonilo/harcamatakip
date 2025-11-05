"use client"

import { Card } from "@/components/ui/card"
import type { Expense } from "@/lib/types"
import { getMonthlyExpenses } from "@/lib/utils/expense-stats"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts"
import { CATEGORY_COLORS } from "@/lib/types"

interface ExpenseChartProps {
  expenses: Expense[]
}

export function ExpenseChart({ expenses }: ExpenseChartProps) {
  const monthlyExpenses = getMonthlyExpenses(expenses)

  // Kategori bazlı veri
  const categoryData = monthlyExpenses.reduce(
    (acc, expense) => {
      const existing = acc.find((item) => item.category === expense.category)
      if (existing) {
        existing.total += expense.amount
      } else {
        acc.push({
          category: expense.category,
          total: expense.amount,
          color: CATEGORY_COLORS[expense.category],
        })
      }
      return acc
    },
    [] as Array<{ category: string; total: number; color: string }>,
  )

  categoryData.sort((a, b) => b.total - a.total)

  // Günlük harcama verisi (son 7 gün)
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - i))
    return date
  })

  const dailyData = last7Days.map((date) => {
    const dayExpenses = monthlyExpenses.filter((e) => {
      const expenseDate = new Date(e.date)
      return expenseDate.toDateString() === date.toDateString()
    })

    return {
      date: date.toLocaleDateString("tr-TR", { day: "numeric", month: "short" }),
      total: dayExpenses.reduce((sum, e) => sum + e.amount, 0),
    }
  })

  const renderLegend = (props: any) => {
    const { payload } = props
    return (
      <div className="flex flex-wrap gap-3 justify-center mt-4">
        {payload.map((entry: any, index: number) => (
          <div key={`legend-${index}`} className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="text-sm text-muted-foreground">{entry.value}</span>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Kategori Bazlı Harcamalar</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={categoryData}
              dataKey="total"
              nameKey="category"
              cx="50%"
              cy="50%"
              outerRadius={100}
              label={(entry) => `${(entry.percent * 100).toFixed(0)}%`}
            >
              {categoryData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip formatter={(value: number) => `${value.toLocaleString("tr-TR")}₺`} />
            <Legend content={renderLegend} />
          </PieChart>
        </ResponsiveContainer>
      </Card>

      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Son 7 Gün</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={dailyData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="date" className="text-xs" tick={{ fill: "hsl(var(--muted-foreground))" }} />
            <YAxis className="text-xs" tick={{ fill: "hsl(var(--muted-foreground))" }} />
            <Tooltip
              formatter={(value: number) => `${value.toLocaleString("tr-TR")}₺`}
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
              }}
            />
            <Bar dataKey="total" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  )
}
