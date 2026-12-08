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