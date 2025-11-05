"use client"

import { useState, useEffect } from "react"
import { getBalance, updateBalance as saveBalanceToStorage } from "@/lib/storage"
import type { Balance } from "@/lib/types"

/*
 * BACKEND ENTEGRASYONU:
 * Bu hook, balance verilerini backend'den çeker ve günceller
 *
 * API Endpoints:
 * - GET /api/balance - Bakiye getir
 * - PUT /api/balance - Bakiye güncelle
 */
export function useBalance() {
  const [balance, setBalance] = useState<Balance>({ total: 0, lastUpdated: new Date().toISOString() })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadBalance = () => {
      // LocalStorage'dan yükleme (geçici)
      const storedBalance = getBalance()
      setBalance(storedBalance)
      setIsLoading(false)

      // BACKEND ENTEGRASYONU:
      // const fetchBalance = async () => {
      //   try {
      //     const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/balance`, {
      //       headers: { 'Authorization': `Bearer ${token}` }
      //     })
      //     const data: Balance = await response.json()
      //     setBalance(data)
      //   } catch (error) {
      //     console.error('Balance yüklenemedi:', error)
      //   } finally {
      //     setIsLoading(false)
      //   }
      // }
      // fetchBalance()
    }

    loadBalance()

    // Storage değişikliklerini dinle
    const handleStorageChange = () => {
      loadBalance()
    }

    window.addEventListener("storage", handleStorageChange)
    return () => window.removeEventListener("storage", handleStorageChange)
  }, [])

  /*
   * BACKEND ENTEGRASYONU:
   * PUT /api/balance
   * Request: { "total": number }
   * Response: BalanceDTO
   */
  const updateBalance = (amount: number) => {
    const newBalance: Balance = {
      total: amount,
      lastUpdated: new Date().toISOString(),
    }
    setBalance(newBalance)
    saveBalanceToStorage(amount)

    // BACKEND ENTEGRASYONU:
    // const updateBalanceAPI = async (amount: number) => {
    //   try {
    //     const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/balance`, {
    //       method: 'PUT',
    //       headers: {
    //         'Content-Type': 'application/json',
    //         'Authorization': `Bearer ${token}`
    //       },
    //       body: JSON.stringify({ total: amount })
    //     })
    //     const updated: Balance = await response.json()
    //     setBalance(updated)
    //   } catch (error) {
    //     console.error('Balance güncellenemedi:', error)
    //   }
    // }
    // updateBalanceAPI(amount)
  }

  return {
    balance,
    updateBalance,
    isLoading,
  }
}
