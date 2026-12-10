import { useState } from "react"
import { Wallet, CalendarRange, Plus } from "lucide-react"
import Header from "../components/Header"
import Modal from "../components/Modal"
import ConfirmDialog from "../components/ConfirmDialog"
import SummaryCard from "../components/SummaryCard"
import SubscriptionForm from "../components/SubscriptionForm"
import SubscriptionList from "../components/SubscriptionList"
import PaymentForm from "../components/PaymentForm"
import TransactionList from "../components/TransactionList"
import { useData } from "../hooks/useData"
import {
  getSubscriptionsSummary,
  splitSubscriptions,
  sumByType,
} from "../utils/calculations"
import { getPaymentsBySource } from "../utils/recurrence"
import { formatCurrency, formatDate } from "../utils/formatters"

function Subscriptions() {
  const {
    subscriptions,
    transactions,
    categories,
    addSubscription,
    updateSubscription,
    cancelSubscription,
    reactivateSubscription,
    paySubscription,
  } = useData()

  // Controle dos modais (cada um guarda a assinatura selecionada, ou null)
  const [isCreating, setIsCreating] = useState(false)
  const [editing, setEditing] = useState(null)
  const [canceling, setCanceling] = useState(null)
  const [paying, setPaying] = useState(null)
  const [viewingHistory, setViewingHistory] = useState(null)

  const summary = getSubscriptionsSummary(subscriptions)
  const { active, canceled } = splitSubscriptions(subscriptions)

  const activeLabel = summary.activeCount === 1 ? "assinatura ativa" : "assinaturas ativas"

  // Histórico da assinatura aberta no modal (calculado a partir das transações)
  const payments = viewingHistory
    ? getPaymentsBySource(transactions, "subscription", viewingHistory.id)
    : []
  const totalPaid = sumByType(payments, "expense")

  // Cada função espera o servidor e só fecha o modal se der certo.
  async function handleCreate(data) {
    const result = await addSubscription(data)
    if (result.ok) setIsCreating(false)
  }

  async function handleUpdate(data) {
    const result = await updateSubscription(editing.id, data)
    if (result.ok) setEditing(null)
  }

  async function handleConfirmCancel() {
    const result = await cancelSubscription(canceling.id)
    if (result.ok) setCanceling(null)
  }

  async function handlePay(data) {
    const result = await paySubscription(paying.id, data)
    if (result.ok) setPaying(null)
  }

  return (
    <>
      <div className="page-top">
        <Header
          title="Assinaturas"
          subtitle={`${summary.activeCount} ${activeLabel}`}
        />
        <button className="button button--primary" onClick={() => setIsCreating(true)}>
          <Plus size={18} />
          Nova assinatura
        </button>
      </div>

      <div className="card-grid">
        <SummaryCard label="Total mensal equivalente" value={summary.monthlyTotal} icon={Wallet} variant="negative" />
        <SummaryCard label="Projeção anual" value={summary.yearlyProjection} icon={CalendarRange} variant="negative" />
      </div>

      <div className="panel section-gap">
        <div className="panel__header">
          <h2 className="panel__title">Ativas</h2>
        </div>
        {active.length > 0 ? (
          <SubscriptionList
            subscriptions={active}
            onPay={setPaying}
            onHistory={setViewingHistory}
            onEdit={setEditing}
            onCancel={setCanceling}
          />
        ) : (
          <p className="empty-state">Nenhuma assinatura ativa.</p>
        )}
      </div>

      {canceled.length > 0 && (
        <div className="panel section-gap">
          <div className="panel__header">
            <h2 className="panel__title">Canceladas</h2>
          </div>
          <SubscriptionList
            subscriptions={canceled}
            onHistory={setViewingHistory}
            onEdit={setEditing}
            onReactivate={(s) => reactivateSubscription(s.id)}
          />
        </div>
      )}

      {isCreating && (
        <Modal title="Nova assinatura" onClose={() => setIsCreating(false)}>
          <SubscriptionForm
            categories={categories}
            onSubmit={handleCreate}
            onCancel={() => setIsCreating(false)}
          />
        </Modal>
      )}

      {editing && (
        <Modal title="Editar assinatura" onClose={() => setEditing(null)}>
          <SubscriptionForm
            categories={categories}
            initialValues={editing}
            onSubmit={handleUpdate}
            onCancel={() => setEditing(null)}
          />
        </Modal>
      )}

      {canceling && (
        <ConfirmDialog
          title="Cancelar assinatura"
          message={`Deseja cancelar "${canceling.name}"? Ela deixa de contar no total mensal, mas o histórico de pagamentos é mantido. Você pode reativá-la depois.`}
          confirmLabel="Cancelar assinatura"
          onConfirm={handleConfirmCancel}
          onCancel={() => setCanceling(null)}
        />
      )}

      {paying && (
        <Modal title="Registrar pagamento" onClose={() => setPaying(null)}>
          <p className="confirm__message">
            {paying.name} · vencimento em {formatDate(paying.nextBillingDate)}. Ao registrar,
            a próxima cobrança avança automaticamente.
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

export default Subscriptions