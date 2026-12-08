import { CalendarClock } from "lucide-react"
import { formatCurrency, formatDate } from "../utils/formatters"

const KIND_LABELS = {
  subscription: "Assinatura",
  recurring: "Recorrente",
}

function UpcomingBills({ bills }) {
  return (
    <div className="panel">
      <div className="panel__header">
        <h2 className="panel__title">Próximas cobranças</h2>
        <span className="panel__icon">
          <CalendarClock size={18} />
        </span>
      </div>

      <ul className="list">
        {bills.map((bill) => (
          <li key={`${bill.kind}-${bill.id}`} className="list__item">
            <div>
              <p className="list__name">{bill.name}</p>
              <p className="list__meta">
                {formatDate(bill.date)} · {KIND_LABELS[bill.kind]}
              </p>
            </div>
            <span className="list__amount">{formatCurrency(bill.amount)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default UpcomingBills