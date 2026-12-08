import { ArrowDownLeft, ArrowUpRight, Pencil, Trash2 } from "lucide-react"
import { formatCurrency, formatDate } from "../utils/formatters"

// onEdit e onDelete são opcionais: sem elas, a lista não mostra botões.
function TransactionList({ transactions, categories, onEdit, onDelete }) {
  const getCategoryName = (categoryId) =>
    categories.find((c) => c.id === categoryId)?.name ?? "Sem categoria"

  return (
    <ul className="list">
      {transactions.map((t) => {
        const isIncome = t.type === "income"
        return (
          <li key={t.id} className="list__item">
            <div className="list__left">
              <span className={`list__badge list__badge--${isIncome ? "positive" : "negative"}`}>
                {isIncome ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}
              </span>
              <div>
                <p className="list__name">{t.description}</p>
                <p className="list__meta">
                  {formatDate(t.date)} · {getCategoryName(t.categoryId)}
                </p>
              </div>
            </div>

            <div className="list__right">
              <span className={`list__amount list__amount--${isIncome ? "positive" : "negative"}`}>
                {isIncome ? "+" : "-"} {formatCurrency(t.amount)}
              </span>

              {(onEdit || onDelete) && (
                <div className="list__actions">
                  {onEdit && (
                    <button
                      className="icon-button"
                      onClick={() => onEdit(t)}
                      aria-label={`Editar ${t.description}`}
                    >
                      <Pencil size={16} />
                    </button>
                  )}
                  {onDelete && (
                    <button
                      className="icon-button icon-button--danger"
                      onClick={() => onDelete(t)}
                      aria-label={`Excluir ${t.description}`}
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

export default TransactionList