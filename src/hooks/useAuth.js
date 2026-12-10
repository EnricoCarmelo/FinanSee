import { useContext } from "react"
import { AuthContext } from "../context/AuthContext"

// Uso: const { user, signOut } = useAuth()
export function useAuth() {
  const context = useContext(AuthContext)
  if (context === null) {
    throw new Error("useAuth precisa estar dentro de um <AuthProvider>")
  }
  return context
}