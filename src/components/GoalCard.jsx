import { Plus, Minus, History, Pencil, Trash2, AlertTriangle } from "lucide-react"
import { formatCurrency, formatDate, formatMonthLabel } from "../utils/formatters"

function GoalCard({ goal, stats, onDeposit, onWithdraw, onHistory, onEdit, onDelete }) {
  return (
    <div className="goal-card">
      <div className="goal-card__top">
        <div>
          <h3 className="goal-card__name">
            <span>{goal.name}</span>
            {stats.isCompleted && <span className="tag tag--success">Concluída</span>}
            {stats.isOverdue && <span className="tag tag--danger">Prazo vencido</span>}
          </h3>
          {goal.description && <p className="list__meta">{goal.description}</p>}
        </div>
        <span className="goal-item__percent">{stats.percent}%</span>
      </div>

      <div className="progress">
        <div className="progress__bar" style={{ width: `${stats.percent}%` }} />
      </div>

      <p className="goal-item__values">
        {formatCurrency(stats.saved)} de {formatCurrency(goal.targetAmount)} · prazo{" "}
        {formatDate(goal.deadline)}
      </p>

      {!stats.isCompleted && (
        <dl className="goal-stats">
          <div>
            <dt>Falta</dt>
            <dd>{formatCurrency(stats.remaining)}</dd>
          </div>
          <div>
            <dt>{stats.isOverdue ? "Para quitar" : "Guardar por mês"}</dt>
            <dd>{formatCurrency(stats.requiredMonthly)}</dd>
          </div>
          <div>
            <dt>Seu ritmo</dt>
            <dd>
              {stats.averageMonthly !== null
                ? `${formatCurrency(stats.averageMonthly)}/mês`
                : "Sem dados"}
            </dd>
          </div>
          <div>
            <dt>Previsão</dt>
            <dd>
              {stats.estimatedDate
                ? formatMonthLabel(stats.estimatedDate.slice(0, 7))
                : "Sem previsão"}
            </dd>
          </div>
        </dl>
      )}

      {stats.estimatedAfterDeadline && !stats.isCompleted && (
        <p className="goal-card__warning">
          <AlertTriangle size={14} />
          No ritmo atual, a meta termina depois do prazo.
        </p>
      )}

      <div className="goal-card__actions">
        <button className="button button--ghost button--small" onClick={() => onDeposit(goal)}>
          <Plus size={16} />
          Depositar
        </button>
        <button
          className="button button--ghost button--small"
          onClick={() => onWithdraw(goal)}
          disabled={stats.saved <= 0}
        >
          <Minus size={16} />
          Retirar
        </button>

        <div className="list__actions">
          <button
            className="icon-button"
            onClick={() => onHistory(goal)}
            aria-label={`Histórico de ${goal.name}`}
            title="Histórico"
          >
            <History size={16} />
          </button>
          <button
            className="icon-button"
            onClick={() => onEdit(goal)}
            aria-label={`Editar ${goal.name}`}
            title="Editar"
          >
            <Pencil size={16} />
          </button>
          <button
            className="icon-button icon-button--danger"
            onClick={() => onDelete(goal)}
            aria-label={`Excluir ${goal.name}`}
            title="Excluir"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}

export default GoalCard