import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts"
import { formatCurrency } from "../utils/formatters"

function IncomeExpenseChart({ data }) {
  return (
    <div className="chart-card">
      <h2 className="chart-card__title">Receitas e despesas</h2>

      <div className="chart-card__body">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barGap={6}>
            <CartesianGrid stroke="#263642" vertical={false} />
            <XAxis dataKey="month" stroke="#8b98a5" tickLine={false} axisLine={false} />
            <YAxis
              stroke="#8b98a5"
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `${value / 1000}k`}
            />
            <Tooltip
              formatter={(value) => formatCurrency(value)}
              contentStyle={{
                background: "#192630",
                border: "1px solid #263642",
                borderRadius: 12,
              }}
              cursor={{ fill: "rgba(255,255,255,0.04)" }}
            />
            <Legend />
            <Bar dataKey="income" name="Receitas" fill="#36c98f" radius={[6, 6, 0, 0]} />
            <Bar dataKey="expenses" name="Despesas" fill="#ff6b6b" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default IncomeExpenseChart