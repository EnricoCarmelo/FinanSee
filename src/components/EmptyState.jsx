import { Link } from "react-router-dom"

// Mensagem amigável para quando ainda não há dados.
// Use "to" para um botão que leva a outra página, ou "onAction" para abrir um modal.
function EmptyState({ icon: Icon, title, text, actionLabel, to, onAction }) {
  return (
    <div className="empty-block">
      {Icon && (
        <span className="empty-block__icon">
          <Icon size={22} />
        </span>
      )}
      {title && <p className="empty-block__title">{title}</p>}
      {text && <p className="empty-block__text">{text}</p>}

      {actionLabel && to && (
        <Link className="button button--primary" to={to}>
          {actionLabel}
        </Link>
      )}
      {actionLabel && !to && onAction && (
        <button className="button button--primary" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  )
}

export default EmptyState