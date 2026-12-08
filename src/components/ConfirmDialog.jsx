import Modal from "./Modal"

function ConfirmDialog({ title, message, confirmLabel = "Excluir", onConfirm, onCancel }) {
  return (
    <Modal title={title} onClose={onCancel}>
      <p className="confirm__message">{message}</p>
      <div className="form__actions">
        <button className="button button--ghost" onClick={onCancel}>
          Cancelar
        </button>
        <button className="button button--danger" onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </Modal>
  )
}

export default ConfirmDialog