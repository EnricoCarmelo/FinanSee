import { useState } from "react"
import { roundMoney, getToday } from "../utils/formatters"
import { BILLING_CYCLES } from "../utils/recurrence"

function RecurringExpenseForm({ categories, initialValues, onSubmit, onCancel }) {
  const [name, setName] = useState(initialValues?.name ?? "")
  const [amount, setAmount] = useState(initialValues?.amount ?? "")
  const [billingCycle, setBillingCycle] = useState(initialValues?.billingCycle ?? "monthly")
  const [dueDate, setDueDate] = useState(initialValues?.dueDate ?? getToday())
  const [categoryId, setCategoryId] = useState(initialValues?.categoryId ?? "")
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const expenseCategories = categories.filter((c) => c.type === "expense")

  function validate() {
    const newErrors = {}
    if (name.trim() === "") newErrors.name = "Informe o nome."
    if (!(Number(amount) > 0)) newErrors.amount = "Informe um valor maior que zero."
    if (dueDate === "") newErrors.dueDate = "Informe o vencimento."
    if (categoryId === "") newErrors.categoryId = "Escolha uma categoria."
    return newErrors
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (submitting) return

    const newErrors = validate()
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setSubmitting(true)
    await onSubmit({
      name: name.trim(),
      amount: roundMoney(Number(amount)),
      billingCycle,
      dueDate,
      categoryId,
    })
    setSubmitting(false)
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <label className="field">
        <span className="field__label">Nome</span>
        <input
          className="field__input"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex.: Energia elétrica"
        />
        {errors.name && <span className="field__error">{errors.name}</span>}
      </label>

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
          <span className="field__label">Periodicidade</span>
          <select
            className="field__input"
            value={billingCycle}
            onChange={(e) => setBillingCycle(e.target.value)}
          >
            {Object.entries(BILLING_CYCLES).map(([key, cycle]) => (
              <option key={key} value={key}>
                {cycle.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="form__row">
        <label className="field">
          <span className="field__label">Vencimento</span>
          <input
            className="field__input"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
          {errors.dueDate && <span className="field__error">{errors.dueDate}</span>}
        </label>

        <label className="field">
          <span className="field__label">Categoria</span>
          <select
            className="field__input"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="">Selecione...</option>
            {expenseCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {errors.categoryId && <span className="field__error">{errors.categoryId}</span>}
        </label>
      </div>

      <div className="form__actions">
        <button type="button" className="button button--ghost" onClick={onCancel} disabled={submitting}>
          Cancelar
        </button>
        <button type="submit" className="button button--primary" disabled={submitting}>
          {submitting ? "Salvando..." : "Salvar"}
        </button>
      </div>
    </form>
  )
}

export default RecurringExpenseForm