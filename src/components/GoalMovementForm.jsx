import { useState } from "react"
import { roundMoney, getToday, formatCurrency } from "../utils/formatters"

// type: "deposit" ou "withdrawal" (definido pelo botão que abriu o modal).
// balance: saldo atual da meta, usado para bloquear retirada maior que o saldo.
function GoalMovementForm({ type, balance, onSubmit, onCancel }) {
  const isDeposit = type === "deposit"

  const [amount, setAmount] = useState("")
  const [date, setDate] = useState(getToday())
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  function validate() {
    const newErrors = {}
    const value = Number(amount)
    if (!(value > 0)) {
      newErrors.amount = "Informe um valor maior que zero."
    } else if (!isDeposit && value > balance) {
      newErrors.amount = `Saldo insuficiente. Disponível: ${formatCurrency(balance)}.`
    }
    if (date === "") newErrors.date = "Informe a data."
    return newErrors
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (submitting) return

    const newErrors = validate()
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setSubmitting(true)
    await onSubmit({ type, amount: roundMoney(Number(amount)), date })
    setSubmitting(false)
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <div className="form__row">
        <label className="field">
          <span className="field__label">Valor (R$)</span>
          <input
            className="field__input"
            type="number"
            step="0.01"
            min="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0,00"
          />
          {errors.amount && <span className="field__error">{errors.amount}</span>}
        </label>

        <label className="field">
          <span className="field__label">Data</span>
          <input
            className="field__input"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          {errors.date && <span className="field__error">{errors.date}</span>}
        </label>
      </div>

      <div className="form__actions">
        <button type="button" className="button button--ghost" onClick={onCancel} disabled={submitting}>
          Cancelar
        </button>
        <button
          type="submit"
          className={`button ${isDeposit ? "button--primary" : "button--danger"}`}
          disabled={submitting}
        >
          {submitting ? "Salvando..." : isDeposit ? "Depositar" : "Retirar"}
        </button>
      </div>
    </form>
  )
}

export default GoalMovementForm