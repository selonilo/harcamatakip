import Tesseract from "tesseract.js"
import type { ExpenseCategory } from "@/lib/types"

interface ExtractedData {
  amount: number | null
  description: string
  category: ExpenseCategory | null
}

export async function extractExpenseData(file: File, onProgress?: (progress: number) => void): Promise<ExtractedData> {
  try {
    // Tesseract ile OCR işlemi
    const result = await Tesseract.recognize(file, "tur", {
      logger: (m) => {
        if (m.status === "recognizing text" && onProgress) {
          onProgress(m.progress)
        }
      },
    })

    const text = result.data.text
    console.log("[v0] OCR Text:", text)

    // Tutar çıkarma (₺, TL, TRY gibi para birimi işaretleri)
    const amountRegex = /(?:₺|TL|TRY)?\s*(\d+[.,]\d{2}|\d+)/gi
    const amounts: number[] = []
    let match

    while ((match = amountRegex.exec(text)) !== null) {
      const amountStr = match[1].replace(",", ".")
      const amount = Number.parseFloat(amountStr)
      if (!isNaN(amount) && amount > 0) {
        amounts.push(amount)
      }
    }

    // En büyük tutarı al (genellikle toplam tutar)
    const amount = amounts.length > 0 ? Math.max(...amounts) : null

    // Kategori tahmini (anahtar kelimelerden)
    let category: ExpenseCategory | null = null
    const lowerText = text.toLowerCase()

    if (lowerText.includes("kahve") || lowerText.includes("coffee") || lowerText.includes("starbucks")) {
      category = "Kahve"
    } else if (lowerText.includes("market") || lowerText.includes("migros") || lowerText.includes("carrefour")) {
      category = "Market"
    } else if (lowerText.includes("restoran") || lowerText.includes("restaurant") || lowerText.includes("yemek")) {
      category = "Yemek"
    } else if (lowerText.includes("taksi") || lowerText.includes("uber") || lowerText.includes("benzin")) {
      category = "Ulaşım"
    } else if (lowerText.includes("eczane") || lowerText.includes("hastane") || lowerText.includes("doktor")) {
      category = "Sağlık"
    }

    // Açıklama (ilk birkaç satır veya firma adı)
    const lines = text.split("\n").filter((line) => line.trim().length > 0)
    const description = lines.slice(0, 2).join(" ").trim() || "Fiş yüklendi"

    return {
      amount,
      description: description.substring(0, 100), // Max 100 karakter
      category,
    }
  } catch (error) {
    console.error("[v0] OCR extraction error:", error)
    return {
      amount: null,
      description: "Fiş yüklendi",
      category: null,
    }
  }
}
