import { useState } from "react"
import { roundMoney, getToday } from "../utils/formatters"

function PaymentForm({ defaultAmount, onSubmit, onCancel }) {
  const [date, setDate] = useState(getToday())
  const [amount, setAmount] = useState(defaultAmount)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  function validate() {
    const newErrors = {}
    if (date === "") newErrors.date = "Informe a data do pagamento."
    if (!(Number(amount) > 0)) newErrors.amount = "Informe um valor maior que zero."
    return newErrors
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (submitting) return

    const newErrors = validate()
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setSubmitting(true)
    await onSubmit({ date, amount: roundMoney(Number(amount)) })
    setSubmitting(false)
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <div className="form__row">
        <label className="field">
          <span className="field__label">Data do pagamento</span>
          <input
            className="field__input"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          {errors.date && <span className="field__error">{errors.date}</span>}
        </label>

        <label className="field">
          <span className="field__label">Valor pago (R$)</span>
          <input
            className="field__input"
            type="number"
            step="0.01"
            min="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          {errors.amount && <span className="field__error">{errors.amount}</span>}
        </label>
      </div>

      <div className="form__actions">
        <button type="button" className="button button--ghost" onClick={onCancel} disabled={submitting}>
          Cancelar
        </button>
        <button type="submit" className="button button--primary" disabled={submitting}>
          {submitting ? "Registrando..." : "Registrar pagamento"}
        </button>
      </div>
    </form>
  )
}

export default PaymentForm