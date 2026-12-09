import { useState } from "react"
import { TrendingUp, TrendingDown, Wallet, Repeat } from "lucide-react"
import Header from "../components/Header"
import SummaryCard from "../components/SummaryCard"
import IncomeExpenseChart from "../components/IncomeExpenseChart"
import {
  ExpensesTrendChart,
  CategoryChart,
  SubscriptionsChart,
  GoalsEvolutionChart,
} from "../components/ReportCharts"
import { useData } from "../hooks/useData"
import { getToday, formatCurrency, formatMonthLabel } from "../utils/formatters"
import { getChartData, getAvailableMonths } from "../utils/calculations"
import {
  getLastMonths,
  getPeriodSummary,
  getExpensesTrend,
  getExpensesByCategory,
  getSubscriptionSpending,
  getGoalsEvolution,
  compareMonths,
} from "../utils/reports"

const PERIODS = [
  { value: 3, label: "Últimos 3 meses" },
  { value: 6, label: "Últimos 6 meses" },
  { value: 12, label: "Últimos 12 meses" },
]

function Reports() {
  const { transactions, categories, goals, goalMovements } = useData()

  const availableMonths = getAvailableMonths(transactions) // do mais recente ao mais antigo

  // O que o usuário controla
  const [periodMonths, setPeriodMonths] = useState(6)
  const [monthA, setMonthA] = useState(() => availableMonths[1] ?? availableMonths[0] ?? "")
  const [monthB, setMonthB] = useState(() => availableMonths[0] ?? "")

  // Tudo abaixo é calculado a partir disso
  const months = getLastMonths(getToday(), periodMonths)
  const summary = getPeriodSummary(transactions, months)
  const subscriptionSpending = getSubscriptionSpending(transactions, months)

  const incomeExpenseData = getChartData(transactions, months)
  const trendData = getExpensesTrend(transactions, months)
  const categoryData = getExpensesByCategory(transactions, categories, months)
  const goalsData = getGoalsEvolution(goals, goalMovements, months)

  const comparison = monthA && monthB ? compareMonths(transactions, monthA, monthB) : []

  return (
    <>
      <div className="page-top">
        <Header
          title="Relatórios"
          subtitle={`${formatMonthLabel(months[0])} a ${formatMonthLabel(months[months.length - 1])}`}
        />
        <select
          className="select-field"
          value={periodMonths}
          onChange={(e) => setPeriodMonths(Number(e.target.value))}
          aria-label="Período"
        >
          {PERIODS.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
      </div>

      <div className="card-grid">
        <SummaryCard label="Receitas no período" value={summary.income} icon={TrendingUp} variant="positive" />
        <SummaryCard label="Despesas no período" value={summary.expenses} icon={TrendingDown} variant="negative" />
        <SummaryCard
          label="Saldo do período"
          value={summary.balance}
          icon={Wallet}
          variant={summary.balance >= 0 ? "positive" : "negative"}
        />
        <SummaryCard label="Assinaturas pagas" value={subscriptionSpending.total} icon={Repeat} variant="negative" />
      </div>

      <div className="report-grid section-gap">
        <IncomeExpenseChart data={incomeExpenseData} />
        <ExpensesTrendChart data={trendData} />
        <CategoryChart data={categoryData} />
        <SubscriptionsChart data={subscriptionSpending.data} />
        <div className="report-grid__wide">
          <GoalsEvolutionChart data={goalsData} goals={goals} />
        </div>
      </div>

      <div className="panel section-gap">
        <div className="panel__header">
          <h2 className="panel__title">Comparação entre meses</h2>
        </div>

        {comparison.length > 0 ? (
          <>
            <div className="compare-selectors">
              <select
                className="select-field"
                value={monthA}
                onChange={(e) => setMonthA(e.target.value)}
                aria-label="Primeiro mês"
              >
                {availableMonths.map((m) => (
                  <option key={m} value={m}>
                    {formatMonthLabel(m)}
                  </option>
                ))}
              </select>
              <span className="compare-selectors__vs">comparado com</span>
              <select
                className="select-field"
                value={monthB}
                onChange={(e) => setMonthB(e.target.value)}
                aria-label="Segundo mês"
              >
                {availableMonths.map((m) => (
                  <option key={m} value={m}>
                    {formatMonthLabel(m)}
                  </option>
                ))}
              </select>
            </div>

            <div className="table-scroll">
              <table className="compare-table">
                <thead>
                  <tr>
                    <th></th>
                    <th>{formatMonthLabel(monthA)}</th>
                    <th>{formatMonthLabel(monthB)}</th>
                    <th>Diferença</th>
                  </tr>
                </thead>
                <tbody>
                  {comparison.map((row) => {
                    // Para despesas, subir é ruim; para receitas e saldo, subir é bom.
                    const isGood = row.key === "expenses" ? row.diff <= 0 : row.diff >= 0
                    const tone = row.diff === 0 ? "neutral" : isGood ? "positive" : "negative"
                    const sign = row.diff > 0 ? "+" : row.diff < 0 ? "-" : ""

                    return (
                      <tr key={row.key}>
                        <td>{row.label}</td>
                        <td>{formatCurrency(row.a)}</td>
                        <td>{formatCurrency(row.b)}</td>
                        <td className={`compare-table__diff compare-table__diff--${tone}`}>
                          {sign} {formatCurrency(Math.abs(row.diff))}
                          {row.percent !== null && row.diff !== 0 && (
                            <span> ({sign}{Math.abs(row.percent)}%)</span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <p className="empty-state">Cadastre transações para comparar meses.</p>
        )}
      </div>
    </>
  )
}

export default Reports