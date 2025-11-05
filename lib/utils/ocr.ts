import Tesseract from "tesseract.js"
import type { ExpenseCategory } from "@/lib/types"

interface ExtractedData {
  amount: number | null
  description: string
  category: ExpenseCategory | null
}

function parseNumberString(raw: string): number | null {
  // Temizle (yıldız, boşluk, TL işaretleri vb.)
  const cleaned = raw.replace(/[^\d.,]/g, "").trim()
  if (!cleaned) return null

  // Eğer hem nokta hem virgül varsa => nokta binlik ayracı, virgül decimal olabilir.
  // Örn: "1.234,56" -> 1234.56
  if (cleaned.includes(".") && cleaned.includes(",")) {
    const norm = cleaned.replace(/\./g, "").replace(",", ".")
    const n = parseFloat(norm)
    return isNaN(n) ? null : n
  }

  // Eğer sadece virgül varsa decimal olabilir: "700,00"
  if (cleaned.includes(",")) {
    const norm = cleaned.replace(",", ".")
    const n = parseFloat(norm)
    return isNaN(n) ? null : n
  }

  // Sadece nokta varsa: "700.00" veya "7230948694000"
  const n = parseFloat(cleaned)
  return isNaN(n) ? null : n
}

export async function extractExpenseData(file: File, onProgress?: (progress: number) => void): Promise<ExtractedData> {
  try {
    const result = await Tesseract.recognize(file, "tur", {
      logger: (m) => {
        if (m.status === "recognizing text" && onProgress) {
          onProgress(m.progress)
        }
      },
    })

    const text = result.data.text
    console.log("[v0] OCR Text:", text)

    // Satırlara ayır ve normalize et
    const rawLines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean)
    const upperLines = rawLines.map(l => l.toUpperCase())

    // Aranacak anahtar kelimeler (öncelikle bu satırlardaki sayıları al)
    const totalKeywords = ["GENEL TOPLAM", "TOPLAM", "TUTAR", "NET TOPLAM", "SATIŞ"]

    // regex: farklı biçimleri yakalar (1.234,56 | 700,00 | 700)
    const numberPattern = /(\d{1,3}(?:[.,]\d{3})*[.,]\d{2}|\d+[.,]\d{2}|\d{1,6})/g

    let amount: number | null = null

    // 1) Etiketlenmiş satır ara (ör. "TOPLAM .... 700,00" veya "TOPLAM" sonrasında ayrı satırta 700)
    for (let i = 0; i < upperLines.length; i++) {
      const line = upperLines[i]
      for (const key of totalKeywords) {
        if (line.includes(key)) {
          // Önce aynı satırda sayı ara
          const sameLineMatches = Array.from((rawLines[i].matchAll(numberPattern)), m => m[1])
          if (sameLineMatches.length) {
            // en mantıklı olanı seç (kısa ve makul büyüklükte)
            for (const s of sameLineMatches) {
              const parsed = parseNumberString(s)
              if (parsed && parsed > 0 && parsed < 1_000_000) { // üst limit mantığı
                amount = parsed
                break
              }
            }
            if (amount) break
          }

          // Aynı satırda yoksa bir sonraki 1-2 satırı kontrol et (bazı fişlerde label alt satırda sayı)
          for (let j = 1; j <= 2 && i + j < rawLines.length; j++) {
            const nextMatches = Array.from((rawLines[i + j].matchAll(numberPattern)), m => m[1])
            if (nextMatches.length) {
              for (const s of nextMatches) {
                const parsed = parseNumberString(s)
                if (parsed && parsed > 0 && parsed < 1_000_000) {
                  amount = parsed
                  break
                }
              }
            }
            if (amount) break
          }
        }
        if (amount) break
      }
      if (amount) break
    }

    // 2) Eğer hala bulunamadıysa, bütün sayılardan mantıklı olanı seç (farklı filtreler uygula)
    if (!amount) {
      const globalMatches: number[] = []
      const globalPattern = /(?:₺|TL|TRY)?\s*(\d{1,3}(?:[.,]\d{3})*[.,]\d{2}|\d+[.,]\d{2}|\d+)/gi
      let m
      while ((m = globalPattern.exec(text)) !== null) {
        const parsed = parseNumberString(m[1])
        if (parsed && parsed > 0) {
          // Filtre: çok büyük sayıları at (ör. MERSIS, vergi no vb.)
          if (parsed < 1_000_000) {
            globalMatches.push(parsed)
          }
        }
      }

      if (globalMatches.length) {
        // çoğunlukla toplam en büyük olur ama MERSIS vb. olmadığı için güvenli
        amount = Math.max(...globalMatches)
      } else {
        amount = null
      }
    }

    // Kategori tahmini (senin mevcut mantık)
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

    // Açıklama: fişin üstündeki firma adı / ilk 1-2 satır
    const description = rawLines.slice(0, 2).join(" ").trim() || "Fiş yüklendi"

    return {
      amount,
      description: description.substring(0, 100),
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
