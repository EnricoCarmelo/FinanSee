import { roundMoney } from "./formatters"
import { addMonths } from "./recurrence"
import { getMonthSummary } from "./calculations"

const SHORT_MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"]

// "2026-12" -> "Dez"
export function getShortMonthLabel(month) {
  return SHORT_MONTHS[Number(month.slice(5, 7)) - 1]
}

// Os últimos N meses ("YYYY-MM"), do mais antigo ao atual.
// getLastMonths("2026-12-09", 3) -> ["2026-10", "2026-11", "2026-12"]
export function getLastMonths(today, count) {
  const current = today.slice(0, 7)
  const months = []
  for (let i = count - 1; i >= 0; i--) {
    months.push(addMonths(`${current}-01`, -i).slice(0, 7))
  }
  return months
}

// Receitas, despesas e saldo somados nos meses do período.
export function getPeriodSummary(transactions, months) {
  let income = 0
  let expenses = 0
  months.forEach((month) => {
    const summary = getMonthSummary(transactions, month)
    income += summary.income
    expenses += summary.expenses
  })
  return {
    income: roundMoney(income),
    expenses: roundMoney(expenses),
    balance: roundMoney(income - expenses),
  }
}

// Despesas de cada mês, para o gráfico de evolução.
export function getExpensesTrend(transactions, months) {
  return months.map((month) => ({
    month: getShortMonthLabel(month),
    expenses: getMonthSummary(transactions, month).expenses,
  }))
}

// Despesas agrupadas por categoria no período, da maior para a menor.
export function getExpensesByCategory(transactions, categories, months) {
  const monthSet = new Set(months)
  const totals = {}

  transactions
    .filter((t) => t.type === "expense" && monthSet.has(t.date.slice(0, 7)))
    .forEach((t) => {
      totals[t.categoryId] = (totals[t.categoryId] ?? 0) + t.amount
    })

  const grandTotal = Object.values(totals).reduce((sum, v) => sum + v, 0)

  return Object.entries(totals)
    .map(([categoryId, value]) => ({
      name: categories.find((c) => c.id === categoryId)?.name ?? "Sem categoria",
      value: roundMoney(value),
      percent: grandTotal > 0 ? Math.round((value / grandTotal) * 100) : 0,
    }))
    .sort((a, b) => b.value - a.value)
}

// Pagamentos de assinaturas por mês (só transações vinculadas a assinaturas).
export function getSubscriptionSpending(transactions, months) {
  const data = months.map((month) => {
    const total = transactions
      .filter(
        (t) =>
          t.type === "expense" &&
          t.sourceType === "subscription" &&
          t.date.startsWith(month)
      )
      .reduce((sum, t) => sum + t.amount, 0)
    return { month: getShortMonthLabel(month), total: roundMoney(total) }
  })

  return {
    data,
    total: roundMoney(data.reduce((sum, row) => sum + row.total, 0)),
  }
}

// Saldo acumulado de cada meta ao fim de cada mês.
// Cada linha: { month: "Dez", [idDaMeta]: 2400, ... }
export function getGoalsEvolution(goals, goalMovements, months) {
  return months.map((month) => {
    const row = { month: getShortMonthLabel(month) }
    goals.forEach((goal) => {
      const total = goalMovements
        .filter((m) => m.goalId === goal.id && m.date.slice(0, 7) <= month)
        .reduce((sum, m) => (m.type === "deposit" ? sum + m.amount : sum - m.amount), 0)
      row[goal.id] = roundMoney(total)
    })
    return row
  })
}

// Compara dois meses: receitas, despesas e saldo, com diferença (B - A).
export function compareMonths(transactions, monthA, monthB) {
  const a = getMonthSummary(transactions, monthA)
  const b = getMonthSummary(transactions, monthB)

  function buildRow(key, label) {
    const diff = roundMoney(b[key] - a[key])
    return {
      key,
      label,
      a: a[key],
      b: b[key],
      diff,
      percent: a[key] !== 0 ? Math.round((diff / Math.abs(a[key])) * 100) : null,
    }
  }

  return [
    buildRow("income", "Receitas"),
    buildRow("expenses", "Despesas"),
    buildRow("balance", "Saldo"),
  ]
}