"use client"

import { useState } from "react"
import { useBalance } from "@/lib/hooks/use-balance"
import { useExpenses } from "@/lib/hooks/use-expenses"
import { formatCurrency, getTotalAmount } from "@/lib/utils/expense-stats"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, Wallet, TrendingDown, TrendingUp, Save, AlertCircle, DollarSign } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import { tr } from "date-fns/locale"

/*
 * BACKEND ENTEGRASYONU:
 * Bu sayfa aşağıdaki API endpoint'lerini kullanır:
 * - GET /api/balance - Bakiye getir
 * - PUT /api/balance - Bakiye güncelle
 * - GET /api/expenses - Harcamaları getir (borç hesaplama için)
 * - GET /api/statistics/total - Toplam harcama getir
 */
export default function BalancePage() {
  const { balance, updateBalance, isLoading } = useBalance()
  const { expenses } = useExpenses()

  const [newBalance, setNewBalance] = useState((balance.total ?? 0).toString())
  const [isEditingBalance, setIsEditingBalance] = useState(false)

  /*
   * BACKEND ENTEGRASYONU:
   * Borç hesaplama için:
   * GET /api/statistics/total
   * Response: { "totalExpenses": number }
   *
   * Java Service örneği:
   * public Double calculateTotalDebt() {
   *     return expenseRepository.sumAllExpenses();
   * }
   */
  const totalExpenses = getTotalAmount(expenses) // Bu toplam harcama = Toplam borç
  const totalDebt = totalExpenses // Borç = Toplam harcama
  const remainingBalance = (balance.total ?? 0) - totalExpenses
  const netBalance = (balance.total ?? 0) - totalDebt // Net para = Bakiye - Borç

  const handleSaveBalance = () => {
    const amount = Number.parseFloat(newBalance)
    if (isNaN(amount) || amount < 0) {
      alert("Lütfen geçerli bir tutar girin")
      return
    }
    updateBalance(amount)
    setIsEditingBalance(false)
  }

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
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">Mevcut Param</h1>
              <p className="text-sm text-muted-foreground">Bakiye ve borç yönetimi</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="space-y-6">
          {/* Net Para Kartı */}
          <Card className="p-6 bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
            <div className="flex items-center gap-3 mb-2">
              <div className="h-12 w-12 rounded-full bg-primary flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Net Param</p>
                <p className="text-xs text-muted-foreground">Bakiye - Borç</p>
              </div>
            </div>
            <h2 className={`text-4xl font-bold ${netBalance < 0 ? "text-destructive" : "text-primary"}`}>
              {formatCurrency(netBalance)}
            </h2>
          </Card>

          {/* Bakiye Kartı */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-green-500/10 flex items-center justify-center">
                  <Wallet className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Toplam Bakiye</p>
                  <h2 className="text-3xl font-bold">{formatCurrency(balance.total ?? 0)}</h2>
                </div>
              </div>
            </div>

            {!isEditingBalance ? (
              <Button onClick={() => setIsEditingBalance(true)} className="w-full">
                Bakiye Güncelle
              </Button>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="balance">Yeni Bakiye (₺)</Label>
                  <Input
                    id="balance"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    value={newBalance}
                    onChange={(e) => setNewBalance(e.target.value)}
                    className="text-2xl font-bold"
                  />
                </div>
                <div className="flex gap-3">
                  <Button onClick={handleSaveBalance} className="flex-1">
                    <Save className="h-4 w-4 mr-2" />
                    Kaydet
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsEditingBalance(false)
                      setNewBalance((balance.total ?? 0).toString())
                    }}
                    className="flex-1 bg-transparent"
                  >
                    İptal
                  </Button>
                </div>
              </div>
            )}
          </Card>

          {/* Borç Kartı - Sadece Gösterim */}
          <Card className="p-6 bg-red-500/5 border-red-500/20">
            <div className="flex items-center gap-3 mb-2">
              <div className="h-12 w-12 rounded-full bg-red-500/10 flex items-center justify-center">
                <TrendingDown className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Toplam Borç</p>
                <p className="text-xs text-muted-foreground">Toplam harcamalarınız</p>
              </div>
            </div>
            <h2 className="text-3xl font-bold text-destructive">{formatCurrency(totalDebt)}</h2>
            <p className="text-sm text-muted-foreground mt-2">Borç tutarı, eklediğiniz tüm harcamaların toplamıdır</p>
          </Card>

          {/* Özet Kartları */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-2">
                <TrendingDown className="h-5 w-5 text-orange-600" />
                <p className="text-sm font-medium text-muted-foreground">Toplam Harcama</p>
              </div>
              <h3 className="text-2xl font-bold text-orange-600">{formatCurrency(totalExpenses)}</h3>
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                <p className="text-sm font-medium text-muted-foreground">Kalan Bakiye</p>
              </div>
              <h3 className={`text-2xl font-bold ${remainingBalance < 0 ? "text-destructive" : "text-primary"}`}>
                {formatCurrency(remainingBalance)}
              </h3>
            </Card>
          </div>

          {/* Uyarı */}
          {(remainingBalance < 0 || netBalance < 0) && (
            <Card className="p-4 bg-destructive/10 border-destructive/20">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-destructive mb-1">Dikkat!</h4>
                  <p className="text-sm text-destructive/90">
                    {netBalance < 0
                      ? "Borçlarınız bakiyenizi aşıyor. Net paranız ekside."
                      : "Harcamalarınız bakiyenizi aştı. Lütfen bütçenizi gözden geçirin."}
                  </p>
                </div>
              </div>
            </Card>
          )}

          {/* Bilgilendirme */}
          <div className="p-4 bg-muted rounded-lg">
            <h3 className="font-semibold mb-2">Bakiye Yönetimi</h3>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Mevcut paranızı buradan takip edebilirsiniz</li>
              <li>• Toplam borç, eklediğiniz tüm harcamaların toplamıdır</li>
              <li>• Net paranız: Bakiye - Borç olarak hesaplanır</li>
              <li>• Harcamalarınız otomatik olarak borç hesaplamasına dahil edilir</li>
            </ul>
          </div>

          <p className="text-xs text-muted-foreground text-center">
            Son güncelleme: {format(new Date(balance.lastUpdated), "d MMMM yyyy, HH:mm", { locale: tr })}
          </p>
        </div>
      </main>
    </div>
  )
}
