
import { NavLink } from "react-router-dom"
import {
  LayoutDashboard,
  ArrowLeftRight,
  Repeat,
  CalendarClock,
  Target,
  BarChart3,
  Wallet,
} from "lucide-react"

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
    </aside>
  )
}

export default Sidebar