import { useState } from "react"
import { Wallet, Target, Plus, PlusCircle, MinusCircle, Trash2 } from "lucide-react"
import Header from "../components/Header"
import Modal from "../components/Modal"
import ConfirmDialog from "../components/ConfirmDialog"
import EmptyState from "../components/EmptyState"
import SummaryCard from "../components/SummaryCard"
import GoalForm from "../components/GoalForm"
import GoalMovementForm from "../components/GoalMovementForm"
import GoalCard from "../components/GoalCard"
import { useData } from "../hooks/useData"
import { getToday, formatCurrency, formatDate, formatMonthLabel } from "../utils/formatters"
import { getGoalBalance } from "../utils/calculations"
import { getGoalStats, getGoalsTotals, getMonthlyNet, canDeleteMovement } from "../utils/goals"

function Goals() {
  const {
    goals,
    goalMovements,
    addGoal,
    updateGoal,
    deleteGoal,
    addGoalMovement,
    deleteGoalMovement,
  } = useData()

  // Controle dos modais
  const [isCreating, setIsCreating] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [moving, setMoving] = useState(null)   // { goal, type } ou null
  const [viewing, setViewing] = useState(null) // meta com histórico aberto, ou null
  const [deletingMovement, setDeletingMovement] = useState(null) // movimento a excluir, ou null
  const [historyError, setHistoryError] = useState("")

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

  // Cada função espera o servidor e só fecha o modal se der certo.
  async function handleCreate(data) {
    const result = await addGoal(data)
    if (result.ok) setIsCreating(false)
  }

  async function handleUpdate(data) {
    const result = await updateGoal(editing.id, data)
    if (result.ok) setEditing(null)
  }

  async function handleConfirmDelete() {
    const result = await deleteGoal(deleting.id)
    if (result.ok) setDeleting(null)
  }

  async function handleMovement(data) {
    const result = await addGoalMovement(moving.goal.id, data)
    if (result.ok) setMoving(null)
  }

  function closeHistory() {
    setViewing(null)
    setHistoryError("")
  }

  // Só deixa excluir se o saldo da meta não ficar negativo em nenhum momento.
  function handleAskDeleteMovement(movement) {
    if (canDeleteMovement(goalMovements, movement.id)) {
      setHistoryError("")
      setDeletingMovement(movement)
    } else {
      setHistoryError(
        "Não é possível excluir este depósito: o saldo da meta ficaria negativo. Exclua antes as retiradas posteriores."
      )
    }
  }

  async function handleConfirmDeleteMovement() {
    const result = await deleteGoalMovement(deletingMovement.id)
    if (result.ok) setDeletingMovement(null)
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
          <EmptyState
            icon={Target}
            title="Nenhuma meta ainda"
            text="Crie um objetivo, como um computador, uma viagem ou uma reserva, e acompanhe quanto falta."
            actionLabel="Criar primeira meta"
            onAction={() => setIsCreating(true)}
          />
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
        <Modal title={`Histórico: ${viewing.name}`} onClose={closeHistory}>
          <p className="history-summary">
            Saldo atual:{" "}
            <strong>{formatCurrency(getGoalBalance(goalMovements, viewing.id))}</strong> · meta
            criada em {formatDate(viewing.createdAt)}
          </p>

          {historyError && (
            <div className="alert" role="alert">
              {historyError}
            </div>
          )}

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
                  const label = isDeposit ? "Depósito" : "Retirada"
                  return (
                    <li key={m.id} className="list__item">
                      <div className="list__left">
                        <span
                          className={`list__badge list__badge--${isDeposit ? "positive" : "negative"}`}
                        >
                          {isDeposit ? <PlusCircle size={16} /> : <MinusCircle size={16} />}
                        </span>
                        <div>
                          <p className="list__name">{label}</p>
                          <p className="list__meta">{formatDate(m.date)}</p>
                        </div>
                      </div>

                      <div className="list__right">
                        <span
                          className={`list__amount list__amount--${isDeposit ? "positive" : "negative"}`}
                        >
                          {isDeposit ? "+" : "-"} {formatCurrency(m.amount)}
                        </span>
                        <button
                          className="icon-button icon-button--danger"
                          onClick={() => handleAskDeleteMovement(m)}
                          aria-label={`Excluir ${label.toLowerCase()} de ${formatCurrency(m.amount)}`}
                          title="Excluir movimentação"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </>
          )}
        </Modal>
      )}

      {deletingMovement && (
        <ConfirmDialog
          title="Excluir movimentação"
          message={`Deseja excluir ${deletingMovement.type === "deposit" ? "o depósito" : "a retirada"} de ${formatCurrency(deletingMovement.amount)} (${formatDate(deletingMovement.date)})? O saldo da meta será recalculado.`}
          onConfirm={handleConfirmDeleteMovement}
          onCancel={() => setDeletingMovement(null)}
        />
      )}
    </>
  )
}

export default Goals