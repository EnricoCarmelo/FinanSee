import { useState } from "react"
import { roundMoney } from "../utils/formatters"

// Data de hoje como "YYYY-MM-DD", usando a hora local (evita o erro de fuso).
function getToday() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, "0")
  const day = String(now.getDate()).padStart(2, "0")
  return `${now.getFullYear()}-${month}-${day}`
}

function PaymentForm({ defaultAmount, onSubmit, onCancel }) {
  const [date, setDate] = useState(getToday())
  const [amount, setAmount] = useState(defaultAmount)
  const [errors, setErrors] = useState({})

  function validate() {
    const newErrors = {}
    if (date === "") newErrors.date = "Informe a data do pagamento."
    if (!(Number(amount) > 0)) newErrors.amount = "Informe um valor maior que zero."
    return newErrors
  }

  function handleSubmit(e) {
    e.preventDefault()
    const newErrors = validate()
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    onSubmit({ date, amount: roundMoney(Number(amount)) })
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
        <button type="button" className="button button--ghost" onClick={onCancel}>
          Cancelar
        </button>
        <button type="submit" className="button button--primary">
          Registrar pagamento
        </button>
      </div>
    </form>
  )
}

export default PaymentForm