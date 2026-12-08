import { Pencil, Ban, RotateCcw } from "lucide-react"
import { formatCurrency, formatDate } from "../utils/formatters"
import { getCycleLabel, getMonthlyEquivalent } from "../utils/recurrence"

// onEdit, onCancel e onReactivate são opcionais.
function SubscriptionList({ subscriptions, onEdit, onCancel, onReactivate }) {
  return (
    <ul className="list">
      {subscriptions.map((s) => {
        const isCanceled = s.status === "canceled"
        const isMonthly = s.billingCycle === "monthly"

        return (
          <li key={s.id} className="list__item">
            <div className={isCanceled ? "list__muted" : ""}>
              <p className="list__name">
                <span>{s.name}</span>
                <span className="tag">{getCycleLabel(s.billingCycle)}</span>
                {isCanceled && <span className="tag tag--danger">Cancelada</span>}
              </p>
              <p className="list__meta">
                {s.description && `${s.description} · `}
                {!isCanceled && `Próxima cobrança: ${formatDate(s.nextBillingDate)}`}
                {s.paymentMethod && ` · ${s.paymentMethod}`}
              </p>
            </div>

            <div className="list__right">
              <div className={`list__value-block ${isCanceled ? "list__muted" : ""}`}>
                <span className="list__amount">{formatCurrency(s.amount)}</span>
                {!isMonthly && !isCanceled && (
                  <span className="list__meta">
                    ≈ {formatCurrency(getMonthlyEquivalent(s))}/mês
                  </span>
                )}
              </div>

              <div className="list__actions">
                {onEdit && (
                  <button
                    className="icon-button"
                    onClick={() => onEdit(s)}
                    aria-label={`Editar ${s.name}`}
                  >
                    <Pencil size={16} />
                  </button>
                )}
                {!isCanceled && onCancel && (
                  <button
                    className="icon-button icon-button--danger"
                    onClick={() => onCancel(s)}
                    aria-label={`Cancelar ${s.name}`}
                  >
                    <Ban size={16} />
                  </button>
                )}
                {isCanceled && onReactivate && (
                  <button
                    className="icon-button"
                    onClick={() => onReactivate(s)}
                    aria-label={`Reativar ${s.name}`}
                  >
                    <RotateCcw size={16} />
                  </button>
                )}
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

export default SubscriptionList