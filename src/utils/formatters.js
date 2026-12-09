// Funções para exibir valores no padrão brasileiro.
// Ficam aqui para serem usadas em qualquer página sem repetir código.

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
})

// formatCurrency(1234.5) -> "R$ 1.234,50"
export function formatCurrency(value) {
  return currencyFormatter.format(value)
}

// Arredonda para 2 casas decimais (decisão de arquitetura #1).
// roundMoney(0.1 + 0.2) -> 0.3
export function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

// formatDate("2026-12-12") -> "12/12/2026"
// Trocamos a ordem do texto em vez de usar new Date(),
// porque new Date("2026-12-12") pode "voltar um dia" por causa do fuso horário.
export function formatDate(dateString) {
  const [year, month, day] = dateString.split("-")
  return `${day}/${month}/${year}`
}

const MONTH_FULL_NAMES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
]

// formatMonthLabel("2026-12") -> "Dezembro de 2026"
export function formatMonthLabel(month) {
  const [year, monthNumber] = month.split("-")
  return `${MONTH_FULL_NAMES[Number(monthNumber) - 1]} de ${year}`
}

// Data de hoje como "YYYY-MM-DD", usando a hora local (evita o erro de fuso).
export function getToday() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, "0")
  const day = String(now.getDate()).padStart(2, "0")
  return `${now.getFullYear()}-${month}-${day}`
}