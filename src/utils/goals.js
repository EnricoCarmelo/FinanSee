import { roundMoney } from "./formatters"
import { getGoalBalance, getGoalProgress } from "./calculations"
import { addMonths } from "./recurrence"

// "2026-12-09" -> número de meses desde o ano 0 (para subtrair meses).
function monthIndex(dateString) {
  const [year, month] = dateString.split("-").map(Number)
  return year * 12 + (month - 1)
}

// Economia líquida por mês (depósitos - retiradas), do mês mais recente ao mais antigo.
// Retorna [{ month: "2026-12", net: 500 }, ...]
export function getMonthlyNet(goalMovements, goalId) {
  const byMonth = {}
  goalMovements
    .filter((m) => m.goalId === goalId)
    .forEach((m) => {
      const key = m.date.slice(0, 7)
      const signed = m.type === "deposit" ? m.amount : -m.amount
      byMonth[key] = roundMoney((byMonth[key] ?? 0) + signed)
    })

  return Object.entries(byMonth)
    .map(([month, net]) => ({ month, net }))
    .sort((a, b) => b.month.localeCompare(a.month))
}

// Tudo que a tela precisa saber sobre uma meta.
export function getGoalStats(goal, goalMovements, today) {
  const { saved, percent, remaining } = getGoalProgress(goal, goalMovements)
  const isCompleted = remaining === 0
  const isOverdue = !isCompleted && goal.deadline <= today

  // Quanto guardar por mês até o prazo
  let requiredMonthly = null
  if (!isCompleted) {
    const monthsLeft = Math.max(1, monthIndex(goal.deadline) - monthIndex(today))
    requiredMonthly = isOverdue ? remaining : roundMoney(remaining / monthsLeft)
  }

  // Ritmo médio de economia e previsão de conclusão
  const movements = goalMovements.filter((m) => m.goalId === goal.id)
  let averageMonthly = null
  let estimatedDate = null

  if (movements.length > 0) {
    const firstMonth = movements.map((m) => m.date.slice(0, 7)).sort()[0]
    const monthsActive = Math.max(1, monthIndex(today) - monthIndex(`${firstMonth}-01`) + 1)
    const average = roundMoney(saved / monthsActive)

    if (average > 0) {
      averageMonthly = average
      if (!isCompleted) {
        const monthsToFinish = Math.ceil(remaining / average)
        estimatedDate = addMonths(today, monthsToFinish)
      }
    }
  }

  const estimatedAfterDeadline =
    estimatedDate !== null && estimatedDate.slice(0, 7) > goal.deadline.slice(0, 7)

  return {
    saved,
    percent,
    remaining,
    isCompleted,
    isOverdue,
    requiredMonthly,
    averageMonthly,
    estimatedDate,
    estimatedAfterDeadline,
  }
}

// Totais para os cartões do topo da página.
export function getGoalsTotals(goals, goalMovements) {
  let totalSaved = 0
  let totalTarget = 0
  let completedCount = 0

  goals.forEach((g) => {
    const saved = getGoalBalance(goalMovements, g.id)
    totalSaved += saved
    totalTarget += g.targetAmount
    if (saved >= g.targetAmount) completedCount += 1
  })

  return {
    totalSaved: roundMoney(totalSaved),
    totalRemaining: roundMoney(Math.max(0, totalTarget - totalSaved)),
    completedCount,
    activeCount: goals.length - completedCount,
  }
}