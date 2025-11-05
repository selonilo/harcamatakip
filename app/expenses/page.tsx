"use client"

import { useState } from "react"
import { useExpenses } from "@/lib/hooks/use-expenses"
import { CATEGORY_ICONS, type ExpenseCategory } from "@/lib/types"
import { formatCurrency } from "@/lib/utils/expense-stats"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ArrowLeft, Search, Trash2, Calendar, Filter, CreditCard } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import { tr } from "date-fns/locale"
import Image from "next/image"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function AllExpensesPage() {
  const { expenses, deleteExpense } = useExpenses()
  const [searchQuery, setSearchQuery] = useState("")
  const [filterCategory, setFilterCategory] = useState<string>("all")

  // Filtreleme
  let filteredExpenses = expenses

  if (searchQuery) {
    filteredExpenses = filteredExpenses.filter((e) => e.description.toLowerCase().includes(searchQuery.toLowerCase()))
  }

  if (filterCategory !== "all") {
    filteredExpenses = filteredExpenses.filter((e) => e.category === filterCategory)
  }

  // Sıralama: en yeni önce
  const sortedExpenses = [...filteredExpenses].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  const handleDelete = (id: string) => {
    if (confirm("Bu harcamayı silmek istediğinizden emin misiniz?")) {
      deleteExpense(id)
    }
  }

  const categories: ExpenseCategory[] = [
    "Kahve",
    "Yemek",
    "Market",
    "Ulaşım",
    "Kredi Ödemeleri",
    "Ev Harcamaları",
    "Araç Giderleri",
    "Eğlence",
    "Sağlık",
    "Diğer",
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">Tüm Harcamalar</h1>
              <p className="text-sm text-muted-foreground">{sortedExpenses.length} harcama</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 max-w-4xl">
        <div className="space-y-4">
          {/* Filters */}
          <Card className="p-4">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Harcama ara..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className="w-full md:w-48">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Kategori" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm Kategoriler</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {CATEGORY_ICONS[cat]} {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </Card>

          {/* Expense List */}
          {sortedExpenses.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">
                {searchQuery || filterCategory !== "all"
                  ? "Arama kriterlerine uygun harcama bulunamadı"
                  : "Henüz harcama yok"}
              </p>
            </Card>
          ) : (
            <div className="space-y-3">
              {sortedExpenses.map((expense) => (
                <Card key={expense.id} className="p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-4">
                    {/* Receipt Image or Icon */}
                    {expense.receiptImage ? (
                      <div className="relative w-16 h-20 flex-shrink-0 rounded overflow-hidden bg-muted">
                        <Image
                          src={expense.receiptImage || "/placeholder.svg"}
                          alt="Fiş"
                          fill
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-16 h-20 flex-shrink-0 rounded bg-muted flex items-center justify-center text-3xl">
                        {CATEGORY_ICONS[expense.category]}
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
                      <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                        <div className="flex items-center gap-1">
                          <span>{CATEGORY_ICONS[expense.category]}</span>
                          <span>{expense.category}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          <span>{format(new Date(expense.date), "d MMM yyyy", { locale: tr })}</span>
                        </div>
                        {expense.paymentMethod && (
                          <div className="flex items-center gap-1">
                            <CreditCard className="h-3 w-3" />
                            <span>{expense.paymentMethod}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
