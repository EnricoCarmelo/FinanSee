import { createContext, useState } from "react"
import {
  categories as initialCategories,
  transactions as initialTransactions,
  subscriptions as initialSubscriptions,
  recurringExpenses as initialRecurringExpenses,
  goals as initialGoals,
  goalMovements as initialGoalMovements,
} from "../data/mockData"

// O "quadro de avisos". Começa vazio; o Provider preenche.
export const DataContext = createContext(null)

export function DataProvider({ children }) {
  const [categories] = useState(initialCategories)
  const [transactions, setTransactions] = useState(initialTransactions)
  const [subscriptions, setSubscriptions] = useState(initialSubscriptions)
  const [recurringExpenses, setRecurringExpenses] = useState(initialRecurringExpenses)
  const [goals, setGoals] = useState(initialGoals)
  const [goalMovements, setGoalMovements] = useState(initialGoalMovements)

  // ---------- Transações ----------
  // Todas as alterações passam por estas funções.
  // Na Etapa 5, só o corpo delas muda (chamadas ao Supabase).
  function addTransaction(data) {
    const newTransaction = {
      ...data,
      id: crypto.randomUUID(),
      sourceType: null,
      sourceId: null,
    }
    setTransactions((current) => [newTransaction, ...current])
  }

  function updateTransaction(id, changes) {
    setTransactions((current) =>
      current.map((t) => (t.id === id ? { ...t, ...changes } : t))
    )
  }

  function deleteTransaction(id) {
    setTransactions((current) => current.filter((t) => t.id !== id))
  }

  // ---------- Assinaturas ----------
  function addSubscription(data) {
    const newSubscription = {
      ...data,
      id: crypto.randomUUID(),
      status: "active",
    }
    setSubscriptions((current) => [newSubscription, ...current])
  }

  function updateSubscription(id, changes) {
    setSubscriptions((current) =>
      current.map((s) => (s.id === id ? { ...s, ...changes } : s))
    )
  }

  // Cancelar não apaga: só muda o status, preservando o histórico.
  function cancelSubscription(id) {
    updateSubscription(id, { status: "canceled" })
  }

  function reactivateSubscription(id) {
    updateSubscription(id, { status: "active" })
  }

  const value = {
    categories,
    transactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    subscriptions,
    addSubscription,
    updateSubscription,
    cancelSubscription,
    reactivateSubscription,
    recurringExpenses,
    setRecurringExpenses,
    goals,
    setGoals,
    goalMovements,
    setGoalMovements,
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}