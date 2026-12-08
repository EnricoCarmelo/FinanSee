import { useState } from "react"
import { roundMoney } from "../utils/formatters"
import { BILLING_CYCLES } from "../utils/recurrence"

// Data de hoje como "YYYY-MM-DD", usando a hora local (evita o erro de fuso).
function getToday() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, "0")
  const day = String(now.getDate()).padStart(2, "0")
  return `${now.getFullYear()}-${month}-${day}`
}

function SubscriptionForm({ categories, initialValues, onSubmit, onCancel }) {
  const [name, setName] = useState(initialValues?.name ?? "")
  const [description, setDescription] = useState(initialValues?.description ?? "")
  const [amount, setAmount] = useState(initialValues?.amount ?? "")
  const [categoryId, setCategoryId] = useState(initialValues?.categoryId ?? "")
  const [billingCycle, setBillingCycle] = useState(initialValues?.billingCycle ?? "monthly")
  const [nextBillingDate, setNextBillingDate] = useState(initialValues?.nextBillingDate ?? getToday())
  const [paymentMethod, setPaymentMethod] = useState(initialValues?.paymentMethod ?? "")
  const [errors, setErrors] = useState({})

  const expenseCategories = categories.filter((c) => c.type === "expense")

  function validate() {
    const newErrors = {}
    if (name.trim() === "") newErrors.name = "Informe o nome."
    if (!(Number(amount) > 0)) newErrors.amount = "Informe um valor maior que zero."
    if (categoryId === "") newErrors.categoryId = "Escolha uma categoria."
    if (nextBillingDate === "") newErrors.nextBillingDate = "Informe a data."
    return newErrors
  }

  function handleSubmit(e) {
    e.preventDefault()
    const newErrors = validate()
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    onSubmit({
      name: name.trim(),
      description: description.trim(),
      amount: roundMoney(Number(amount)),
      categoryId,
      billingCycle,
      nextBillingDate,
      paymentMethod: paymentMethod.trim(),
    })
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
          placeholder="Ex.: Netflix"
        />
        {errors.name && <span className="field__error">{errors.name}</span>}
      </label>

      <label className="field">
        <span className="field__label">Descrição (opcional)</span>
        <input
          className="field__input"
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Ex.: Plano padrão"
        />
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
          <span className="field__label">Próxima cobrança</span>
          <input
            className="field__input"
            type="date"
            value={nextBillingDate}
            onChange={(e) => setNextBillingDate(e.target.value)}
          />
          {errors.nextBillingDate && (
            <span className="field__error">{errors.nextBillingDate}</span>
          )}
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

      <label className="field">
        <span className="field__label">Forma de pagamento (opcional)</span>
        <input
          className="field__input"
          type="text"
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value)}
          placeholder="Ex.: Pix, cartão final 1234"
        />
      </label>

      <div className="form__actions">
        <button type="button" className="button button--ghost" onClick={onCancel}>
          Cancelar
        </button>
        <button type="submit" className="button button--primary">
          Salvar
        </button>
      </div>
    </form>
  )
}

export default SubscriptionForm