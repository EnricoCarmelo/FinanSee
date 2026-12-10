import { useState } from "react"
import { Link } from "react-router-dom"
import { Wallet } from "lucide-react"
import { useAuth } from "../hooks/useAuth"

function translateError(error) {
  switch (error.code) {
    case "same_password":
      return "A nova senha precisa ser diferente da atual."
    case "weak_password":
      return "Senha fraca. Use pelo menos 6 caracteres."
    case "over_request_rate_limit":
      return "Muitas tentativas. Aguarde um pouco e tente de novo."
    default:
      if (error.message?.toLowerCase().includes("fetch")) {
        return "Sem conexão com o servidor. Verifique sua internet."
      }
      return "Não foi possível alterar a senha. Tente novamente."
  }
}

function ResetPassword() {
  const { user, loading, updatePassword } = useAuth()

  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState("")
  const [done, setDone] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  function validate() {
    const newErrors = {}
    if (password.length < 6) newErrors.password = "A senha precisa ter pelo menos 6 caracteres."
    if (confirm !== password) newErrors.confirm = "As senhas não são iguais."
    return newErrors
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (submitting) return
    setFormError("")

    const newErrors = validate()
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setSubmitting(true)
    const { error } = await updatePassword(password)
    setSubmitting(false)

    if (error) setFormError(translateError(error))
    else setDone(true)
  }

  if (loading) {
    return <div className="screen-center">Carregando...</div>
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-card__logo">
          <Wallet size={28} />
          <span>FinanSee</span>
        </div>

        {/* Sem sessão = o link venceu, já foi usado ou a página foi aberta direto */}
        {!user && (
          <>
            <p className="auth-card__subtitle">
              Este link é inválido ou expirou. Peça um novo link para redefinir sua senha.
            </p>
            <Link className="button button--primary auth-card__button" to="/login">
              Voltar para o login
            </Link>
          </>
        )}

        {user && done && (
          <>
            <div className="notice auth-card__form" role="status">
              Senha alterada com sucesso!
            </div>
            <Link className="button button--primary auth-card__button" to="/">
              Ir para o sistema
            </Link>
          </>
        )}

        {user && !done && (
          <>
            <p className="auth-card__subtitle">Escolha uma nova senha para a sua conta.</p>

            <form className="form" onSubmit={handleSubmit} noValidate>
              <label className="field">
                <span className="field__label">Nova senha</span>
                <input
                  className="field__input"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo de 6 caracteres"
                />
                {errors.password && <span className="field__error">{errors.password}</span>}
              </label>

              <label className="field">
                <span className="field__label">Repita a nova senha</span>
                <input
                  className="field__input"
                  type="password"
                  autoComplete="new-password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                />
                {errors.confirm && <span className="field__error">{errors.confirm}</span>}
              </label>

              {formError && (
                <div className="alert" role="alert">
                  {formError}
                </div>
              )}

              <button type="submit" className="button button--primary" disabled={submitting}>
                {submitting ? "Salvando..." : "Salvar nova senha"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}

export default ResetPassword