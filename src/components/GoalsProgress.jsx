import { Target } from "lucide-react"
import { formatCurrency } from "../utils/formatters"
import { getGoalProgress } from "../utils/calculations"

function GoalsProgress({ goals, goalMovements }) {
  return (
    <div className="panel">
      <div className="panel__header">
        <h2 className="panel__title">Metas</h2>
        <span className="panel__icon">
          <Target size={18} />
        </span>
      </div>

      <ul className="goal-list">
        {goals.map((goal) => {
          const progress = getGoalProgress(goal, goalMovements)
          return (
            <li key={goal.id} className="goal-item">
              <div className="goal-item__top">
                <span className="goal-item__name">{goal.name}</span>
                <span className="goal-item__percent">{progress.percent}%</span>
              </div>

              <div className="progress">
                <div
                  className="progress__bar"
                  style={{ width: `${progress.percent}%` }}
                />
              </div>

              <p className="goal-item__values">
                {formatCurrency(progress.saved)} de {formatCurrency(goal.targetAmount)}
              </p>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default GoalsProgress