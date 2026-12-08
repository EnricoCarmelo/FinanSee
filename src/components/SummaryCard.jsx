import { formatCurrency } from "../utils/formatters"

// variant controla a cor do valor: "default", "positive" ou "negative"
function SummaryCard({ label, value, icon: Icon, variant = "default" }) {
  return (
    <div className="summary-card">
      <div className="summary-card__header">
        <span className="summary-card__label">{label}</span>
        {Icon && (
          <span className={`summary-card__icon summary-card__icon--${variant}`}>
            <Icon size={18} />
          </span>
        )}
      </div>
      <p className={`summary-card__value summary-card__value--${variant}`}>
        {formatCurrency(value)}
      </p>
    </div>
  )
}

export default SummaryCard