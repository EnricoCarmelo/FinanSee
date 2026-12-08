import { Wallet, TrendingUp, TrendingDown } from "lucide-react"
import Header from "../components/Header"
import SummaryCard from "../components/SummaryCard"
import IncomeExpenseChart from "../components/IncomeExpenseChart"
import SubscriptionSummary from "../components/SubscriptionSummary"
import GoalsProgress from "../components/GoalsProgress"
import UpcomingBills from "../components/UpcomingBills"
import TransactionList from "../components/TransactionList"
import { useData } from "../hooks/useData"
import {
  getMonthSummary,
  getChartData,
  getSubscriptionsSummary,
  getUpcomingBills,
  getRecentTransactions,
} from "../utils/calculations"

const CURRENT_MONTH = "2026-12"

function Dashboard() {
  const {
    transactions,
    categories,
    subscriptions,
    recurringExpenses,
    goals,
    goalMovements,
  } = useData()
  const summary = getMonthSummary(transactions, CURRENT_MONTH)
  const chartData = getChartData(transactions, ["2026-11", "2026-12"])
  const subscriptionsSummary = getSubscriptionsSummary(subscriptions)
  const upcomingBills = getUpcomingBills(subscriptions, recurringExpenses)
  const recentTransactions = getRecentTransactions(transactions)

  return (
    <>
      <Header title="Olá, Usuário" subtitle="Dezembro de 2026" />

      <div className="card-grid">
        <SummaryCard label="Saldo disponível" value={summary.balance} icon={Wallet} variant="positive" />
        <SummaryCard label="Receitas" value={summary.income} icon={TrendingUp} variant="positive" />
        <SummaryCard label="Despesas" value={summary.expenses} icon={TrendingDown} variant="negative" />
      </div>

      <IncomeExpenseChart data={chartData} />

      <div className="dashboard-grid">
        <SubscriptionSummary summary={subscriptionsSummary} />
        <GoalsProgress goals={goals} goalMovements={goalMovements} />
      </div>

      <div className="dashboard-grid">
        <UpcomingBills bills={upcomingBills} />

        <div className="panel">
          <div className="panel__header">
            <h2 className="panel__title">Últimas movimentações</h2>
          </div>
          <TransactionList transactions={recentTransactions} categories={categories} />
        </div>
      </div>
    </>
  )
}

export default Dashboard