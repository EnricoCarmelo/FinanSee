import { useState } from "react"
import { Search, Plus, ArrowLeftRight } from "lucide-react"
import Header from "../components/Header"
import Modal from "../components/Modal"
import ConfirmDialog from "../components/ConfirmDialog"
import EmptyState from "../components/EmptyState"
import TransactionForm from "../components/TransactionForm"
import TransactionList from "../components/TransactionList"
import { useData } from "../hooks/useData"
import { getAvailableMonths, filterTransactions } from "../utils/calculations"
import { formatMonthLabel, formatCurrency } from "../utils/formatters"

const SOURCE_LABELS = {
  subscription: "uma assinatura",
  recurring: "uma despesa recorrente",
}

function Transactions() {
  const {
    transactions,
    categories,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  } = useData()

  // Filtros
  const [search, setSearch] = useState("")
  const [month, setMonth] = useState("all")

  // Controle dos modais
  const [isCreating, setIsCreating] = useState(false)
  const [editing, setEditing] = useState(null)   // transação em edição, ou null
  const [deleting, setDeleting] = useState(null) // transação a excluir, ou null

  const availableMonths = getAvailableMonths(transactions)
  const filtered = filterTransactions(transactions, { search, month })
  const countLabel = filtered.length === 1 ? "movimentação encontrada" : "movimentações encontradas"

  // Cada função espera o servidor e só fecha o modal se der certo.
  // Se falhar, o modal continua aberto com o que foi digitado.
  async function handleCreate(data) {
    const result = await addTransaction(data)
    if (result.ok) setIsCreating(false)
  }

  async function handleUpdate(data) {
    const result = await updateTransaction(editing.id, data)
    if (result.ok) setEditing(null)
  }

  async function handleConfirmDelete() {
    const result = await deleteTransaction(deleting.id)
    if (result.ok) setDeleting(null)
  }

  // Mensagem de exclusão; avisa quando a transação é um pagamento de assinatura ou recorrente.
  function getDeleteMessage(transaction) {
    const base = `Deseja excluir "${transaction.description}" (${formatCurrency(transaction.amount)})? Esta ação não pode ser desfeita.`
    if (!transaction.sourceType) return base

    return `${base} Atenção: esta transação é o pagamento de ${SOURCE_LABELS[transaction.sourceType]}. Ao excluí-la, ela sai do histórico de pagamentos, mas a próxima data de vencimento não volta sozinha. Se precisar, corrija a data pelo botão de editar na página correspondente.`
  }

  return (
    <>
      <div className="page-top">
        <Header
          title="Transações"
          subtitle={
            transactions.length === 0
              ? "Nenhuma movimentação ainda"
              : `${filtered.length} ${countLabel}`
          }
        />
        <button className="button button--primary" onClick={() => setIsCreating(true)}>
          <Plus size={18} />
          Nova transação
        </button>
      </div>

      {transactions.length > 0 && (
        <div className="filters">
          <label className="search-field">
            <Search size={18} />
            <input
              type="text"
              placeholder="Pesquisar por descrição..."
              aria-label="Pesquisar por descrição"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>

          <select
            className="select-field"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            aria-label="Filtrar por mês"
          >
            <option value="all">Todos os meses</option>
            {availableMonths.map((m) => (
              <option key={m} value={m}>
                {formatMonthLabel(m)}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="panel">
        {transactions.length === 0 ? (
          <EmptyState
            icon={ArrowLeftRight}
            title="Nenhuma transação ainda"
            text="Registre sua primeira receita ou despesa para começar a acompanhar suas finanças."
            actionLabel="Nova transação"
            onAction={() => setIsCreating(true)}
          />
        ) : filtered.length > 0 ? (
          <TransactionList
            transactions={filtered}
            categories={categories}
            onEdit={setEditing}
            onDelete={setDeleting}
          />
        ) : (
          <p className="empty-state">Nenhuma movimentação encontrada.</p>
        )}
      </div>

      {isCreating && (
        <Modal title="Nova transação" onClose={() => setIsCreating(false)}>
          <TransactionForm
            categories={categories}
            onSubmit={handleCreate}
            onCancel={() => setIsCreating(false)}
          />
        </Modal>
      )}

      {editing && (
        <Modal title="Editar transação" onClose={() => setEditing(null)}>
          <TransactionForm
            categories={categories}
            initialValues={editing}
            onSubmit={handleUpdate}
            onCancel={() => setEditing(null)}
          />
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog
          title="Excluir transação"
          message={getDeleteMessage(deleting)}
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </>
  )
}

export default Transactions