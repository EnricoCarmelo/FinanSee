import { useState } from "react"
import { Wallet, CalendarRange, AlertTriangle, Plus } from "lucide-react"
import Header from "../components/Header"
import Modal from "../components/Modal"
import ConfirmDialog from "../components/ConfirmDialog"
import SummaryCard from "../components/SummaryCard"
import RecurringExpenseForm from "../components/RecurringExpenseForm"
import RecurringExpenseList from "../components/RecurringExpenseList"
import PaymentForm from "../components/PaymentForm"
import TransactionList from "../components/TransactionList"
import { useData } from "../hooks/useData"
import { getToday, formatCurrency, formatDate } from "../utils/formatters"
import { sumByType } from "../utils/calculations"
import { getPaymentsBySource } from "../utils/recurrence"
import { getRecurringSummary, splitRecurringExpenses } from "../utils/recurringExpenses"

function RecurringExpenses() {
  const {
    recurringExpenses,
    transactions,
    categories,
    addRecurringExpense,
    updateRecurringExpense,
    deleteRecurringExpense,
    payRecurringExpense,
  } = useData()

  // Controle dos modais (cada um guarda o item selecionado, ou null)
  const [isCreating, setIsCreating] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [paying, setPaying] = useState(null)
  const [viewingHistory, setViewingHistory] = useState(null)

  const today = getToday()
  const summary = getRecurringSummary(recurringExpenses, today)
  const { pending, upcoming } = splitRecurringExpenses(recurringExpenses, today)

  const countLabel = summary.count === 1 ? "despesa recorrente" : "despesas recorrentes"
  const pendingLabel = summary.pendingCount === 1 ? "despesa pendente" : "despesas pendentes"

  // Histórico da despesa aberta no modal (calculado a partir das transações)
  const payments = viewingHistory
    ? getPaymentsBySource(transactions, "recurring", viewingHistory.id)
    : []
  const totalPaid = sumByType(payments, "expense")

  // Cada função espera o servidor e só fecha o modal se der certo.
  async function handleCreate(data) {
    const result = await addRecurringExpense(data)
    if (result.ok) setIsCreating(false)
  }

  async function handleUpdate(data) {
    const result = await updateRecurringExpense(editing.id, data)
    if (result.ok) setEditing(null)
  }

  async function handleConfirmDelete() {
    const result = await deleteRecurringExpense(deleting.id)
    if (result.ok) setDeleting(null)
  }

  async function handlePay(data) {
    const result = await payRecurringExpense(paying.id, data)
    if (result.ok) setPaying(null)
  }

  // Props de ação compartilhadas pelas duas listas
  const listActions = {
    categories,
    today,
    onPay: setPaying,
    onHistory: setViewingHistory,
    onEdit: setEditing,
    onDelete: setDeleting,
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
          <RecurringExpenseList expenses={pending} {...listActions} />
        </div>
      )}

      <div className="panel section-gap">
        <div className="panel__header">
          <h2 className="panel__title">Próximos vencimentos</h2>
        </div>
        {upcoming.length > 0 ? (
          <RecurringExpenseList expenses={upcoming} {...listActions} />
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

      {paying && (
        <Modal title="Registrar pagamento" onClose={() => setPaying(null)}>
          <p className="confirm__message">
            {paying.name} · vencimento em {formatDate(paying.dueDate)}. Ao registrar,
            o vencimento avança automaticamente.
          </p>
          <PaymentForm
            defaultAmount={paying.amount}
            onSubmit={handlePay}
            onCancel={() => setPaying(null)}
          />
        </Modal>
      )}

      {viewingHistory && (
        <Modal
          title={`Histórico: ${viewingHistory.name}`}
          onClose={() => setViewingHistory(null)}
        >
          {payments.length > 0 ? (
            <>
              <p className="history-summary">
                {payments.length} {payments.length === 1 ? "pagamento" : "pagamentos"} ·
                total pago <strong>{formatCurrency(totalPaid)}</strong>
              </p>
              <TransactionList transactions={payments} categories={categories} />
            </>
          ) : (
            <p className="empty-state">Nenhum pagamento registrado ainda.</p>
          )}
        </Modal>
      )}
    </>
  )
}

export default RecurringExpenses