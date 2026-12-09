import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts"
import { formatCurrency } from "../utils/formatters"

// O Recharts desenha em SVG, então as cores ficam em hexadecimal (as mesmas da paleta).
const GRID_COLOR = "#263642"
const AXIS_COLOR = "#8b98a5"
const GOAL_COLORS = ["#36c98f", "#f4f7fa", "#ffb84d", "#6ea8fe", "#8b98a5"]

const tooltipStyles = {
  contentStyle: { background: "#192630", border: "1px solid #263642", borderRadius: 12 },
  labelStyle: { color: "#f4f7fa" },
}

// 1500 -> "1,5k"
function compact(value) {
  return value >= 1000 ? `${String(value / 1000).replace(".", ",")}k` : value
}

// Moldura comum: título, mensagem de "sem dados" e área com altura fixa.
function ChartCard({ title, isEmpty, children }) {
  return (
    <div className="chart-card">
      <h2 className="chart-card__title">{title}</h2>
      {isEmpty ? (
        <p className="empty-state">Sem dados no período.</p>
      ) : (
        <div className="chart-card__body">{children}</div>
      )}
    </div>
  )
}

// Evolução das despesas mês a mês (linha)
export function ExpensesTrendChart({ data }) {
  return (
    <ChartCard title="Evolução dos gastos" isEmpty={data.every((row) => row.expenses === 0)}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid stroke={GRID_COLOR} vertical={false} />
          <XAxis dataKey="month" stroke={AXIS_COLOR} tickLine={false} axisLine={false} />
          <YAxis stroke={AXIS_COLOR} tickLine={false} axisLine={false} tickFormatter={compact} />
          <Tooltip formatter={(value) => formatCurrency(value)} {...tooltipStyles} />
          <Line
            type="monotone"
            dataKey="expenses"
            name="Despesas"
            stroke="#ff6b6b"
            strokeWidth={2}
            dot={{ r: 3 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

// Despesas por categoria (barras horizontais, uma cor só)
export function CategoryChart({ data }) {
  const chartData = data.map((row) => ({ ...row, label: `${row.name} (${row.percent}%)` }))

  return (
    <ChartCard title="Despesas por categoria" isEmpty={data.length === 0}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} layout="vertical" margin={{ right: 16 }}>
          <CartesianGrid stroke={GRID_COLOR} horizontal={false} />
          <XAxis
            type="number"
            stroke={AXIS_COLOR}
            tickLine={false}
            axisLine={false}
            tickFormatter={compact}
          />
          <YAxis
            type="category"
            dataKey="label"
            width={140}
            stroke={AXIS_COLOR}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            formatter={(value) => formatCurrency(value)}
            cursor={{ fill: "rgba(255,255,255,0.04)" }}
            {...tooltipStyles}
          />
          <Bar dataKey="value" name="Despesas" fill="#ff6b6b" radius={[0, 6, 6, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

// Quanto foi pago em assinaturas em cada mês
export function SubscriptionsChart({ data }) {
  return (
    <ChartCard title="Gastos com assinaturas" isEmpty={data.every((row) => row.total === 0)}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid stroke={GRID_COLOR} vertical={false} />
          <XAxis dataKey="month" stroke={AXIS_COLOR} tickLine={false} axisLine={false} />
          <YAxis stroke={AXIS_COLOR} tickLine={false} axisLine={false} tickFormatter={compact} />
          <Tooltip
            formatter={(value) => formatCurrency(value)}
            cursor={{ fill: "rgba(255,255,255,0.04)" }}
            {...tooltipStyles}
          />
          <Bar dataKey="total" name="Assinaturas" fill="#ff6b6b" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

// Saldo acumulado de cada meta (uma linha por meta)
export function GoalsEvolutionChart({ data, goals }) {
  return (
    <ChartCard title="Evolução das metas" isEmpty={goals.length === 0}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid stroke={GRID_COLOR} vertical={false} />
          <XAxis dataKey="month" stroke={AXIS_COLOR} tickLine={false} axisLine={false} />
          <YAxis stroke={AXIS_COLOR} tickLine={false} axisLine={false} tickFormatter={compact} />
          <Tooltip formatter={(value) => formatCurrency(value)} {...tooltipStyles} />
          <Legend />
          {goals.map((goal, index) => (
            <Line
              key={goal.id}
              type="monotone"
              dataKey={goal.id}
              name={goal.name}
              stroke={GOAL_COLORS[index % GOAL_COLORS.length]}
              strokeWidth={2}
              dot={{ r: 3 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}