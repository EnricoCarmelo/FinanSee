import { Navigate, Outlet } from "react-router-dom"
import { useAuth } from "../hooks/useAuth"
import { DataProvider } from "../context/DataContext"

// Guarda as páginas do sistema: sem login, vai para /login.
function ProtectedRoute() {
  const { user, loading } = useAuth()

  if (loading) {
    return <div className="screen-center">Carregando...</div>
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  // key={user.id}: ao trocar de usuário, o armazém de dados é recriado do zero.
  return (
    <DataProvider key={user.id}>
      <Outlet />
    </DataProvider>
  )
}

export default ProtectedRoute