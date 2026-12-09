import { useEffect, useRef } from "react"
import { X } from "lucide-react"

// Pilha de modais abertos: só o de cima reage ao Esc e ao Tab.
const modalStack = []

const FOCUSABLE =
  'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'

function Modal({ title, onClose, children }) {
  const dialogRef = useRef(null)

  // Guarda sempre a versão mais recente de onClose, sem refazer o listener a cada render.
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    const token = Symbol("modal")
    modalStack.push(token)

    const dialog = dialogRef.current
    const previouslyFocused = document.activeElement

    // Foco inicial: primeiro campo do formulário (ou o primeiro botão).
    const firstField = dialog.querySelector("input, select, textarea")
    const firstItem = firstField ?? dialog.querySelector(FOCUSABLE)
    firstItem?.focus()

    function handleKeyDown(e) {
      if (modalStack[modalStack.length - 1] !== token) return

      if (e.key === "Escape") {
        onCloseRef.current()
        return
      }

      // Mantém o Tab preso dentro do modal.
      if (e.key === "Tab") {
        const items = dialog.querySelectorAll(FOCUSABLE)
        if (items.length === 0) return
        const first = items[0]
        const last = items[items.length - 1]

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown)

    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      const index = modalStack.indexOf(token)
      if (index > -1) modalStack.splice(index, 1)
      // Devolve o foco para o botão que abriu o modal.
      previouslyFocused?.focus?.()
    }
  }, [])

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        ref={dialogRef}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal__header">
          <h2 className="modal__title">{title}</h2>
          <button className="icon-button" onClick={onClose} aria-label="Fechar">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export default Modal