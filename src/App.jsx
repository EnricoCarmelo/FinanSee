import { Routes, Route, Navigate } from "react-router-dom"
import "./App.css"
import Layout from "./components/Layout"
import ProtectedRoute from "./components/ProtectedRoute"
import Login from "./pages/Login"
import ResetPassword from "./pages/ResetPassword"
import Dashboard from "./pages/Dashboard"
import Transactions from "./pages/Transactions"
import Subscriptions from "./pages/Subscriptions"
import RecurringExpenses from "./pages/RecurringExpenses"
import Goals from "./pages/Goals"
import Reports from "./pages/Reports"

function App() {
  return (
    <Routes>
      {/* Públicas */}
      <Route path="/login" element={<Login />} />
      <Route path="/redefinir-senha" element={<ResetPassword />} />

      {/* Protegidas: exigem login */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/transacoes" element={<Transactions />} />
          <Route path="/assinaturas" element={<Subscriptions />} />
          <Route path="/recorrentes" element={<RecurringExpenses />} />
          <Route path="/metas" element={<Goals />} />
          <Route path="/relatorios" element={<Reports />} />
        </Route>
      </Route>

      {/* Qualquer endereço desconhecido volta ao início */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App