import { Link } from "react-router-dom"
import { Wallet, TrendingUp, TrendingDown, Target, CalendarClock, ArrowLeftRight } from "lucide-react"
import Header from "../components/Header"
import SummaryCard from "../components/SummaryCard"
import IncomeExpenseChart from "../components/IncomeExpenseChart"
import SubscriptionSummary from "../components/SubscriptionSummary"
import GoalsProgress from "../components/GoalsProgress"
import UpcomingBills from "../components/UpcomingBills"
import TransactionList from "../components/TransactionList"
import EmptyState from "../components/EmptyState"
import { useData } from "../hooks/useData"
import { getToday, formatMonthLabel } from "../utils/formatters"
import {
  getMonthSummary,
  getChartData,
  getSubscriptionsSummary,
  getUpcomingBills,
  getRecentTransactions,
} from "../utils/calculations"
import { getLastMonths } from "../utils/reports"

// Saudação conforme a hora do dia.
function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return "Bom dia"
  if (hour < 18) return "Boa tarde"
  return "Boa noite"
}

function Dashboard() {
  const {
    transactions,
    categories,
    subscriptions,
    recurringExpenses,
    goals,
    goalMovements,
  } = useData()

  // Mês de referência: o mês da data de hoje ("YYYY-MM")
  const today = getToday()
  const currentMonth = today.slice(0, 7)

  const summary = getMonthSummary(transactions, currentMonth)
  const chartData = getChartData(transactions, getLastMonths(today, 6))
  const subscriptionsSummary = getSubscriptionsSummary(subscriptions)
  const upcomingBills = getUpcomingBills(subscriptions, recurringExpenses)
  const recentTransactions = getRecentTransactions(transactions)

  // Usuário novo: nada cadastrado ainda
  const hasAnyData =
    transactions.length + subscriptions.length + recurringExpenses.length + goals.length > 0

  return (
    <>
      <Header title={getGreeting()} subtitle={formatMonthLabel(currentMonth)} />

      {!hasAnyData && (
        <div className="panel welcome">
          <h2 className="panel__title">Bem-vindo ao FinanSee</h2>
          <p className="welcome__text">
            Seu painel está vazio por enquanto. Registre uma movimentação, cadastre uma
            assinatura ou crie uma meta, e tudo passa a aparecer aqui.
          </p>
          <div className="welcome__actions">
            <Link className="button button--primary" to="/transacoes">
              Registrar transação
            </Link>
            <Link className="button button--ghost" to="/assinaturas">
              Cadastrar assinatura
            </Link>
            <Link className="button button--ghost" to="/metas">
              Criar meta
            </Link>
          </div>
        </div>
      )}

      <div className="card-grid">
        <SummaryCard label="Saldo do mês" value={summary.balance} icon={Wallet} variant="positive" />
        <SummaryCard label="Receitas do mês" value={summary.income} icon={TrendingUp} variant="positive" />
        <SummaryCard label="Despesas do mês" value={summary.expenses} icon={TrendingDown} variant="negative" />
      </div>

      {transactions.length > 0 ? (
        <IncomeExpenseChart data={chartData} />
      ) : (
        <div className="chart-card">
          <h2 className="chart-card__title">Receitas e despesas</h2>
          <p className="empty-state">Registre transações para ver o gráfico.</p>
        </div>
      )}

      <div className="dashboard-grid">
        <SubscriptionSummary summary={subscriptionsSummary} />

        {goals.length > 0 ? (
          <GoalsProgress goals={goals} goalMovements={goalMovements} />
        ) : (
          <div className="panel">
            <div className="panel__header">
              <h2 className="panel__title">Metas</h2>
            </div>
            <EmptyState
              icon={Target}
              text="Crie uma meta para acompanhar seu progresso."
              actionLabel="Criar meta"
              to="/metas"
            />
          </div>
        )}
      </div>

      <div className="dashboard-grid">
        {upcomingBills.length > 0 ? (
          <UpcomingBills bills={upcomingBills} />
        ) : (
          <div className="panel">
            <div className="panel__header">
              <h2 className="panel__title">Próximas cobranças</h2>
            </div>
            <EmptyState
              icon={CalendarClock}
              text="Nenhuma assinatura ou despesa recorrente cadastrada."
              actionLabel="Cadastrar assinatura"
              to="/assinaturas"
            />
          </div>
        )}

        <div className="panel">
          <div className="panel__header">
            <h2 className="panel__title">Últimas movimentações</h2>
          </div>
          {recentTransactions.length > 0 ? (
            <TransactionList transactions={recentTransactions} categories={categories} />
          ) : (
            <EmptyState
              icon={ArrowLeftRight}
              text="Suas movimentações aparecerão aqui."
              actionLabel="Registrar transação"
              to="/transacoes"
            />
          )}
        </div>
      </div>
    </>
  )
}

export default Dashboard