import { type Expense, type CategoryStats, type ExpenseCategory, CATEGORY_COLORS } from "@/lib/types"
import { startOfMonth, endOfMonth, isWithinInterval } from "date-fns"

/*
 * BACKEND ENTEGRASYONU:
 * İstatistik hesaplamaları için API endpoint'leri
 *
 * GET /api/statistics/categories
 * Query Params: ?startDate=ISO8601&endDate=ISO8601
 * Response: List<CategoryStatsDTO>
 *
 * Java Service örneği:
 * public List<CategoryStatsDTO> calculateCategoryStats(LocalDateTime start, LocalDateTime end) {
 *     List<Expense> expenses = expenseRepository.findByDateBetween(start, end);
 *     Double total = expenses.stream().mapToDouble(Expense::getAmount).sum();
 *
 *     Map<String, CategoryStatsDTO> stats = expenses.stream()
 *         .collect(Collectors.groupingBy(
 *             Expense::getCategory,
 *             Collectors.collectingAndThen(
 *                 Collectors.toList(),
 *                 list -> new CategoryStatsDTO(
 *                     list.get(0).getCategory(),
 *                     list.stream().mapToDouble(Expense::getAmount).sum(),
 *                     list.size(),
 *                     (list.stream().mapToDouble(Expense::getAmount).sum() / total) * 100
 *                 )
 *             )
 *         ));
 *
 *     return stats.values().stream()
 *         .sorted(Comparator.comparing(CategoryStatsDTO::getTotal).reversed())
 *         .collect(Collectors.toList());
 * }
 */
export function calculateCategoryStats(expenses: Expense[]): CategoryStats[] {
  const total = expenses.reduce((sum, e) => sum + e.amount, 0)

  const categoryTotals = expenses.reduce(
    (acc, expense) => {
      if (!acc[expense.category]) {
        acc[expense.category] = { total: 0, count: 0 }
      }
      acc[expense.category].total += expense.amount
      acc[expense.category].count += 1
      return acc
    },
    {} as Record<ExpenseCategory, { total: number; count: number }>,
  )

  return Object.entries(categoryTotals)
    .map(([category, data]) => ({
      category: category as ExpenseCategory,
      total: data.total,
      count: data.count,
      percentage: total > 0 ? (data.total / total) * 100 : 0,
      color: CATEGORY_COLORS[category as ExpenseCategory],
    }))
    .sort((a, b) => b.total - a.total)
}

/*
 * BACKEND ENTEGRASYONU:
 * GET /api/expenses/monthly
 * Query Params: ?year=2024&month=1
 * Response: List<ExpenseDTO>
 *
 * Java Controller örneği:
 * @GetMapping("/expenses/monthly")
 * public ResponseEntity<List<ExpenseDTO>> getMonthlyExpenses(
 *     @RequestParam int year,
 *     @RequestParam int month
 * ) {
 *     List<ExpenseDTO> expenses = expenseService.getExpensesByMonth(year, month);
 *     return ResponseEntity.ok(expenses);
 * }
 */
export function getMonthlyExpenses(expenses: Expense[], date: Date = new Date()): Expense[] {
  const start = startOfMonth(date)
  const end = endOfMonth(date)

  return expenses.filter((expense) => {
    const expenseDate = new Date(expense.date)
    return isWithinInterval(expenseDate, { start, end })
  })
}

/*
 * BACKEND ENTEGRASYONU:
 * GET /api/statistics/total
 * Query Params: ?startDate=ISO8601&endDate=ISO8601 (opsiyonel)
 * Response: { "total": number }
 *
 * Java Service örneği:
 * public Double getTotalExpenses(LocalDateTime start, LocalDateTime end) {
 *     if (start == null || end == null) {
 *         return expenseRepository.sumAllExpenses();
 *     }
 *     return expenseRepository.sumExpensesBetween(start, end);
 * }
 */
export function getTotalAmount(expenses: Expense[]): number {
  return expenses.reduce((sum, e) => sum + e.amount, 0)
}

/*
 * Para birimi formatlama - Frontend tarafında yapılır
 * Backend'den gelen sayısal değerler bu fonksiyonla formatlanır
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export interface PaymentMethodStats {
  method: string
  total: number
  count: number
  percentage: number
}

/*
 * BACKEND ENTEGRASYONU:
 * GET /api/statistics/payment-methods
 * Query Params: ?startDate=ISO8601&endDate=ISO8601
 * Response: List<PaymentMethodStatsDTO>
 *
 * Java Model:
 * public class PaymentMethodStatsDTO {
 *     private String method;
 *     private Double total;
 *     private Integer count;
 *     private Double percentage;
 * }
 *
 * Java Service örneği:
 * public List<PaymentMethodStatsDTO> calculatePaymentMethodStats(LocalDateTime start, LocalDateTime end) {
 *     List<Expense> expenses = expenseRepository.findByDateBetween(start, end);
 *     Double total = expenses.stream().mapToDouble(Expense::getAmount).sum();
 *
 *     Map<String, PaymentMethodStatsDTO> stats = expenses.stream()
 *         .collect(Collectors.groupingBy(
 *             expense -> expense.getPaymentMethod() != null ? expense.getPaymentMethod() : "Belirtilmemiş",
 *             Collectors.collectingAndThen(
 *                 Collectors.toList(),
 *                 list -> {
 *                     Double methodTotal = list.stream().mapToDouble(Expense::getAmount).sum();
 *                     return new PaymentMethodStatsDTO(
 *                         list.get(0).getPaymentMethod(),
 *                         methodTotal,
 *                         list.size(),
 *                         (methodTotal / total) * 100
 *                     );
 *                 }
 *             )
 *         ));
 *
 *     return stats.values().stream()
 *         .sorted(Comparator.comparing(PaymentMethodStatsDTO::getTotal).reversed())
 *         .collect(Collectors.toList());
 * }
 */
export function calculatePaymentMethodStats(expenses: Expense[]): PaymentMethodStats[] {
  const total = expenses.reduce((sum, e) => sum + e.amount, 0)

  const methodTotals = expenses.reduce(
    (acc, expense) => {
      const method = expense.paymentMethod || "Belirtilmemiş"
      if (!acc[method]) {
        acc[method] = { total: 0, count: 0 }
      }
      acc[method].total += expense.amount
      acc[method].count += 1
      return acc
    },
    {} as Record<string, { total: number; count: number }>,
  )

  return Object.entries(methodTotals)
    .map(([method, data]) => ({
      method,
      total: data.total,
      count: data.count,
      percentage: total > 0 ? (data.total / total) * 100 : 0,
    }))
    .sort((a, b) => b.total - a.total)
}
