import { roundMoney } from "./formatters"
import { getMonthlyEquivalent } from "./recurrence"

// Uma despesa está pendente quando o vencimento já passou.
// Como o pagamento avança o vencimento, pagar tira a despesa desta situação.
// As datas são texto "YYYY-MM-DD", então comparar texto equivale a comparar datas.
export function isOverdue(expense, today) {
  return expense.dueDate < today
}

// Separa pendentes (vencidas) das próximas, ambas ordenadas por vencimento.
export function splitRecurringExpenses(recurringExpenses, today) {
  const sorted = [...recurringExpenses].sort((a, b) =>
    a.dueDate.localeCompare(b.dueDate)
  )
  return {
    pending: sorted.filter((e) => isOverdue(e, today)),
    upcoming: sorted.filter((e) => !isOverdue(e, today)),
  }
}

// Resumo: total mensal equivalente, projeção anual e pendências.
export function getRecurringSummary(recurringExpenses, today) {
  const monthlyTotal = roundMoney(
    recurringExpenses.reduce((sum, e) => sum + getMonthlyEquivalent(e), 0)
  )
  const pending = recurringExpenses.filter((e) => isOverdue(e, today))

  return {
    count: recurringExpenses.length,
    monthlyTotal,
    yearlyProjection: roundMoney(monthlyTotal * 12),
    pendingCount: pending.length,
    pendingTotal: roundMoney(pending.reduce((sum, e) => sum + e.amount, 0)),
  }
}