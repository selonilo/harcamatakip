"use client"

import type React from "react"

import {useState} from "react"
import {useRouter} from "next/navigation"
import {useExpenses} from "@/lib/hooks/use-expenses"
import {type ExpenseCategory, type PaymentMethod, CATEGORY_ICONS} from "@/lib/types"
import {Button} from "@/components/ui/button"
import {Card} from "@/components/ui/card"
import {Input} from "@/components/ui/input"
import {Label} from "@/components/ui/label"
import {Textarea} from "@/components/ui/textarea"
import {ArrowLeft, Save, CreditCard, Calendar as CalendarIcon} from "lucide-react"
import Link from "next/link"
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select"
import {Popover, PopoverContent, PopoverTrigger} from "@/components/ui/popover"
import {Calendar} from "@/components/ui/calendar"
import {format} from "date-fns"
import {tr} from "date-fns/locale"
import {cn} from "@/lib/utils"

const CATEGORIES: ExpenseCategory[] = [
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

const PAYMENT_METHODS: PaymentMethod[] = ["En Para", "Garanti", "Halkbank", "Ziraat", "QNB", "Nakit"]

export default function AddExpensePage() {
    const router = useRouter()
    const {addExpense} = useExpenses()

    const [amount, setAmount] = useState("")
    const [category, setCategory] = useState<ExpenseCategory>("Yemek")
    const [description, setDescription] = useState("")
    const [date, setDate] = useState<Date | undefined>(new Date())
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Nakit")
    const [isSubmitting, setIsSubmitting] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!amount || Number.parseFloat(amount) <= 0) {
            alert("Lütfen geçerli bir tutar girin")
            return
        }

        if (!description.trim()) {
            alert("Lütfen bir açıklama girin")
            return
        }

        setIsSubmitting(true)

        try {
            addExpense({
                amount: Number.parseFloat(amount),
                category,
                description: description.trim(),
                date: date ? date.toISOString().split("T")[0] : new Date().toISOString().split("T")[0],
                paymentMethod,
            })

            router.push("/")
        } catch (error) {
            console.error("[v0] Error adding expense:", error)
            alert("Harcama eklenirken bir hata oluştu")
            setIsSubmitting(false)
        }
    }

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <header className="border-b bg-card">
                <div className="container mx-auto px-4 py-4">
                    <div className="flex items-center gap-4">
                        <Link href="/">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-5 w-5"/>
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-2xl font-bold">Harcama Ekle</h1>
                            <p className="text-sm text-muted-foreground">Yeni bir harcama kaydı oluştur</p>
                        </div>
                    </div>
                </div>
            </header>

            {/* Form */}
            <main className="container mx-auto px-4 py-8 max-w-2xl">
                <Card className="p-6">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Tutar */}
                        <div className="space-y-2">
                            <Label htmlFor="amount">Tutar (₺)</Label>
                            <Input
                                id="amount"
                                type="number"
                                step="0.01"
                                min="0"
                                placeholder="0.00"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                className="text-2xl font-bold"
                                required
                            />
                        </div>

                        {/* Kategori */}
                        <div className="space-y-2">
                            <Label>Kategori</Label>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                {CATEGORIES.map((cat) => (
                                    <button
                                        key={cat}
                                        type="button"
                                        onClick={() => setCategory(cat)}
                                        className={`p-4 rounded-lg border-2 transition-all text-left ${
                                            category === cat ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"
                                        }`}
                                    >
                                        <div className="flex items-center gap-2">
                                            <span className="text-2xl">{CATEGORY_ICONS[cat]}</span>
                                            <span className="font-medium text-sm">{cat}</span>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Ödeme Yöntemi */}
                        <div className="space-y-2">
                            <Label htmlFor="payment-method">Ödeme Yöntemi</Label>
                            <Select value={paymentMethod}
                                    onValueChange={(value) => setPaymentMethod(value as PaymentMethod)}>
                                <SelectTrigger id="payment-method">
                                    <CreditCard className="h-4 w-4 mr-2"/>
                                    <SelectValue/>
                                </SelectTrigger>
                                <SelectContent>
                                    {PAYMENT_METHODS.map((method) => (
                                        <SelectItem key={method} value={method}>
                                            {method}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Tarih - Gelişmiş Takvim */}
                        <div className="space-y-2">
                            <Label htmlFor="date">Tarih</Label>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="outline"
                                        className={cn(
                                            "w-full justify-start text-left font-normal",
                                            !date && "text-muted-foreground"
                                        )}
                                    >
                                        <CalendarIcon className="mr-2 h-4 w-4"/>
                                        {date ? format(date, "d MMMM yyyy", {locale: tr}) : <span>Tarih seçin</span>}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                    <Calendar
                                        mode="single"
                                        selected={date}
                                        onSelect={setDate}
                                        disabled={(day) => day > new Date()}
                                        initialFocus
                                        locale={tr}
                                    />
                                </PopoverContent>
                            </Popover>
                        </div>

                        {/* Açıklama */}
                        <div className="space-y-2">
                            <Label htmlFor="description">Açıklama</Label>
                            <Textarea
                                id="description"
                                placeholder="Harcama detaylarını girin..."
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                rows={4}
                                required
                            />
                        </div>

                        {/* Submit Buttons */}
                        <div className="flex gap-3 pt-4">
                            <Button type="submit" className="flex-1" disabled={isSubmitting}>
                                {isSubmitting ? (
                                    <>
                                        <div
                                            className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                        Kaydediliyor...
                                    </>
                                ) : (
                                    <>
                                        <Save className="h-4 w-4 mr-2"/>
                                        Kaydet
                                    </>
                                )}
                            </Button>
                            <Link href="/" className="flex-1">
                                <Button type="button" variant="outline" className="w-full bg-transparent">
                                    İptal
                                </Button>
                            </Link>
                        </div>
                    </form>
                </Card>

                {/* Tips */}
                <div className="mt-6 p-4 bg-muted rounded-lg">
                    <h3 className="font-semibold mb-2">İpuçları</h3>
                    <ul className="text-sm text-muted-foreground space-y-1">
                        <li>• Harcamalarınızı düzenli olarak kaydedin</li>
                        <li>• Doğru kategori seçimi analiz için önemlidir</li>
                        <li>• Detaylı açıklama gelecekte hatırlamanıza yardımcı olur</li>
                    </ul>
                </div>
            </main>
        </div>
    )
}
