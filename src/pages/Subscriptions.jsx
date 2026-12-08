import { useState } from "react"
import { Wallet, CalendarRange, Plus } from "lucide-react"
import Header from "../components/Header"
import Modal from "../components/Modal"
import ConfirmDialog from "../components/ConfirmDialog"
import SummaryCard from "../components/SummaryCard"
import SubscriptionForm from "../components/SubscriptionForm"
import SubscriptionList from "../components/SubscriptionList"
import { useData } from "../hooks/useData"
import { getSubscriptionsSummary, splitSubscriptions } from "../utils/calculations"

function Subscriptions() {
  const {
    subscriptions,
    categories,
    addSubscription,
    updateSubscription,
    cancelSubscription,
    reactivateSubscription,
  } = useData()

  // Controle dos modais
  const [isCreating, setIsCreating] = useState(false)
  const [editing, setEditing] = useState(null)   // assinatura em edição, ou null
  const [canceling, setCanceling] = useState(null) // assinatura a cancelar, ou null

  const summary = getSubscriptionsSummary(subscriptions)
  const { active, canceled } = splitSubscriptions(subscriptions)

  const activeLabel = summary.activeCount === 1 ? "assinatura ativa" : "assinaturas ativas"

  function handleCreate(data) {
    addSubscription(data)
    setIsCreating(false)
  }

  function handleUpdate(data) {
    updateSubscription(editing.id, data)
    setEditing(null)
  }

  function handleConfirmCancel() {
    cancelSubscription(canceling.id)
    setCanceling(null)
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
    </>
  )
}

export default Subscriptions