"use client"

import type React from "react"
import {useState, useRef} from "react"
import {useRouter} from "next/navigation"
import {useExpenses} from "@/lib/hooks/use-expenses"
import {type ExpenseCategory, type PaymentMethod, CATEGORY_ICONS} from "@/lib/types"
import {Button} from "@/components/ui/button"
import {Card} from "@/components/ui/card"
import {Input} from "@/components/ui/input"
import {Label} from "@/components/ui/label"
import {Textarea} from "@/components/ui/textarea"
import {ArrowLeft, Upload, Camera, Loader2, Save, Sparkles, CreditCard, CalendarIcon} from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import {extractExpenseData} from "@/lib/utils/ocr"
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select"
import {Popover, PopoverContent, PopoverTrigger} from "@/components/ui/popover"
import {Calendar} from "@/components/ui/calendar"
import {format} from "date-fns"
import {tr} from "date-fns/locale"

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

export default function UploadReceiptPage() {
    const router = useRouter()
    const {addExpense} = useExpenses()
    const fileInputRef = useRef<HTMLInputElement>(null)

    const [imageFile, setImageFile] = useState<File | null>(null)
    const [imagePreview, setImagePreview] = useState<string | null>(null)
    const [isProcessing, setIsProcessing] = useState(false)
    const [ocrProgress, setOcrProgress] = useState(0)

    const [amount, setAmount] = useState("")
    const [category, setCategory] = useState<ExpenseCategory>("Yemek")
    const [description, setDescription] = useState("")
    const [date, setDate] = useState<Date | undefined>(new Date())
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Nakit")
    const [isSubmitting, setIsSubmitting] = useState(false)

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        if (!file.type.startsWith("image/")) {
            alert("Lütfen bir resim dosyası seçin")
            return
        }

        setImageFile(file)

        const reader = new FileReader()
        reader.onload = (e) => setImagePreview(e.target?.result as string)
        reader.readAsDataURL(file)

        await processImage(file)
    }

    const processImage = async (file: File) => {
        setIsProcessing(true)
        setOcrProgress(0)

        try {
            const result = await extractExpenseData(file, (progress) => {
                setOcrProgress(Math.round(progress * 100))
            })

            if (result.amount) setAmount(result.amount.toString())
            if (result.description) setDescription(result.description)
            if (result.category) setCategory(result.category)
        } catch (error) {
            console.error("[v0] OCR error:", error)
            alert("Fiş okuma sırasında bir hata oluştu. Lütfen manuel olarak girin.")
        } finally {
            setIsProcessing(false)
            setOcrProgress(0)
        }
    }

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
                receiptImage: imagePreview || undefined,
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
                            <h1 className="text-2xl font-bold">Fiş Yükle</h1>
                            <p className="text-sm text-muted-foreground">Fotoğraf çek veya yükle, otomatik okusun</p>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main */}
            <main className="container mx-auto px-4 py-8 max-w-2xl">
                <div className="space-y-6">
                    {/* Upload Area */}
                    {!imagePreview ? (
                        <Card className="p-8">
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                capture="environment"
                                onChange={handleFileSelect}
                                className="hidden"
                            />
                            <div className="text-center space-y-4">
                                <div className="flex justify-center gap-4">
                                    <div
                                        className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center">
                                        <Camera className="h-10 w-10 text-primary"/>
                                    </div>
                                    <div
                                        className="h-20 w-20 rounded-full bg-chart-2/10 flex items-center justify-center">
                                        <Upload className="h-10 w-10 text-chart-2"/>
                                    </div>
                                </div>

                                <h3 className="text-lg font-semibold mb-2">Fiş Fotoğrafı Yükle</h3>
                                <p className="text-sm text-muted-foreground">Fişinizin fotoğrafını çekin veya galeriden
                                    seçin</p>

                                <Button size="lg" onClick={() => fileInputRef.current?.click()} className="w-full">
                                    <Camera className="h-5 w-5 mr-2"/>
                                    Fotoğraf Çek / Yükle
                                </Button>
                            </div>
                        </Card>
                    ) : (
                        <>
                            {/* Image Preview */}
                            <Card className="p-4">
                                <div className="relative aspect-[3/4] max-h-96 mx-auto">
                                    <Image
                                        src={imagePreview || "/placeholder.svg"}
                                        alt="Fiş önizleme"
                                        fill
                                        className="object-contain rounded-lg"
                                    />
                                </div>
                                <Button
                                    variant="outline"
                                    className="w-full mt-4 bg-transparent"
                                    onClick={() => {
                                        setImagePreview(null)
                                        setImageFile(null)
                                        setAmount("")
                                        setDescription("")
                                    }}
                                >
                                    Farklı Fotoğraf Seç
                                </Button>
                            </Card>

                            {/* OCR Progress */}
                            {isProcessing && (
                                <Card className="p-6">
                                    <div className="flex items-center gap-3">
                                        <Loader2 className="h-5 w-5 animate-spin text-primary"/>
                                        <div className="flex-1">
                                            <p className="font-medium mb-2">Fiş okunuyor...</p>
                                            <div className="h-2 bg-secondary rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-primary transition-all duration-300"
                                                    style={{width: `${ocrProgress}%`}}
                                                />
                                            </div>
                                        </div>
                                        <span className="text-sm font-medium">{ocrProgress}%</span>
                                    </div>
                                </Card>
                            )}

                            {/* Form */}
                            <Card className="p-6">
                                <div className="flex items-center gap-2 mb-4 text-primary">
                                    <Sparkles className="h-5 w-5"/>
                                    <span className="font-medium">Otomatik Dolduruldu</span>
                                </div>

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

                                    {/* Tarih (modern picker) */}
                                    <div className="space-y-2">
                                        <Label>Tarih</Label>
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <Button
                                                    variant="outline"
                                                    className={`w-full justify-start text-left font-normal ${
                                                        !date && "text-muted-foreground"
                                                    }`}
                                                >
                                                    <CalendarIcon className="mr-2 h-4 w-4"/>
                                                    {date ? format(date, "d MMMM yyyy", {locale: tr}) :
                                                        <span>Tarih seçin</span>}
                                                </Button>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-0" align="start">
                                                <Calendar
                                                    mode="single"
                                                    selected={date}
                                                    onSelect={setDate}
                                                    locale={tr}
                                                    disabled={(d) => d > new Date()}
                                                    initialFocus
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

                                    {/* Submit */}
                                    <div className="flex gap-3 pt-4">
                                        <Button type="submit" className="flex-1"
                                                disabled={isSubmitting || isProcessing}>
                                            {isSubmitting ? (
                                                <>
                                                    <Loader2 className="h-4 w-4 mr-2 animate-spin"/>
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
                        </>
                    )}

                    {/* Info */}
                    <div className="p-4 bg-muted rounded-lg">
                        <h3 className="font-semibold mb-2">Nasıl Çalışır?</h3>
                        <ul className="text-sm text-muted-foreground space-y-1">
                            <li>• Fişinizin net bir fotoğrafını çekin</li>
                            <li>• Sistem otomatik olarak tutarı ve detayları okur</li>
                            <li>• Bilgileri kontrol edin ve düzeltin</li>
                            <li>• Kaydet butonuna basın</li>
                        </ul>
                    </div>
                </div>
            </main>
        </div>
    )
}
