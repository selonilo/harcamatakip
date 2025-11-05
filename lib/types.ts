// ============================================
// BACKEND API MODELLERI - JAVA SPRING BOOT
// ============================================

/*
 * Bu tip tanımları frontend ve backend arasında paylaşılacak modelleri temsil eder.
 * Java tarafında karşılık gelen DTO (Data Transfer Object) sınıfları oluşturulmalıdır.
 */

export type ExpenseCategory =
  | "Kahve"
  | "Yemek"
  | "Market"
  | "Ulaşım"
  | "Kredi Ödemeleri"
  | "Ev Harcamaları"
  | "Araç Giderleri"
  | "Eğlence"
  | "Sağlık"
  | "Diğer"

export type PaymentMethod = "En Para" | "Garanti" | "Halkbank" | "Ziraat" | "QNB" | "Nakit"

/*
 * JAVA MODEL: ExpenseDTO.java
 *
 * public class ExpenseDTO {
 *     private String id;              // UUID
 *     private Double amount;          // BigDecimal önerilir
 *     private String category;        // ExpenseCategory enum
 *     private String description;
 *     private LocalDateTime date;
 *     private String receiptImage;    // Base64 veya URL
 *     private LocalDateTime createdAt;
 *     private String paymentMethod;   // PaymentMethod enum
 * }
 */
export interface Expense {
  id: string
  amount: number
  category: ExpenseCategory
  description: string
  date: string // ISO 8601 format
  receiptImage?: string // Base64 veya cloud storage URL
  createdAt: string // ISO 8601 format
  paymentMethod?: PaymentMethod
}

/*
 * JAVA MODEL: ExpenseRequestDTO.java
 *
 * public class ExpenseRequestDTO {
 *     @NotNull
 *     private Double amount;
 *     @NotNull
 *     private String category;
 *     private String description;
 *     @NotNull
 *     private LocalDateTime date;
 *     private String receiptImage;
 *     private String paymentMethod;
 * }
 */
export type ExpenseRequest = Omit<Expense, "id" | "createdAt">

/*
 * JAVA MODEL: CategoryStatsDTO.java
 *
 * public class CategoryStatsDTO {
 *     private String category;
 *     private Double total;
 *     private Integer count;
 *     private Double percentage;
 *     private String color;
 * }
 */
export interface CategoryStats {
  category: ExpenseCategory
  total: number
  count: number
  percentage: number
  color: string
}

export const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  Kahve: "hsl(var(--chart-2))", // Turuncu/kahverengi
  Yemek: "hsl(var(--chart-1))", // Yeşil
  Market: "hsl(var(--chart-6))", // Açık yeşil
  Ulaşım: "hsl(var(--chart-5))", // Mavi
  "Kredi Ödemeleri": "hsl(var(--chart-3))", // Mor
  "Ev Harcamaları": "hsl(var(--chart-4))", // Turuncu
  "Araç Giderleri": "hsl(var(--chart-7))", // Koyu mavi
  Eğlence: "hsl(var(--chart-8))", // Pembe
  Sağlık: "hsl(var(--chart-9))", // Açık yeşil
  Diğer: "hsl(var(--chart-10))", // Gri
}

export const CATEGORY_ICONS: Record<ExpenseCategory, string> = {
  Kahve: "☕",
  Yemek: "🍽️",
  Market: "🛒",
  Ulaşım: "🚗",
  "Kredi Ödemeleri": "💳",
  "Ev Harcamaları": "🏠",
  "Araç Giderleri": "🚙",
  Eğlence: "🎬",
  Sağlık: "⚕️",
  Diğer: "📦",
}

/*
 * JAVA MODEL: BalanceDTO.java
 *
 * public class BalanceDTO {
 *     private Double total;           // Mevcut bakiye
 *     private LocalDateTime lastUpdated;
 * }
 *
 * NOT: Borç (debt) artık hesaplanacak, veritabanında tutulmayacak
 * Borç = Toplam harcamalar toplamı
 */
export interface Balance {
  total: number // Mevcut bakiye
  lastUpdated: string // ISO 8601 format
}

/*
 * JAVA MODEL: BalanceRequestDTO.java
 *
 * public class BalanceRequestDTO {
 *     @NotNull
 *     private Double total;
 * }
 */
export interface BalanceRequest {
  total: number
}

/*
 * JAVA MODEL: PaymentMethodStatsDTO.java
 *
 * public class PaymentMethodStatsDTO {
 *     private String paymentMethod;
 *     private Double total;
 *     private Integer count;
 *     private String color;
 * }
 */
export interface PaymentMethodStats {
  paymentMethod: PaymentMethod
  total: number
  count: number
  color: string
}

/*
 * JAVA MODEL: DashboardStatsDTO.java
 *
 * public class DashboardStatsDTO {
 *     private Double totalExpenses;      // Toplam harcama
 *     private Integer expenseCount;      // Harcama sayısı
 *     private Double averageExpense;     // Ortalama harcama
 *     private Double totalDebt;          // Toplam borç (= totalExpenses)
 *     private List<CategoryStatsDTO> categoryStats;
 *     private List<PaymentMethodStatsDTO> paymentMethodStats;
 * }
 */
export interface DashboardStats {
  totalExpenses: number
  expenseCount: number
  averageExpense: number
  totalDebt: number // Toplam harcama = Toplam borç
  categoryStats: CategoryStats[]
  paymentMethodStats: PaymentMethodStats[]
}
