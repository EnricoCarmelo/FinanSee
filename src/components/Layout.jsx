import { useState } from "react"
import { Outlet } from "react-router-dom"
import { Menu } from "lucide-react"
import Sidebar from "./Sidebar"

function Layout() {
  // true = menu aberto (só faz diferença em telas pequenas)
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <div className="layout">
      <Sidebar isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />

      {/* Fundo escurecido atrás do menu aberto (só aparece no celular) */}
      {isMenuOpen && (
        <div className="overlay" onClick={() => setIsMenuOpen(false)} />
      )}

      <main className="layout__content">
        <button
          className="menu-button"
          onClick={() => setIsMenuOpen(true)}
          aria-label="Abrir menu"
        >
          <Menu size={22} />
        </button>

        <Outlet />
      </main>
    </div>
  )
}

export default Layout