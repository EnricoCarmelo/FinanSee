import { Repeat } from "lucide-react"
import { formatCurrency } from "../utils/formatters"

function SubscriptionSummary({ summary }) {
  return (
    <div className="panel">
      <div className="panel__header">
        <h2 className="panel__title">Assinaturas</h2>
        <span className="panel__icon">
          <Repeat size={18} />
        </span>
      </div>

      <p className="panel__big-value">{formatCurrency(summary.monthlyTotal)}</p>
      <p className="panel__hint">por mês</p>

      <dl className="panel__stats">
        <div>
          <dt>Projeção anual</dt>
          <dd>{formatCurrency(summary.yearlyProjection)}</dd>
        </div>
        <div>
          <dt>Ativas</dt>
          <dd>{summary.activeCount}</dd>
        </div>
      </dl>
    </div>
  )
}

export default SubscriptionSummary