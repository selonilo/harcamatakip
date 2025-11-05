"use client"

import { useState, useEffect } from "react"
import type { Expense } from "@/lib/types"
import { getExpenses, saveExpenses } from "@/lib/storage"

/*
 * BACKEND ENTEGRASYONU:
 * Bu hook, expense verilerini backend'den çeker ve yönetir
 *
 * API Endpoints:
 * - GET /api/expenses - Tüm harcamaları getir
 * - POST /api/expenses - Yeni harcama ekle
 * - PUT /api/expenses/{id} - Harcama güncelle
 * - DELETE /api/expenses/{id} - Harcama sil
 */
export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // LocalStorage'dan yükleme (geçici)
    setExpenses(getExpenses())
    setIsLoading(false)

    // BACKEND ENTEGRASYONU:
    // const fetchExpenses = async () => {
    //   try {
    //     const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/expenses`, {
    //       headers: { 'Authorization': `Bearer ${token}` }
    //     })
    //     const data: Expense[] = await response.json()
    //     setExpenses(data)
    //   } catch (error) {
    //     console.error('Harcamalar yüklenemedi:', error)
    //   } finally {
    //     setIsLoading(false)
    //   }
    // }
    // fetchExpenses()
  }, [])

  /*
   * BACKEND ENTEGRASYONU:
   * POST /api/expenses
   * Request: ExpenseRequestDTO
   * Response: ExpenseDTO
   */
  const addExpense = (expense: Omit<Expense, "id" | "createdAt">) => {
    const newExpense: Expense = {
      ...expense,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    }

    const updated = [...expenses, newExpense]
    setExpenses(updated)
    saveExpenses(updated)

    return newExpense

    // BACKEND ENTEGRASYONU:
    // const createExpense = async (expense: Omit<Expense, "id" | "createdAt">) => {
    //   try {
    //     const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/expenses`, {
    //       method: 'POST',
    //       headers: {
    //         'Content-Type': 'application/json',
    //         'Authorization': `Bearer ${token}`
    //       },
    //       body: JSON.stringify(expense)
    //     })
    //     const created: Expense = await response.json()
    //     setExpenses([...expenses, created])
    //     return created
    //   } catch (error) {
    //     console.error('Harcama eklenemedi:', error)
    //     throw error
    //   }
    // }
    // return createExpense(expense)
  }

  /*
   * BACKEND ENTEGRASYONU:
   * DELETE /api/expenses/{id}
   * Response: 204 No Content
   */
  const deleteExpense = (id: string) => {
    const updated = expenses.filter((e) => e.id !== id)
    setExpenses(updated)
    saveExpenses(updated)

    // BACKEND ENTEGRASYONU:
    // const removeExpense = async (id: string) => {
    //   try {
    //     await fetch(`${process.env.NEXT_PUBLIC_API_URL}/expenses/${id}`, {
    //       method: 'DELETE',
    //       headers: { 'Authorization': `Bearer ${token}` }
    //     })
    //     setExpenses(expenses.filter((e) => e.id !== id))
    //   } catch (error) {
    //     console.error('Harcama silinemedi:', error)
    //     throw error
    //   }
    // }
    // removeExpense(id)
  }

  /*
   * BACKEND ENTEGRASYONU:
   * PUT /api/expenses/{id}
   * Request: Partial<ExpenseRequestDTO>
   * Response: ExpenseDTO
   */
  const updateExpense = (id: string, updates: Partial<Expense>) => {
    const updated = expenses.map((e) => (e.id === id ? { ...e, ...updates } : e))
    setExpenses(updated)
    saveExpenses(updated)

    // BACKEND ENTEGRASYONU:
    // const modifyExpense = async (id: string, updates: Partial<Expense>) => {
    //   try {
    //     const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/expenses/${id}`, {
    //       method: 'PUT',
    //       headers: {
    //         'Content-Type': 'application/json',
    //         'Authorization': `Bearer ${token}`
    //       },
    //       body: JSON.stringify(updates)
    //     })
    //     const updated: Expense = await response.json()
    //     setExpenses(expenses.map((e) => (e.id === id ? updated : e)))
    //   } catch (error) {
    //     console.error('Harcama güncellenemedi:', error)
    //     throw error
    //   }
    // }
    // modifyExpense(id, updates)
  }

  return {
    expenses,
    isLoading,
    addExpense,
    deleteExpense,
    updateExpense,
  }
}
