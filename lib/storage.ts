import type { Expense, Balance } from "./types"

const STORAGE_KEY = "cetin-harcamalar-expenses"
const BALANCE_KEY = "cetin-harcamalar-balance"

// ============================================
// BACKEND API ENDPOINTS
// ============================================
// Base URL: process.env.NEXT_PUBLIC_API_URL (örn: http://localhost:8080/api)

/*
 * GET /api/expenses
 * Response: List<ExpenseDTO>
 *
 * Tüm harcamaları getirir. Opsiyonel query parametreleri:
 * - startDate: LocalDateTime (ISO 8601)
 * - endDate: LocalDateTime (ISO 8601)
 * - category: String
 * - paymentMethod: String
 */
export function getExpenses(): Expense[] {
  if (typeof window === "undefined") return []

  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []

    // BACKEND ENTEGRASYONU:
    // const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/expenses`, {
    //   method: 'GET',
    //   headers: {
    //     'Content-Type': 'application/json',
    //     'Authorization': `Bearer ${token}` // Eğer auth varsa
    //   }
    // })
    // const expenses: Expense[] = await response.json()
    // return expenses
  } catch (error) {
    console.error("[v0] Error loading expenses:", error)
    return []
  }
}

/*
 * POST /api/expenses
 * Request Body: ExpenseRequestDTO
 * Response: ExpenseDTO
 *
 * Yeni harcama ekler ve oluşturulan harcamayı döner
 */
export function saveExpenses(expenses: Expense[]): void {
  if (typeof window === "undefined") return

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses))

    // NOT: Bu fonksiyon yerine addExpense, updateExpense, deleteExpense kullanılmalı
    // Backend'de toplu kayıt için ayrı endpoint gerekirse:
    // POST /api/expenses/bulk
    // Request Body: List<ExpenseRequestDTO>
  } catch (error) {
    console.error("[v0] Error saving expenses:", error)
  }
}

/*
 * POST /api/expenses
 * Request Body: ExpenseRequestDTO
 * Response: ExpenseDTO
 *
 * Java Controller örneği:
 * @PostMapping("/expenses")
 * public ResponseEntity<ExpenseDTO> createExpense(@Valid @RequestBody ExpenseRequestDTO request) {
 *     ExpenseDTO created = expenseService.createExpense(request);
 *     return ResponseEntity.status(HttpStatus.CREATED).body(created);
 * }
 */
export function addExpense(expense: Omit<Expense, "id" | "createdAt">): Expense {
  const expenses = getExpenses()
  const newExpense: Expense = {
    ...expense,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  }

  expenses.push(newExpense)
  saveExpenses(expenses)

  return newExpense

  // BACKEND ENTEGRASYONU:
  // const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/expenses`, {
  //   method: 'POST',
  //   headers: {
  //     'Content-Type': 'application/json',
  //     'Authorization': `Bearer ${token}`
  //   },
  //   body: JSON.stringify({
  //     amount: expense.amount,
  //     category: expense.category,
  //     description: expense.description,
  //     date: expense.date,
  //     receiptImage: expense.receiptImage,
  //     paymentMethod: expense.paymentMethod
  //   })
  // })
  // const created: Expense = await response.json()
  // return created
}

/*
 * DELETE /api/expenses/{id}
 * Path Variable: id (String - UUID)
 * Response: 204 No Content
 *
 * Java Controller örneği:
 * @DeleteMapping("/expenses/{id}")
 * public ResponseEntity<Void> deleteExpense(@PathVariable String id) {
 *     expenseService.deleteExpense(id);
 *     return ResponseEntity.noContent().build();
 * }
 */
export function deleteExpense(id: string): void {
  const expenses = getExpenses()
  const filtered = expenses.filter((e) => e.id !== id)
  saveExpenses(filtered)

  // BACKEND ENTEGRASYONU:
  // await fetch(`${process.env.NEXT_PUBLIC_API_URL}/expenses/${id}`, {
  //   method: 'DELETE',
  //   headers: {
  //     'Authorization': `Bearer ${token}`
  //   }
  // })
}

/*
 * PUT /api/expenses/{id}
 * Path Variable: id (String - UUID)
 * Request Body: ExpenseRequestDTO (partial update için PATCH kullanılabilir)
 * Response: ExpenseDTO
 *
 * Java Controller örneği:
 * @PutMapping("/expenses/{id}")
 * public ResponseEntity<ExpenseDTO> updateExpense(
 *     @PathVariable String id,
 *     @Valid @RequestBody ExpenseRequestDTO request
 * ) {
 *     ExpenseDTO updated = expenseService.updateExpense(id, request);
 *     return ResponseEntity.ok(updated);
 * }
 */
export function updateExpense(id: string, updates: Partial<Expense>): void {
  const expenses = getExpenses()
  const index = expenses.findIndex((e) => e.id === id)

  if (index !== -1) {
    expenses[index] = { ...expenses[index], ...updates }
    saveExpenses(expenses)
  }

  // BACKEND ENTEGRASYONU:
  // const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/expenses/${id}`, {
  //   method: 'PUT',
  //   headers: {
  //     'Content-Type': 'application/json',
  //     'Authorization': `Bearer ${token}`
  //   },
  //   body: JSON.stringify(updates)
  // })
  // const updated: Expense = await response.json()
  // return updated
}

/*
 * GET /api/balance
 * Response: BalanceDTO
 *
 * Kullanıcının mevcut bakiyesini getirir
 *
 * Java Controller örneği:
 * @GetMapping("/balance")
 * public ResponseEntity<BalanceDTO> getBalance() {
 *     BalanceDTO balance = balanceService.getCurrentBalance();
 *     return ResponseEntity.ok(balance);
 * }
 */
export function getBalance(): Balance {
  if (typeof window === "undefined") return { total: 0, lastUpdated: new Date().toISOString() }

  try {
    const data = localStorage.getItem(BALANCE_KEY)
    if (!data) {
      return { total: 0, lastUpdated: new Date().toISOString() }
    }

    const parsed = JSON.parse(data)
    return {
      total: parsed.total ?? 0,
      lastUpdated: parsed.lastUpdated ?? new Date().toISOString(),
    }

    // BACKEND ENTEGRASYONU:
    // const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/balance`, {
    //   method: 'GET',
    //   headers: {
    //     'Authorization': `Bearer ${token}`
    //   }
    // })
    // const balance: Balance = await response.json()
    // return balance
  } catch (error) {
    console.error("[v0] Error loading balance:", error)
    return { total: 0, lastUpdated: new Date().toISOString() }
  }
}

/*
 * PUT /api/balance
 * Request Body: BalanceRequestDTO
 * Response: BalanceDTO
 *
 * Kullanıcının bakiyesini günceller
 *
 * Java Controller örneği:
 * @PutMapping("/balance")
 * public ResponseEntity<BalanceDTO> updateBalance(@Valid @RequestBody BalanceRequestDTO request) {
 *     BalanceDTO updated = balanceService.updateBalance(request.getTotal());
 *     return ResponseEntity.ok(updated);
 * }
 */
export function saveBalance(balance: Balance): void {
  if (typeof window === "undefined") return

  try {
    localStorage.setItem(BALANCE_KEY, JSON.stringify(balance))

    // BACKEND ENTEGRASYONU:
    // await fetch(`${process.env.NEXT_PUBLIC_API_URL}/balance`, {
    //   method: 'PUT',
    //   headers: {
    //     'Content-Type': 'application/json',
    //     'Authorization': `Bearer ${token}`
    //   },
    //   body: JSON.stringify({ total: balance.total })
    // })
  } catch (error) {
    console.error("[v0] Error saving balance:", error)
  }
}

/*
 * PUT /api/balance
 * Request Body: { "total": number }
 * Response: BalanceDTO
 */
export function updateBalance(amount: number): void {
  const balance = getBalance()
  balance.total = amount
  balance.lastUpdated = new Date().toISOString()
  saveBalance(balance)

  // BACKEND ENTEGRASYONU:
  // const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/balance`, {
  //   method: 'PUT',
  //   headers: {
  //     'Content-Type': 'application/json',
  //     'Authorization': `Bearer ${token}`
  //   },
  //   body: JSON.stringify({ total: amount })
  // })
  // const updated: Balance = await response.json()
  // return updated
}
