import { useState } from "react"
import { roundMoney, getToday } from "../utils/formatters"

// onSubmit pode ser assíncrono: o botão fica desativado enquanto grava.
function TransactionForm({ categories, initialValues, onSubmit, onCancel }) {
  const [type, setType] = useState(initialValues?.type ?? "expense")
  const [description, setDescription] = useState(initialValues?.description ?? "")
  const [amount, setAmount] = useState(initialValues?.amount ?? "")
  const [date, setDate] = useState(initialValues?.date ?? getToday())
  const [categoryId, setCategoryId] = useState(initialValues?.categoryId ?? "")
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  // Só mostra categorias do tipo escolhido
  const availableCategories = categories.filter((c) => c.type === type)

  function handleTypeChange(newType) {
    setType(newType)
    setCategoryId("") // a categoria antiga pode não existir no novo tipo
  }

  function validate() {
    const newErrors = {}
    if (description.trim() === "") newErrors.description = "Informe uma descrição."
    if (!(Number(amount) > 0)) newErrors.amount = "Informe um valor maior que zero."
    if (date === "") newErrors.date = "Informe a data."
    if (categoryId === "") newErrors.categoryId = "Escolha uma categoria."
    return newErrors
  }

  async function handleSubmit(e) {
    e.preventDefault() // impede o navegador de recarregar a página
    if (submitting) return

    const newErrors = validate()
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setSubmitting(true)
    await onSubmit({
      type,
      description: description.trim(),
      amount: roundMoney(Number(amount)),
      date,
      categoryId,
    })
    setSubmitting(false)
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <div className="segmented">
        <button
          type="button"
          className={`segmented__option ${type === "expense" ? "segmented__option--negative" : ""}`}
          onClick={() => handleTypeChange("expense")}
        >
          Despesa
        </button>
        <button
          type="button"
          className={`segmented__option ${type === "income" ? "segmented__option--positive" : ""}`}
          onClick={() => handleTypeChange("income")}
        >
          Receita
        </button>
      </div>

      <label className="field">
        <span className="field__label">Descrição</span>
        <input
          className="field__input"
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Ex.: Supermercado"
        />
        {errors.description && <span className="field__error">{errors.description}</span>}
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

      <label className="field">
        <span className="field__label">Categoria</span>
        <select
          className="field__input"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
        >
          <option value="">Selecione...</option>
          {availableCategories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        {errors.categoryId && <span className="field__error">{errors.categoryId}</span>}
      </label>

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

export default TransactionForm