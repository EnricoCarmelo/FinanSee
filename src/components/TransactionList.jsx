import { ArrowDownLeft, ArrowUpRight } from "lucide-react"
import { formatCurrency, formatDate } from "../utils/formatters"

function TransactionList({ transactions, categories }) {
  // Dado o id da categoria, devolve o nome dela.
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
            <span className={`list__amount list__amount--${isIncome ? "positive" : "negative"}`}>
              {isIncome ? "+" : "-"} {formatCurrency(t.amount)}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

export default TransactionList