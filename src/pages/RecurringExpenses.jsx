import { Wallet, CalendarRange, AlertTriangle } from "lucide-react"
import Header from "../components/Header"
import SummaryCard from "../components/SummaryCard"
import RecurringExpenseList from "../components/RecurringExpenseList"
import { useData } from "../hooks/useData"
import { getToday, formatCurrency } from "../utils/formatters"
import { getRecurringSummary, splitRecurringExpenses } from "../utils/recurringExpenses"

function RecurringExpenses() {
  const { recurringExpenses, categories } = useData()

  const today = getToday()
  const summary = getRecurringSummary(recurringExpenses, today)
  const { pending, upcoming } = splitRecurringExpenses(recurringExpenses, today)

  const countLabel = summary.count === 1 ? "despesa recorrente" : "despesas recorrentes"
  const pendingLabel = summary.pendingCount === 1 ? "despesa pendente" : "despesas pendentes"

  return (
    <>
      <Header
        title="Despesas recorrentes"
        subtitle={`${summary.count} ${countLabel}`}
      />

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
          <RecurringExpenseList expenses={pending} categories={categories} today={today} />
        </div>
      )}

      <div className="panel section-gap">
        <div className="panel__header">
          <h2 className="panel__title">Próximos vencimentos</h2>
        </div>
        {upcoming.length > 0 ? (
          <RecurringExpenseList expenses={upcoming} categories={categories} today={today} />
        ) : (
          <p className="empty-state">Nenhuma despesa a vencer.</p>
        )}
      </div>
    </>
  )
}

export default RecurringExpenses