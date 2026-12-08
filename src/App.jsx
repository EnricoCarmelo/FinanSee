import { Routes, Route } from "react-router-dom"
import Layout from "./components/Layout"
import Dashboard from "./pages/Dashboard"
import Transactions from "./pages/Transactions"
import Subscriptions from "./pages/Subscriptions"
import RecurringExpenses from "./pages/RecurringExpenses"
import Goals from "./pages/Goals"
import Reports from "./pages/Reports"
import "./App.css"

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/transacoes" element={<Transactions />} />
        <Route path="/assinaturas" element={<Subscriptions />} />
        <Route path="/recorrentes" element={<RecurringExpenses />} />
        <Route path="/metas" element={<Goals />} />
        <Route path="/relatorios" element={<Reports />} />
      </Route>
    </Routes>
  )
}

export default App