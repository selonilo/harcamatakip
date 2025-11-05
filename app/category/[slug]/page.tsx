"use client"

import { useExpenses } from "@/lib/hooks/use-expenses"
import { type ExpenseCategory, CATEGORY_ICONS, CATEGORY_COLORS } from "@/lib/types"
import { formatCurrency, getMonthlyExpenses } from "@/lib/utils/expense-stats"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ArrowLeft, Trash2, Calendar, TrendingUp } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import { tr } from "date-fns/locale"
import Image from "next/image"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import * as React from 'react'

interface PageProps {
  params: { slug: string }
}

export default function CategoryDetailPage({ params }: any) {
  const { slug }: any = React.use(params)
  const category = decodeURIComponent(slug) as ExpenseCategory
  const { expenses, deleteExpense } = useExpenses()

  // Kategori harcamaları
  const categoryExpenses = expenses.filter((e) => e.category === category)
  const monthlyExpenses = getMonthlyExpenses(categoryExpenses)
  const totalAmount = monthlyExpenses.reduce((sum, e) => sum + e.amount, 0)
  const averageAmount = monthlyExpenses.length > 0 ? totalAmount / monthlyExpenses.length : 0

  // Son 30 gün için grafik verisi
  const last30Days = Array.from({ length: 30 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (29 - i))
    return date
  })

  const chartData = last30Days.map((date) => {
    const dayExpenses = categoryExpenses.filter((e) => {
      const expenseDate = new Date(e.date)
      return expenseDate.toDateString() === date.toDateString()
    })

    return {
      date: format(date, "d MMM", { locale: tr }),
      total: dayExpenses.reduce((sum, e) => sum + e.amount, 0),
    }
  })

  const handleDelete = (id: string) => {
    if (confirm("Bu harcamayı silmek istediğinizden emin misiniz?")) {
      deleteExpense(id)
    }
  }

  // Sıralama: en yeni önce
  const sortedExpenses = [...monthlyExpenses].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div className="flex items-center gap-3">
              <span className="text-4xl">{CATEGORY_ICONS[category]}</span>
              <div>
                <h1 className="text-2xl font-bold">{category}</h1>
                <p className="text-sm text-muted-foreground">{monthlyExpenses.length} harcama bu ay</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="space-y-6">
          {/* Stats */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="p-6">
              <p className="text-sm font-medium text-muted-foreground mb-2">Bu Ay Toplam</p>
              <h3 className="text-3xl font-bold">{formatCurrency(totalAmount)}</h3>
            </Card>
            <Card className="p-6">
              <p className="text-sm font-medium text-muted-foreground mb-2">Harcama Sayısı</p>
              <h3 className="text-3xl font-bold">{monthlyExpenses.length}</h3>
            </Card>
            <Card className="p-6">
              <p className="text-sm font-medium text-muted-foreground mb-2">Ortalama</p>
              <h3 className="text-3xl font-bold">{formatCurrency(averageAmount)}</h3>
            </Card>
          </div>

          {/* Chart */}
          {categoryExpenses.length > 0 && (
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Son 30 Gün Trendi
              </h3>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="date" className="text-xs" tick={{ fill: "hsl(var(--muted-foreground))" }} />
                  <YAxis className="text-xs" tick={{ fill: "hsl(var(--muted-foreground))" }} />
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value)}
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="total"
                    stroke={CATEGORY_COLORS[category]}
                    strokeWidth={2}
                    dot={{ fill: CATEGORY_COLORS[category] }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </Card>
          )}

          {/* Expense List */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Harcamalar</h3>
            {sortedExpenses.length === 0 ? (
              <Card className="p-8 text-center">
                <p className="text-muted-foreground">Bu kategoride henüz harcama yok</p>
              </Card>
            ) : (
              <div className="space-y-3">
                {sortedExpenses.map((expense) => (
                  <Card key={expense.id} className="p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-4">
                      {/* Receipt Image */}
                      {expense.receiptImage && (
                        <div className="relative w-16 h-20 flex-shrink-0 rounded overflow-hidden bg-muted">
                          <Image
                            src={expense.receiptImage || "/placeholder.svg"}
                            alt="Fiş"
                            fill
                            className="object-cover"
                          />
                        </div>
                      )}

                      {/* Details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div>
                            <h4 className="font-semibold text-lg">{formatCurrency(expense.amount)}</h4>
                            <p className="text-sm text-muted-foreground line-clamp-2">{expense.description}</p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(expense.id)}
                            className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          <span>{format(new Date(expense.date), "d MMMM yyyy", { locale: tr })}</span>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
