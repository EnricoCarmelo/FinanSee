import { useContext } from "react"
import { DataContext } from "../context/DataContext"

// Hook para as páginas lerem o armazém de dados.
// Uso: const { transactions } = useData()
export function useData() {
  const context = useContext(DataContext)
  if (context === null) {
    throw new Error("useData precisa estar dentro de um <DataProvider>")
  }
  return context
}