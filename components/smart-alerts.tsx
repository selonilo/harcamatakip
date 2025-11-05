"use client"
import { Alert, AlertDescription } from "@/components/ui/alert"
import type { Expense } from "@/lib/types"
import { calculateCategoryStats, getMonthlyExpenses, formatCurrency } from "@/lib/utils/expense-stats"
import { AlertTriangle, TrendingUp, Info } from "lucide-react"

interface SmartAlertsProps {
  expenses: Expense[]
}

export function SmartAlerts({ expenses }: SmartAlertsProps) {
  const monthlyExpenses = getMonthlyExpenses(expenses)
  const stats = calculateCategoryStats(monthlyExpenses)

  const alerts: Array<{ type: "warning" | "info" | "success"; message: string }> = []

  // Yüksek harcama uyarıları
  stats.forEach((stat) => {
    if (stat.total > 500) {
      alerts.push({
        type: "warning",
        message: `Bu ay ${stat.category} kategorisinde ${formatCurrency(stat.total)} harcadınız!`,
      })
    }
  })

  // En çok harcanan kategori
  if (stats.length > 0) {
    const topCategory = stats[0]
    alerts.push({
      type: "info",
      message: `En çok harcama yaptığınız kategori: ${topCategory.category} (${formatCurrency(topCategory.total)})`,
    })
  }

  // Harcama sayısı bilgisi
  if (monthlyExpenses.length > 20) {
    alerts.push({
      type: "info",
      message: `Bu ay ${monthlyExpenses.length} adet harcama yaptınız. Oldukça aktif bir ay!`,
    })
  }

  if (alerts.length === 0) {
    return null
  }

  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold">Akıllı Uyarılar</h3>
      {alerts.map((alert, index) => (
        <Alert
          key={index}
          className={alert.type === "warning" ? "border-accent bg-accent/10" : "border-primary bg-primary/10"}
        >
          {alert.type === "warning" ? (
            <AlertTriangle className="h-4 w-4 text-accent" />
          ) : alert.type === "success" ? (
            <TrendingUp className="h-4 w-4 text-primary" />
          ) : (
            <Info className="h-4 w-4 text-primary" />
          )}
          <AlertDescription className="ml-2">{alert.message}</AlertDescription>
        </Alert>
      ))}
    </div>
  )
}
