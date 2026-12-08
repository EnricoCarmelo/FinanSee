import { roundMoney } from "./formatters"

// Periodicidades suportadas. "months" = a cada quantos meses a cobrança se repete.
export const BILLING_CYCLES = {
  monthly: { label: "Mensal", months: 1 },
  quarterly: { label: "Trimestral", months: 3 },
  semiannual: { label: "Semestral", months: 6 },
  yearly: { label: "Anual", months: 12 },
}

export function getCycleLabel(cycle) {
  return BILLING_CYCLES[cycle]?.label ?? cycle
}

// Quanto uma cobrança custa por mês, na prática.
// Ex.: anual de 119,00 -> 9,92 por mês.
export function getMonthlyEquivalent(item) {
  const months = BILLING_CYCLES[item.billingCycle]?.months ?? 1
  return roundMoney(item.amount / months)
}

// Soma meses a uma data "YYYY-MM-DD", sem usar fuso horário.
// Se o dia não existir no mês de destino, usa o último dia do mês.
// addMonths("2027-01-31", 1) -> "2027-02-28"
export function addMonths(dateString, monthsToAdd) {
  const [year, month, day] = dateString.split("-").map(Number)

  const totalMonths = year * 12 + (month - 1) + monthsToAdd
  const newYear = Math.floor(totalMonths / 12)
  const newMonth = (totalMonths % 12) + 1

  // Dia 0 do mês seguinte = último dia do mês de destino
  const lastDay = new Date(newYear, newMonth, 0).getDate()
  const newDay = Math.min(day, lastDay)

  return `${newYear}-${String(newMonth).padStart(2, "0")}-${String(newDay).padStart(2, "0")}`
}

// Próxima data de cobrança, a partir do vencimento atual e da periodicidade.
export function getNextBillingDate(dateString, cycle) {
  const months = BILLING_CYCLES[cycle]?.months ?? 1
  return addMonths(dateString, months)
}

// Histórico de pagamentos: transações ligadas a uma origem
// (sourceType "subscription" ou "recurring" + id), da mais recente à mais antiga.
export function getPaymentsBySource(transactions, sourceType, sourceId) {
  return transactions
    .filter((t) => t.sourceType === sourceType && t.sourceId === sourceId)
    .sort((a, b) => b.date.localeCompare(a.date))
}