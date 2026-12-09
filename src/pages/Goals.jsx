import { useState } from "react"
import { Wallet, Target, Plus, PlusCircle, MinusCircle } from "lucide-react"
import Header from "../components/Header"
import Modal from "../components/Modal"
import ConfirmDialog from "../components/ConfirmDialog"
import SummaryCard from "../components/SummaryCard"
import GoalForm from "../components/GoalForm"
import GoalMovementForm from "../components/GoalMovementForm"
import GoalCard from "../components/GoalCard"
import { useData } from "../hooks/useData"
import { getToday, formatCurrency, formatDate, formatMonthLabel } from "../utils/formatters"
import { getGoalBalance } from "../utils/calculations"
import { getGoalStats, getGoalsTotals, getMonthlyNet } from "../utils/goals"

function Goals() {
  const { goals, goalMovements, addGoal, updateGoal, deleteGoal, addGoalMovement } = useData()

  // Controle dos modais
  const [isCreating, setIsCreating] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [moving, setMoving] = useState(null)   // { goal, type } ou null
  const [viewing, setViewing] = useState(null) // meta com histórico aberto, ou null

  const today = getToday()
  const totals = getGoalsTotals(goals, goalMovements)

  // Calcula as estatísticas de cada meta; ativas primeiro (por prazo), concluídas depois.
  const items = goals
    .map((goal) => ({ goal, stats: getGoalStats(goal, goalMovements, today) }))
    .sort((a, b) => {
      if (a.stats.isCompleted !== b.stats.isCompleted) return a.stats.isCompleted ? 1 : -1
      return a.goal.deadline.localeCompare(b.goal.deadline)
    })

  const activeLabel = totals.activeCount === 1 ? "meta ativa" : "metas ativas"
  const completedLabel = totals.completedCount === 1 ? "concluída" : "concluídas"

  // Dados do histórico da meta aberta
  const viewingMovements = viewing
    ? goalMovements
        .filter((m) => m.goalId === viewing.id)
        .sort((a, b) => b.date.localeCompare(a.date))
    : []
  const viewingMonthly = viewing ? getMonthlyNet(goalMovements, viewing.id) : []

  function handleCreate(data) {
    addGoal(data)
    setIsCreating(false)
  }

  function handleUpdate(data) {
    updateGoal(editing.id, data)
    setEditing(null)
  }

  function handleConfirmDelete() {
    deleteGoal(deleting.id)
    setDeleting(null)
  }

  function handleMovement(data) {
    addGoalMovement(moving.goal.id, data)
    setMoving(null)
  }

  return (
    <>
      <div className="page-top">
        <Header
          title="Metas financeiras"
          subtitle={`${totals.activeCount} ${activeLabel} · ${totals.completedCount} ${completedLabel}`}
        />
        <button className="button button--primary" onClick={() => setIsCreating(true)}>
          <Plus size={18} />
          Nova meta
        </button>
      </div>

      <div className="card-grid">
        <SummaryCard label="Total guardado" value={totals.totalSaved} icon={Wallet} variant="positive" />
        <SummaryCard label="Falta para as metas" value={totals.totalRemaining} icon={Target} />
      </div>

      {items.length > 0 ? (
        <div className="goal-grid section-gap">
          {items.map(({ goal, stats }) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              stats={stats}
              onDeposit={(g) => setMoving({ goal: g, type: "deposit" })}
              onWithdraw={(g) => setMoving({ goal: g, type: "withdrawal" })}
              onHistory={setViewing}
              onEdit={setEditing}
              onDelete={setDeleting}
            />
          ))}
        </div>
      ) : (
        <div className="panel section-gap">
          <p className="empty-state">Você ainda não tem metas. Crie a primeira!</p>
        </div>
      )}

      {isCreating && (
        <Modal title="Nova meta" onClose={() => setIsCreating(false)}>
          <GoalForm onSubmit={handleCreate} onCancel={() => setIsCreating(false)} />
        </Modal>
      )}

      {editing && (
        <Modal title="Editar meta" onClose={() => setEditing(null)}>
          <GoalForm
            initialValues={editing}
            onSubmit={handleUpdate}
            onCancel={() => setEditing(null)}
          />
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog
          title="Excluir meta"
          message={`Deseja excluir "${deleting.name}"? Todo o histórico de depósitos e retiradas dela também será apagado. Esta ação não pode ser desfeita.`}
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleting(null)}
        />
      )}

      {moving && (
        <Modal
          title={`${moving.type === "deposit" ? "Depositar em" : "Retirar de"} ${moving.goal.name}`}
          onClose={() => setMoving(null)}
        >
          <p className="confirm__message">
            Saldo atual: {formatCurrency(getGoalBalance(goalMovements, moving.goal.id))}. Este
            registro não altera suas receitas e despesas.
          </p>
          <GoalMovementForm
            type={moving.type}
            balance={getGoalBalance(goalMovements, moving.goal.id)}
            onSubmit={handleMovement}
            onCancel={() => setMoving(null)}
          />
        </Modal>
      )}

      {viewing && (
        <Modal title={`Histórico: ${viewing.name}`} onClose={() => setViewing(null)}>
          <p className="history-summary">
            Saldo atual:{" "}
            <strong>{formatCurrency(getGoalBalance(goalMovements, viewing.id))}</strong> · meta
            criada em {formatDate(viewing.createdAt)}
          </p>

          <h3 className="history-title">Economizado por mês</h3>
          {viewingMonthly.length > 0 ? (
            <ul className="list">
              {viewingMonthly.map((row) => (
                <li key={row.month} className="list__item">
                  <span className="list__name">{formatMonthLabel(row.month)}</span>
                  <span
                    className={`list__amount list__amount--${row.net >= 0 ? "positive" : "negative"}`}
                  >
                    {row.net >= 0 ? "+" : "-"} {formatCurrency(Math.abs(row.net))}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty-state">Nenhuma movimentação ainda.</p>
          )}

          {viewingMovements.length > 0 && (
            <>
              <h3 className="history-title">Movimentações</h3>
              <ul className="list">
                {viewingMovements.map((m) => {
                  const isDeposit = m.type === "deposit"
                  return (
                    <li key={m.id} className="list__item">
                      <div className="list__left">
                        <span
                          className={`list__badge list__badge--${isDeposit ? "positive" : "negative"}`}
                        >
                          {isDeposit ? <PlusCircle size={16} /> : <MinusCircle size={16} />}
                        </span>
                        <div>
                          <p className="list__name">{isDeposit ? "Depósito" : "Retirada"}</p>
                          <p className="list__meta">{formatDate(m.date)}</p>
                        </div>
                      </div>
                      <span
                        className={`list__amount list__amount--${isDeposit ? "positive" : "negative"}`}
                      >
                        {isDeposit ? "+" : "-"} {formatCurrency(m.amount)}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </>
          )}
        </Modal>
      )}
    </>
  )
}

export default Goals