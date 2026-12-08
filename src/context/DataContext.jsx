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
  // Cada lista vive num estado. Os valores iniciais vêm do mock.
  const [categories] = useState(initialCategories)
  const [transactions, setTransactions] = useState(initialTransactions)
  const [subscriptions, setSubscriptions] = useState(initialSubscriptions)
  const [recurringExpenses, setRecurringExpenses] = useState(initialRecurringExpenses)
  const [goals, setGoals] = useState(initialGoals)
  const [goalMovements, setGoalMovements] = useState(initialGoalMovements)

  // Tudo que as páginas podem ler ou usar.
  // Por enquanto só os dados; as funções de cadastrar/editar/excluir
  // entram junto com cada página.
  const value = {
    categories,
    transactions,
    setTransactions,
    subscriptions,
    setSubscriptions,
    recurringExpenses,
    setRecurringExpenses,
    goals,
    setGoals,
    goalMovements,
    setGoalMovements,
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}