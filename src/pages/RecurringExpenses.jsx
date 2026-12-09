import { useState } from "react"
import { Wallet, CalendarRange, AlertTriangle, Plus } from "lucide-react"
import Header from "../components/Header"
import Modal from "../components/Modal"
import ConfirmDialog from "../components/ConfirmDialog"
import SummaryCard from "../components/SummaryCard"
import RecurringExpenseForm from "../components/RecurringExpenseForm"
import RecurringExpenseList from "../components/RecurringExpenseList"
import { useData } from "../hooks/useData"
import { getToday, formatCurrency } from "../utils/formatters"
import { getRecurringSummary, splitRecurringExpenses } from "../utils/recurringExpenses"

function RecurringExpenses() {
  const {
    recurringExpenses,
    categories,
    addRecurringExpense,
    updateRecurringExpense,
    deleteRecurringExpense,
  } = useData()

  // Controle dos modais (cada um guarda o item selecionado, ou null)
  const [isCreating, setIsCreating] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)

  const today = getToday()
  const summary = getRecurringSummary(recurringExpenses, today)
  const { pending, upcoming } = splitRecurringExpenses(recurringExpenses, today)

  const countLabel = summary.count === 1 ? "despesa recorrente" : "despesas recorrentes"
  const pendingLabel = summary.pendingCount === 1 ? "despesa pendente" : "despesas pendentes"

  function handleCreate(data) {
    addRecurringExpense(data)
    setIsCreating(false)
  }

  function handleUpdate(data) {
    updateRecurringExpense(editing.id, data)
    setEditing(null)
  }

  function handleConfirmDelete() {
    deleteRecurringExpense(deleting.id)
    setDeleting(null)
  }

  return (
    <>
      <div className="page-top">
        <Header
          title="Despesas recorrentes"
          subtitle={`${summary.count} ${countLabel}`}
        />
        <button className="button button--primary" onClick={() => setIsCreating(true)}>
          <Plus size={18} />
          Nova despesa
        </button>
      </div>

      <div className="card-grid">
        <SummaryCard label="Total mensal equivalente" value={summary.monthlyTotal} icon={Wallet} variant="negative" />
        <SummaryCard label="Projeção anual" value={summary.yearlyProjection} icon={CalendarRange} variant="negative" />
      </div>

      {summary.pendingCount > 0 && (
        <div className="alert section-gap">
          <AlertTriangle size={18} />
          <span>
            {summary.pendingCount} {pendingLabel} · {formatCurrency(summary.pendingTotal)} em atraso
          </span>
        </div>
      )}

      {pending.length > 0 && (
        <div className="panel section-gap">
          <div className="panel__header">
            <h2 className="panel__title">Pendentes</h2>
          </div>
          <RecurringExpenseList
            expenses={pending}
            categories={categories}
            today={today}
            onEdit={setEditing}
            onDelete={setDeleting}
          />
        </div>
      )}

      <div className="panel section-gap">
        <div className="panel__header">
          <h2 className="panel__title">Próximos vencimentos</h2>
        </div>
        {upcoming.length > 0 ? (
          <RecurringExpenseList
            expenses={upcoming}
            categories={categories}
            today={today}
            onEdit={setEditing}
            onDelete={setDeleting}
          />
        ) : (
          <p className="empty-state">Nenhuma despesa a vencer.</p>
        )}
      </div>

      {isCreating && (
        <Modal title="Nova despesa recorrente" onClose={() => setIsCreating(false)}>
          <RecurringExpenseForm
            categories={categories}
            onSubmit={handleCreate}
            onCancel={() => setIsCreating(false)}
          />
        </Modal>
      )}

      {editing && (
        <Modal title="Editar despesa recorrente" onClose={() => setEditing(null)}>
          <RecurringExpenseForm
            categories={categories}
            initialValues={editing}
            onSubmit={handleUpdate}
            onCancel={() => setEditing(null)}
          />
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog
          title="Excluir despesa recorrente"
          message={`Deseja excluir "${deleting.name}"? Os pagamentos já registrados continuam em Transações, mas deixam de aparecer no histórico desta despesa.`}
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </>
  )
}

export default RecurringExpenses