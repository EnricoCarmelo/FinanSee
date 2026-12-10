import { createContext, useEffect, useRef, useState } from "react"
import { supabase } from "../lib/supabaseClient"

// O "quadro de avisos". Começa vazio; o Provider preenche.
export const DataContext = createContext(null)

// ---------- Conversão entre o banco (snake_case) e o app (camelCase) ----------
const toCamelKey = (key) => key.replace(/_([a-z])/g, (_, c) => c.toUpperCase())
const toSnakeKey = (key) => key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`)

// Campos de dinheiro: garantimos que cheguem como número.
const MONEY_FIELDS = ["amount", "targetAmount"]

// Linha do banco -> objeto do app (descarta o user_id, que a tela não usa)
function fromDb(row) {
  const result = {}
  for (const [key, value] of Object.entries(row)) {
    if (key === "user_id") continue
    const camel = toCamelKey(key)
    result[camel] = MONEY_FIELDS.includes(camel) ? Number(value) : value
  }
  return result
}

// Objeto do app -> colunas do banco
function toDb(object) {
  const result = {}
  for (const [key, value] of Object.entries(object)) {
    result[toSnakeKey(key)] = value
  }
  return result
}

// O Supabase devolve no máximo 1000 linhas por consulta; buscamos em páginas.
const PAGE_SIZE = 1000

async function fetchAll(table, orderBy, ascending) {
  const rows = []
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from(table)
      .select("*")
      .order(orderBy, { ascending })
      .order("id")
      .range(from, from + PAGE_SIZE - 1)
    if (error) throw error
    rows.push(...data)
    if (data.length < PAGE_SIZE) break
  }
  return rows.map(fromDb)
}

export function DataProvider({ children }) {
  const [categories, setCategories] = useState([])
  const [transactions, setTransactions] = useState([])
  const [subscriptions, setSubscriptions] = useState([])
  const [recurringExpenses, setRecurringExpenses] = useState([])
  const [goals, setGoals] = useState([])
  const [goalMovements, setGoalMovements] = useState([])

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [attempt, setAttempt] = useState(0) // aumenta a cada "Tentar novamente"

  // Aviso temporário de erro ao gravar
  const [toast, setToast] = useState("")
  const toastTimer = useRef(null)

  // ---------- Carregar tudo ao entrar ----------
  useEffect(() => {
    let cancelled = false

    Promise.all([
      fetchAll("categories", "name", true),
      fetchAll("transactions", "created_at", false),
      fetchAll("subscriptions", "created_at", false),
      fetchAll("recurring_expenses", "created_at", false),
      fetchAll("goals", "created_at", false),
      fetchAll("goal_movements", "date", false),
    ])
      .then(([cats, trans, subs, recs, gls, movs]) => {
        if (cancelled) return
        setCategories(cats)
        setTransactions(trans)
        setSubscriptions(subs)
        setRecurringExpenses(recs)
        setGoals(gls)
        setGoalMovements(movs)
        setLoading(false)
      })
      .catch((error) => {
        if (cancelled) return
        console.error("Erro ao carregar os dados:", error)
        setLoadError("Não foi possível carregar seus dados. Verifique sua conexão.")
        setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [attempt])

  useEffect(() => () => clearTimeout(toastTimer.current), [])

  function retryLoad() {
    setLoadError("")
    setLoading(true)
    setAttempt((n) => n + 1)
  }

  function showError(message) {
    setToast(message)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(""), 6000)
  }

  function fail(error, message) {
    console.error(message, error)
    showError(message)
    return { ok: false }
  }

  // ---------- Operações genéricas ----------
  // A tela só muda depois que o servidor confirma.
  async function insertRow(table, values, setList, message) {
    const { data, error } = await supabase
      .from(table)
      .insert(toDb(values))
      .select()
      .single()
    if (error) return fail(error, message)
    const row = fromDb(data)
    setList((current) => [row, ...current])
    return { ok: true, row }
  }

  async function updateRow(table, id, changes, setList, message) {
    const { data, error } = await supabase
      .from(table)
      .update(toDb(changes))
      .eq("id", id)
      .select()
      .single()
    if (error) return fail(error, message)
    const row = fromDb(data)
    setList((current) => current.map((item) => (item.id === id ? row : item)))
    return { ok: true, row }
  }

  async function deleteRow(table, id, setList, message) {
    const { error } = await supabase.from(table).delete().eq("id", id)
    if (error) return fail(error, message)
    setList((current) => current.filter((item) => item.id !== id))
    return { ok: true }
  }

  // ---------- Transações ----------
  function addTransaction(data) {
    return insertRow("transactions", data, setTransactions, "Não foi possível salvar a transação.")
  }

  function updateTransaction(id, changes) {
    return updateRow("transactions", id, changes, setTransactions, "Não foi possível atualizar a transação.")
  }

  function deleteTransaction(id) {
    return deleteRow("transactions", id, setTransactions, "Não foi possível excluir a transação.")
  }

  // ---------- Assinaturas ----------
  function addSubscription(data) {
    return insertRow("subscriptions", data, setSubscriptions, "Não foi possível salvar a assinatura.")
  }

  function updateSubscription(id, changes) {
    return updateRow("subscriptions", id, changes, setSubscriptions, "Não foi possível atualizar a assinatura.")
  }

  // Cancelar não apaga: só muda o status, preservando o histórico.
  function cancelSubscription(id) {
    return updateSubscription(id, { status: "canceled" })
  }

  function reactivateSubscription(id) {
    return updateSubscription(id, { status: "active" })
  }

  // O pagamento roda no banco (função pay_subscription): cria UMA transação
  // ligada à assinatura e avança a próxima cobrança, tudo ou nada.
  async function paySubscription(id, { date, amount }) {
    const { data, error } = await supabase.rpc("pay_subscription", {
      p_id: id,
      p_date: date,
      p_amount: amount,
    })
    if (error) return fail(error, "Não foi possível registrar o pagamento.")

    setTransactions((current) => [fromDb(data.transaction), ...current])
    setSubscriptions((current) =>
      current.map((s) => (s.id === id ? { ...s, nextBillingDate: data.next_date } : s))
    )
    return { ok: true }
  }

  // ---------- Despesas recorrentes ----------
  function addRecurringExpense(data) {
    return insertRow("recurring_expenses", data, setRecurringExpenses, "Não foi possível salvar a despesa recorrente.")
  }

  function updateRecurringExpense(id, changes) {
    return updateRow("recurring_expenses", id, changes, setRecurringExpenses, "Não foi possível atualizar a despesa recorrente.")
  }

  // Excluir remove só o cadastro. Pagamentos já feitos continuam em transactions.
  function deleteRecurringExpense(id) {
    return deleteRow("recurring_expenses", id, setRecurringExpenses, "Não foi possível excluir a despesa recorrente.")
  }

  async function payRecurringExpense(id, { date, amount }) {
    const { data, error } = await supabase.rpc("pay_recurring_expense", {
      p_id: id,
      p_date: date,
      p_amount: amount,
    })
    if (error) return fail(error, "Não foi possível registrar o pagamento.")

    setTransactions((current) => [fromDb(data.transaction), ...current])
    setRecurringExpenses((current) =>
      current.map((e) => (e.id === id ? { ...e, dueDate: data.next_date } : e))
    )
    return { ok: true }
  }

  // ---------- Metas ----------
  // O saldo da meta nunca é guardado: é calculado a partir de goalMovements.
  // Movimentos de meta NÃO geram transações (não afetam receitas e despesas).
  function addGoal(data) {
    return insertRow("goals", data, setGoals, "Não foi possível salvar a meta.")
  }

  function updateGoal(id, changes) {
    return updateRow("goals", id, changes, setGoals, "Não foi possível atualizar a meta.")
  }

  // O banco apaga o histórico da meta junto (on delete cascade).
  async function deleteGoal(id) {
    const { error } = await supabase.from("goals").delete().eq("id", id)
    if (error) return fail(error, "Não foi possível excluir a meta.")
    setGoals((current) => current.filter((g) => g.id !== id))
    setGoalMovements((current) => current.filter((m) => m.goalId !== id))
    return { ok: true }
  }

  // type: "deposit" ou "withdrawal"
  function addGoalMovement(goalId, { type, amount, date }) {
    return insertRow(
      "goal_movements",
      { goalId, type, amount, date },
      setGoalMovements,
      "Não foi possível salvar a movimentação."
    )
  }

  // A tela confere antes (canDeleteMovement) se o saldo não ficará negativo.
  function deleteGoalMovement(id) {
    return deleteRow("goal_movements", id, setGoalMovements, "Não foi possível excluir a movimentação.")
  }

  // ---------- Telas de carregamento e erro ----------
  if (loading) {
    return <div className="screen-center">Carregando seus dados...</div>
  }

  if (loadError) {
    return (
      <div className="screen-center screen-center--column">
        <p>{loadError}</p>
        <button className="button button--primary" onClick={retryLoad}>
          Tentar novamente
        </button>
      </div>
    )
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
    deleteGoalMovement,
  }

  return (
    <DataContext.Provider value={value}>
      {children}
      {toast && (
        <div className="toast" role="alert">
          {toast}
        </div>
      )}
    </DataContext.Provider>
  )
}