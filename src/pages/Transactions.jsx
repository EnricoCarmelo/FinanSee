import { useState } from "react"
import { Search } from "lucide-react"
import Header from "../components/Header"
import TransactionList from "../components/TransactionList"
import { useData } from "../hooks/useData"
import { getAvailableMonths, filterTransactions } from "../utils/calculations"
import { formatMonthLabel } from "../utils/formatters"

function Transactions() {
  const { transactions, categories } = useData()

  // O que o usuário controla
  const [search, setSearch] = useState("")
  const [month, setMonth] = useState("all")

  // O que é calculado a partir disso (não precisa de estado)
  const availableMonths = getAvailableMonths(transactions)
  const filtered = filterTransactions(transactions, { search, month })

  return (
    <>
      <Header
        title="Transações"
        subtitle={`${filtered.length} movimentações encontradas`}
      />

      <div className="filters">
        <label className="search-field">
          <Search size={18} />
          <input
            type="text"
            placeholder="Pesquisar por descrição..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>

        <select
          className="select-field"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
        >
          <option value="all">Todos os meses</option>
          {availableMonths.map((m) => (
            <option key={m} value={m}>
              {formatMonthLabel(m)}
            </option>
          ))}
        </select>
      </div>

      <div className="panel">
        {filtered.length > 0 ? (
          <TransactionList transactions={filtered} categories={categories} />
        ) : (
          <p className="empty-state">Nenhuma movimentação encontrada.</p>
        )}
      </div>
    </>
  )
}

export default Transactions