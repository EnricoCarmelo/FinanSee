import { formatCurrency, formatDate } from "../utils/formatters"
import { getCycleLabel, getMonthlyEquivalent } from "../utils/recurrence"
import { isOverdue } from "../utils/recurringExpenses"

function RecurringExpenseList({ expenses, categories, today }) {
  const getCategoryName = (categoryId) =>
    categories.find((c) => c.id === categoryId)?.name ?? "Sem categoria"

  return (
    <ul className="list">
      {expenses.map((e) => {
        const overdue = isOverdue(e, today)
        const isMonthly = e.billingCycle === "monthly"

        return (
          <li key={e.id} className="list__item">
            <div>
              <p className="list__name">
                <span>{e.name}</span>
                <span className="tag">{getCycleLabel(e.billingCycle)}</span>
                {overdue && <span className="tag tag--danger">Pendente</span>}
              </p>
              <p className="list__meta">
                Vencimento: {formatDate(e.dueDate)} · {getCategoryName(e.categoryId)}
              </p>
            </div>

            <div className="list__value-block">
              <span className="list__amount">{formatCurrency(e.amount)}</span>
              {!isMonthly && (
                <span className="list__meta">
                  ≈ {formatCurrency(getMonthlyEquivalent(e))}/mês
                </span>
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}

export default RecurringExpenseList