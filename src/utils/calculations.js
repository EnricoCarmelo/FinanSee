import { roundMoney } from "./formatters"
import { getMonthlyEquivalent } from "./recurrence"

// ---------- Transações e totais do mês ----------

// Filtra as transações de um mês.
// month no formato "YYYY-MM", por exemplo "2026-12".
// Como as datas são texto "YYYY-MM-DD", basta ver se começam com o mês.
export function getTransactionsByMonth(transactions, month) {
  return transactions.filter((t) => t.date.startsWith(month))
}

// Soma os valores das transações de um tipo ("income" ou "expense").
export function sumByType(transactions, type) {
  const total = transactions
    .filter((t) => t.type === type)
    .reduce((sum, t) => sum + t.amount, 0)
  return roundMoney(total)
}

// Devolve receitas, despesas e saldo de um mês.
export function getMonthSummary(transactions, month) {
  const monthTransactions = getTransactionsByMonth(transactions, month)
  const income = sumByType(monthTransactions, "income")
  const expenses = sumByType(monthTransactions, "expense")
  return {
    income,
    expenses,
    balance: roundMoney(income - expenses),
  }
}

// ---------- Gráfico ----------

const MONTH_NAMES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"]

// Monta os dados do gráfico para uma lista de meses ("YYYY-MM").
// Exemplo de retorno: [{ month: "Nov", income: 5200, expenses: 2568.7 }, ...]
export function getChartData(transactions, months) {
  return months.map((month) => {
    const summary = getMonthSummary(transactions, month)
    const monthNumber = Number(month.slice(5, 7)) // "2026-12" -> 12
    return {
      month: MONTH_NAMES[monthNumber - 1],
      income: summary.income,
      expenses: summary.expenses,
    }
  })
}

// ---------- Assinaturas ----------

// Resumo das assinaturas ativas (canceladas ficam de fora).
export function getSubscriptionsSummary(subscriptions) {
  const active = subscriptions.filter((s) => s.status === "active")
  const monthlyTotal = roundMoney(
    active.reduce((sum, s) => sum + getMonthlyEquivalent(s), 0)
  )
  return {
    activeCount: active.length,
    monthlyTotal,
    yearlyProjection: roundMoney(monthlyTotal * 12),
  }
}

// Separa assinaturas ativas (ordenadas pela próxima cobrança) das canceladas.
export function splitSubscriptions(subscriptions) {
  const active = subscriptions
    .filter((s) => s.status === "active")
    .sort((a, b) => a.nextBillingDate.localeCompare(b.nextBillingDate))
  const canceled = subscriptions.filter((s) => s.status === "canceled")
  return { active, canceled }
}

// ---------- Metas ----------

// Saldo de uma meta: soma depósitos e subtrai retiradas do histórico.
export function getGoalBalance(goalMovements, goalId) {
  const total = goalMovements
    .filter((m) => m.goalId === goalId)
    .reduce(
      (sum, m) => (m.type === "deposit" ? sum + m.amount : sum - m.amount),
      0
    )
  return roundMoney(total)
}

// Progresso de uma meta: saldo, porcentagem (0 a 100) e quanto falta.
export function getGoalProgress(goal, goalMovements) {
  const saved = getGoalBalance(goalMovements, goal.id)
  const percent = Math.min(100, Math.round((saved / goal.targetAmount) * 100))
  return {
    saved,
    percent,
    remaining: roundMoney(Math.max(0, goal.targetAmount - saved)),
  }
}

// ---------- Dashboard: listas ----------

// Junta assinaturas ativas e despesas recorrentes numa lista só,
// ordenada pela data de vencimento. "kind" diz de onde cada item veio.
export function getUpcomingBills(subscriptions, recurringExpenses, limit = 5) {
  const fromSubscriptions = subscriptions
    .filter((s) => s.status === "active")
    .map((s) => ({
      id: s.id,
      kind: "subscription",
      name: s.name,
      amount: s.amount,
      date: s.nextBillingDate,
    }))

  const fromRecurring = recurringExpenses.map((r) => ({
    id: r.id,
    kind: "recurring",
    name: r.name,
    amount: r.amount,
    date: r.dueDate,
  }))

  return [...fromSubscriptions, ...fromRecurring]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, limit)
}

// Transações mais recentes primeiro.
export function getRecentTransactions(transactions, limit = 5) {
  return [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, limit)
}

// ---------- Página de Transações: filtros ----------

// Lista os meses ("YYYY-MM") que têm transações, do mais recente ao mais antigo.
export function getAvailableMonths(transactions) {
  const months = new Set(transactions.map((t) => t.date.slice(0, 7)))
  return [...months].sort().reverse()
}

// Aplica pesquisa por texto e filtro por mês.
// month = "all" significa sem filtro de mês.
export function filterTransactions(transactions, { search, month }) {
  const term = search.trim().toLowerCase()

  return transactions
    .filter((t) => month === "all" || t.date.startsWith(month))
    .filter((t) => term === "" || t.description.toLowerCase().includes(term))
    .sort((a, b) => b.date.localeCompare(a.date))
}