import { useState } from "react"
import { roundMoney, getToday } from "../utils/formatters"
import { addMonths } from "../utils/recurrence"

function GoalForm({ initialValues, onSubmit, onCancel }) {
  const isEditing = Boolean(initialValues)

  const [name, setName] = useState(initialValues?.name ?? "")
  const [description, setDescription] = useState(initialValues?.description ?? "")
  const [targetAmount, setTargetAmount] = useState(initialValues?.targetAmount ?? "")
  const [deadline, setDeadline] = useState(
    initialValues?.deadline ?? addMonths(getToday(), 6)
  )
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  function validate() {
    const newErrors = {}
    if (name.trim() === "") newErrors.name = "Informe o nome da meta."
    if (!(Number(targetAmount) > 0)) newErrors.targetAmount = "Informe um valor maior que zero."
    if (deadline === "") newErrors.deadline = "Informe o prazo."
    else if (!isEditing && deadline <= getToday()) newErrors.deadline = "O prazo deve ser uma data futura."
    return newErrors
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (submitting) return

    const newErrors = validate()
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    const data = {
      name: name.trim(),
      description: description.trim(),
      targetAmount: roundMoney(Number(targetAmount)),
      deadline,
    }
    // Só uma meta nova recebe data de criação; ao editar, ela é preservada.
    if (!isEditing) data.createdAt = getToday()

    setSubmitting(true)
    await onSubmit(data)
    setSubmitting(false)
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <label className="field">
        <span className="field__label">Nome da meta</span>
        <input
          className="field__input"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex.: Notebook novo"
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
          placeholder="Ex.: Para estudos e trabalho"
        />
      </label>

      <div className="form__row">
        <label className="field">
          <span className="field__label">Valor desejado (R$)</span>
          <input
            className="field__input"
            type="number"
            step="0.01"
            min="0"
            value={targetAmount}
            onChange={(e) => setTargetAmount(e.target.value)}
            placeholder="0,00"
          />
          {errors.targetAmount && <span className="field__error">{errors.targetAmount}</span>}
        </label>

        <label className="field">
          <span className="field__label">Prazo desejado</span>
          <input
            className="field__input"
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
          />
          {errors.deadline && <span className="field__error">{errors.deadline}</span>}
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

export default GoalForm