"use client"

import { useExpenses } from "@/lib/hooks/use-expenses"
import { useBalance } from "@/lib/hooks/use-balance"
import { DashboardStats } from "@/components/dashboard-stats"
import { ExpenseChart } from "@/components/expense-chart"
import { CategoryCards } from "@/components/category-cards"
import { SmartAlerts } from "@/components/smart-alerts"
import { PaymentMethodStats } from "@/components/payment-method-stats"
import { Button } from "@/components/ui/button"
import { Plus, Receipt, List, Wallet, DollarSign } from "lucide-react"
import Link from "next/link"
import { formatCurrency, getTotalAmount } from "@/lib/utils/expense-stats"
import { Card } from "@/components/ui/card"

export default function HomePage() {
  const { expenses, isLoading } = useExpenses()
  const { balance } = useBalance()

  const totalDebt = getTotalAmount(expenses)
  const netBalance = balance.total - totalDebt

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Yükleniyor...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-balance">Çetin Harcamalar</h1>
              <p className="text-sm text-muted-foreground">Akıllı harcama takip sistemi</p>
            </div>
            <div className="flex gap-2">
              <Link href="/expenses">
                <Button variant="outline" size="icon" className="hidden md:flex bg-transparent">
                  <List className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/add">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  <span className="hidden md:inline">Harcama Ekle</span>
                </Button>
              </Link>
              <Link href="/upload">
                <Button variant="outline">
                  <Receipt className="h-4 w-4 mr-2" />
                  <span className="hidden md:inline">Fiş Yükle</span>
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-8">
          <section>
            <div className="grid gap-4 md:grid-cols-3">
              <Link href="/balance">
                <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="h-12 w-12 rounded-full bg-primary flex items-center justify-center">
                      <DollarSign className="h-6 w-6 text-primary-foreground" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">Net Param</p>
                      <p className="text-[10px] text-muted-foreground">Bakiye - Borç</p>
                    </div>
                  </div>
                  <h2 className={`text-3xl font-bold ${netBalance < 0 ? "text-destructive" : "text-primary"}`}>
                    {formatCurrency(netBalance)}
                  </h2>
                </Card>
              </Link>

              <Link href="/balance">
                <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="h-12 w-12 rounded-full bg-green-500/10 flex items-center justify-center">
                      <Wallet className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">Mevcut Param</p>
                    </div>
                  </div>
                  <h2 className="text-3xl font-bold">{formatCurrency(balance.total)}</h2>
                </Card>
              </Link>

              <Link href="/balance">
                <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="h-12 w-12 rounded-full bg-red-500/10 flex items-center justify-center">
                      <Wallet className="h-6 w-6 text-red-600" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">Toplam Borç</p>
                      <p className="text-[10px] text-muted-foreground">Toplam Harcama</p>
                    </div>
                  </div>
                  <h2 className="text-3xl font-bold text-destructive">{formatCurrency(totalDebt)}</h2>
                </Card>
              </Link>
            </div>
          </section>

          {/* Stats */}
          <section>
            <DashboardStats expenses={expenses} />
          </section>

          {/* Alerts */}
          {expenses.length > 0 && (
            <section>
              <SmartAlerts expenses={expenses} />
            </section>
          )}

          {expenses.length > 0 && (
            <section>
              <PaymentMethodStats expenses={expenses} />
            </section>
          )}

          {/* Charts */}
          {expenses.length > 0 && (
            <section>
              <h2 className="text-xl font-semibold mb-4">Grafikler</h2>
              <ExpenseChart expenses={expenses} />
            </section>
          )}

          {/* Categories */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Kategoriler</h2>
              {expenses.length > 0 && (
                <Link href="/expenses">
                  <Button variant="ghost" size="sm">
                    <List className="h-4 w-4 mr-2" />
                    Tümünü Gör
                  </Button>
                </Link>
              )}
            </div>
            <CategoryCards expenses={expenses} />
          </section>

          {/* Empty State */}
          {expenses.length === 0 && (
            <section className="text-center py-12">
              <Receipt className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Henüz harcama yok</h3>
              <p className="text-muted-foreground mb-6">İlk harcamanızı ekleyerek başlayın</p>
              <div className="flex gap-3 justify-center">
                <Link href="/add">
                  <Button size="lg">
                    <Plus className="h-5 w-5 mr-2" />
                    Harcama Ekle
                  </Button>
                </Link>
                <Link href="/upload">
                  <Button size="lg" variant="outline">
                    <Receipt className="h-5 w-5 mr-2" />
                    Fiş Yükle
                  </Button>
                </Link>
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  )
}
