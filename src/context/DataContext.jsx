import { createContext, useState } from "react"
import {
  categories as initialCategories,
  transactions as initialTransactions,
  subscriptions as initialSubscriptions,
  recurringExpenses as initialRecurringExpenses,
  goals as initialGoals,
  goalMovements as initialGoalMovements,
} from "../data/mockData"
import { getNextBillingDate } from "../utils/recurrence"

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

  // Registrar um pagamento faz duas coisas:
  // 1) cria UMA transação de despesa ligada à assinatura (sourceType/sourceId);
  // 2) avança a próxima cobrança, para o mesmo ciclo não ser pago duas vezes.
  // A assinatura em si nunca soma nas despesas; só a transação soma.
  function paySubscription(id, { date, amount }) {
    const subscription = subscriptions.find((s) => s.id === id)
    if (!subscription || subscription.status !== "active") return

    const payment = {
      id: crypto.randomUUID(),
      type: "expense",
      description: subscription.name,
      amount,
      date,
      categoryId: subscription.categoryId,
      sourceType: "subscription",
      sourceId: id,
    }

    setTransactions((current) => [payment, ...current])
    updateSubscription(id, {
      nextBillingDate: getNextBillingDate(
        subscription.nextBillingDate,
        subscription.billingCycle
      ),
    })
  }

  // ---------- Despesas recorrentes ----------
  // Também são cadastros: não somam nas despesas. Só o pagamento soma.
  function addRecurringExpense(data) {
    const newExpense = { ...data, id: crypto.randomUUID() }
    setRecurringExpenses((current) => [newExpense, ...current])
  }

  function updateRecurringExpense(id, changes) {
    setRecurringExpenses((current) =>
      current.map((e) => (e.id === id ? { ...e, ...changes } : e))
    )
  }

  // Excluir remove só o cadastro. Pagamentos já feitos continuam em transactions.
  function deleteRecurringExpense(id) {
    setRecurringExpenses((current) => current.filter((e) => e.id !== id))
  }

  // Mesma regra das assinaturas: cria UMA transação ligada à despesa
  // (sourceType "recurring") e avança o vencimento pelo ciclo.
  function payRecurringExpense(id, { date, amount }) {
    const expense = recurringExpenses.find((e) => e.id === id)
    if (!expense) return

    const payment = {
      id: crypto.randomUUID(),
      type: "expense",
      description: expense.name,
      amount,
      date,
      categoryId: expense.categoryId,
      sourceType: "recurring",
      sourceId: id,
    }

    setTransactions((current) => [payment, ...current])
    updateRecurringExpense(id, {
      dueDate: getNextBillingDate(expense.dueDate, expense.billingCycle),
    })
  }

  // ---------- Metas ----------
  // O saldo da meta nunca é guardado: é calculado a partir de goalMovements.
  // Movimentos de meta NÃO geram transações (não afetam receitas e despesas).
  function addGoal(data) {
    const newGoal = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: data.createdAt,
      status: "active",
    }
    setGoals((current) => [newGoal, ...current])
  }

  function updateGoal(id, changes) {
    setGoals((current) =>
      current.map((g) => (g.id === id ? { ...g, ...changes } : g))
    )
  }

  // Excluir a meta apaga também o histórico dela (sem a meta, ele perde o sentido).
  function deleteGoal(id) {
    setGoals((current) => current.filter((g) => g.id !== id))
    setGoalMovements((current) => current.filter((m) => m.goalId !== id))
  }

  // type: "deposit" ou "withdrawal"
  function addGoalMovement(goalId, { type, amount, date }) {
    const movement = { id: crypto.randomUUID(), goalId, type, amount, date }
    setGoalMovements((current) => [movement, ...current])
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
    paySubscription,
    recurringExpenses,
    addRecurringExpense,
    updateRecurringExpense,
    deleteRecurringExpense,
    payRecurringExpense,
    goals,
    addGoal,
    updateGoal,
    deleteGoal,
    goalMovements,
    addGoalMovement,
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}