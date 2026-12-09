import { Pencil, Trash2, Check, History } from "lucide-react"
import { formatCurrency, formatDate } from "../utils/formatters"
import { getCycleLabel, getMonthlyEquivalent } from "../utils/recurrence"
import { isOverdue } from "../utils/recurringExpenses"

// onPay, onHistory, onEdit e onDelete são opcionais:
// só aparece o botão cuja função for passada.
function RecurringExpenseList({
  expenses,
  categories,
  today,
  onPay,
  onHistory,
  onEdit,
  onDelete,
}) {
  const getCategoryName = (categoryId) =>
    categories.find((c) => c.id === categoryId)?.name ?? "Sem categoria"

  const hasActions = onPay || onHistory || onEdit || onDelete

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

            <div className="list__right">
              <div className="list__value-block">
                <span className="list__amount">{formatCurrency(e.amount)}</span>
                {!isMonthly && (
                  <span className="list__meta">
                    ≈ {formatCurrency(getMonthlyEquivalent(e))}/mês
                  </span>
                )}
              </div>

              {hasActions && (
                <div className="list__actions">
                  {onPay && (
                    <button
                      className="icon-button icon-button--success"
                      onClick={() => onPay(e)}
                      aria-label={`Registrar pagamento de ${e.name}`}
                      title="Registrar pagamento"
                    >
                      <Check size={16} />
                    </button>
                  )}
                  {onHistory && (
                    <button
                      className="icon-button"
                      onClick={() => onHistory(e)}
                      aria-label={`Histórico de ${e.name}`}
                      title="Histórico de pagamentos"
                    >
                      <History size={16} />
                    </button>
                  )}
                  {onEdit && (
                    <button
                      className="icon-button"
                      onClick={() => onEdit(e)}
                      aria-label={`Editar ${e.name}`}
                      title="Editar"
                    >
                      <Pencil size={16} />
                    </button>
                  )}
                  {onDelete && (
                    <button
                      className="icon-button icon-button--danger"
                      onClick={() => onDelete(e)}
                      aria-label={`Excluir ${e.name}`}
                      title="Excluir"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}

export default RecurringExpenseList