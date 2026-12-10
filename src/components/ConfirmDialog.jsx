import { useState } from "react"
import Modal from "./Modal"

// onConfirm pode ser assíncrono: o botão fica desativado até terminar.
// Quem decide fechar o diálogo é a página (só quando a operação der certo).
function ConfirmDialog({ title, message, confirmLabel = "Excluir", onConfirm, onCancel }) {
  const [busy, setBusy] = useState(false)

  async function handleConfirm() {
    setBusy(true)
    await onConfirm()
    setBusy(false)
  }

  return (
    <Modal title={title} onClose={onCancel}>
      <p className="confirm__message">{message}</p>
      <div className="form__actions">
        <button className="button button--ghost" onClick={onCancel} disabled={busy}>
          Cancelar
        </button>
        <button className="button button--danger" onClick={handleConfirm} disabled={busy}>
          {busy ? "Aguarde..." : confirmLabel}
        </button>
      </div>
    </Modal>
  )
}

export default ConfirmDialog