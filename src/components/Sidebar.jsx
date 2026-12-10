import { NavLink } from "react-router-dom"
import {
  LayoutDashboard,
  ArrowLeftRight,
  Repeat,
  CalendarClock,
  Target,
  BarChart3,
  Wallet,
  LogOut,
} from "lucide-react"
import { useAuth } from "../hooks/useAuth"

// Lista dos itens do menu. Para adicionar uma página no futuro,
// basta incluir uma linha aqui.
const menuItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/transacoes", label: "Transações", icon: ArrowLeftRight },
  { to: "/assinaturas", label: "Assinaturas", icon: Repeat },
  { to: "/recorrentes", label: "Recorrentes", icon: CalendarClock },
  { to: "/metas", label: "Metas", icon: Target },
  { to: "/relatorios", label: "Relatórios", icon: BarChart3 },
]

function Sidebar({ isOpen, onClose }) {
  const { user, signOut } = useAuth()
  const displayName = user?.user_metadata?.name || user?.email

  return (
    <aside className={`sidebar ${isOpen ? "sidebar--open" : ""}`}>
      <div className="sidebar__logo">
        <Wallet size={26} />
        <span>FinanSee</span>
      </div>

      <nav className="sidebar__nav">
        {menuItems.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className="sidebar__link"
              onClick={onClose}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="sidebar__footer">
        <div className="sidebar__user">
          <p className="sidebar__user-name">{displayName}</p>
          {user?.user_metadata?.name && (
            <p className="sidebar__user-email">{user.email}</p>
          )}
        </div>
        <button className="sidebar__link sidebar__logout" onClick={signOut}>
          <LogOut size={20} />
          <span>Sair</span>
        </button>
      </div>
    </aside>
  )
}

export default Sidebar