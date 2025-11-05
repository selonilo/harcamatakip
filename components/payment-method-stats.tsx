"use client"

import { Card } from "@/components/ui/card"
import { calculatePaymentMethodStats, formatCurrency } from "@/lib/utils/expense-stats"
import type { Expense } from "@/lib/types"
import { CreditCard, Wallet } from "lucide-react"

interface PaymentMethodStatsProps {
  expenses: Expense[]
}

const PAYMENT_METHOD_ICONS: Record<string, string> = {
  "En Para": "💳",
  Garanti: "💳",
  Halkbank: "💳",
  Ziraat: "💳",
  QNB: "💳",
  Nakit: "💵",
  Belirtilmemiş: "❓",
}

const PAYMENT_METHOD_COLORS: Record<string, string> = {
  "En Para": "bg-blue-500",
  Garanti: "bg-green-500",
  Halkbank: "bg-red-500",
  Ziraat: "bg-yellow-500",
  QNB: "bg-purple-500",
  Nakit: "bg-emerald-500",
  Belirtilmemiş: "bg-gray-500",
}

/*
 * BACKEND ENTEGRASYONU:
 * Bu bileşen ödeme yöntemi istatistiklerini gösterir
 *
 * API Endpoint:
 * GET /api/statistics/payment-methods
 * Query Params: ?startDate=ISO8601&endDate=ISO8601 (opsiyonel)
 * Response: List<PaymentMethodStatsDTO>
 *
 * Kullanım örneği:
 * const fetchPaymentStats = async () => {
 *   const response = await fetch(
 *     `${process.env.NEXT_PUBLIC_API_URL}/statistics/payment-methods`,
 *     { headers: { 'Authorization': `Bearer ${token}` } }
 *   )
 *   const stats: PaymentMethodStats[] = await response.json()
 *   return stats
 * }
 */
export function PaymentMethodStats({ expenses }: PaymentMethodStatsProps) {
  // LocalStorage'dan gelen expenses ile hesaplama (geçici)
  const stats = calculatePaymentMethodStats(expenses)

  // BACKEND ENTEGRASYONU:
  // const [stats, setStats] = useState<PaymentMethodStats[]>([])
  // const [isLoading, setIsLoading] = useState(true)
  //
  // useEffect(() => {
  //   const fetchStats = async () => {
  //     try {
  //       const response = await fetch(
  //         `${process.env.NEXT_PUBLIC_API_URL}/statistics/payment-methods`,
  //         { headers: { 'Authorization': `Bearer ${token}` } }
  //       )
  //       const data: PaymentMethodStats[] = await response.json()
  //       setStats(data)
  //     } catch (error) {
  //       console.error('İstatistikler yüklenemedi:', error)
  //     } finally {
  //       setIsLoading(false)
  //     }
  //   }
  //   fetchStats()
  // }, [])

  if (stats.length === 0) {
    return null
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <CreditCard className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-semibold">Ödeme Yöntemleri</h2>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.method} className="p-4 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <div
                  className={`h-10 w-10 rounded-full ${PAYMENT_METHOD_COLORS[stat.method] || "bg-gray-500"} flex items-center justify-center text-white text-xl`}
                >
                  {stat.method === "Nakit" ? <Wallet className="h-5 w-5" /> : <CreditCard className="h-5 w-5" />}
                </div>
                <div>
                  <h3 className="font-semibold text-sm">{stat.method}</h3>
                  <p className="text-xs text-muted-foreground">{stat.count} işlem</p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-bold">{formatCurrency(stat.total)}</span>
                <span className="text-sm text-muted-foreground">%{stat.percentage.toFixed(0)}</span>
              </div>

              {/* Progress bar */}
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className={`h-full ${PAYMENT_METHOD_COLORS[stat.method] || "bg-gray-500"} transition-all`}
                  style={{ width: `${stat.percentage}%` }}
                />
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
