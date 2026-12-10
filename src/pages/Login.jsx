import { useState } from "react"
import { Navigate } from "react-router-dom"
import { Wallet } from "lucide-react"
import { useAuth } from "../hooks/useAuth"

// Diagnóstico: mostra o erro técnico do Supabase na tela e no console.
// Deixe false em produção.
const SHOW_ERROR_DETAILS = false

// Traduz os erros do Supabase para mensagens claras.
function translateAuthError(error) {
  switch (error.code) {
    case "invalid_credentials":
      return "E-mail ou senha incorretos."
    case "user_already_exists":
    case "email_exists":
      return "Este e-mail já está cadastrado. Tente entrar."
    case "weak_password":
      return "Senha fraca. Use pelo menos 6 caracteres."
    case "email_not_confirmed":
      return "Confirme seu e-mail antes de entrar."
    case "email_address_invalid":
      return "Este e-mail não foi aceito. Confira se está correto."
    case "signup_disabled":
    case "email_provider_disabled":
      return "O cadastro por e-mail está desativado no projeto."
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "Muitas tentativas. Aguarde um pouco e tente de novo."
    case "unexpected_failure":
      return "Erro no servidor. Tente novamente em instantes."
    default:
      if (error.message?.toLowerCase().includes("fetch")) {
        return "Sem conexão com o servidor. Verifique sua internet."
      }
      return "Não foi possível concluir. Tente novamente."
  }
}

const SUBTITLES = {
  login: "Entre para acessar suas finanças.",
  signup: "Crie sua conta para organizar suas finanças.",
  forgot: "Informe seu e-mail e enviaremos um link para criar uma nova senha.",
}

function Login() {
  const { user, signIn, signUp, resetPassword } = useAuth()

  const [mode, setMode] = useState("login") // "login", "signup" ou "forgot"
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState("")
  const [errorDetail, setErrorDetail] = useState("")
  const [notice, setNotice] = useState("")
  const [submitting, setSubmitting] = useState(false)

  // Já está logado? Vai direto para o sistema.
  if (user) return <Navigate to="/" replace />

  const isSignup = mode === "signup"
  const isForgot = mode === "forgot"

  function changeMode(newMode) {
    setMode(newMode)
    setErrors({})
    setFormError("")
    setErrorDetail("")
    setNotice("")
  }

  function validate() {
    const newErrors = {}
    if (isSignup && name.trim() === "") newErrors.name = "Informe seu nome."
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) newErrors.email = "Informe um e-mail válido."
    if (!isForgot && password.length < 6) {
      newErrors.password = "A senha precisa ter pelo menos 6 caracteres."
    }
    return newErrors
  }

  function showError(error) {
    setFormError(translateAuthError(error))
    if (SHOW_ERROR_DETAILS) {
      console.error("Erro de autenticação:", error)
      setErrorDetail(
        `Detalhe técnico: ${error.code ?? error.status ?? "sem código"} · ${error.message}`
      )
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setFormError("")
    setErrorDetail("")
    setNotice("")

    const newErrors = validate()
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setSubmitting(true)

    if (isForgot) {
      const { error } = await resetPassword(email.trim())
      if (error) showError(error)
      else {
        // Mesma mensagem exista ou não a conta, para não revelar quem está cadastrado.
        setNotice(
          "Se existir uma conta com este e-mail, enviamos um link para redefinir a senha. Confira também a caixa de spam."
        )
      }
    } else if (isSignup) {
      const { error, needsConfirmation } = await signUp(name.trim(), email.trim(), password)
      if (error) showError(error)
      else if (needsConfirmation) {
        setNotice("Conta criada! Enviamos um link de confirmação para o seu e-mail.")
      }
    } else {
      const { error } = await signIn(email.trim(), password)
      if (error) showError(error)
    }

    // Em caso de sucesso no login, o AuthContext atualiza o usuário e a tela redireciona sozinha.
    setSubmitting(false)
  }

  const submitLabel = isForgot ? "Enviar link" : isSignup ? "Criar conta" : "Entrar"

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-card__logo">
          <Wallet size={28} />
          <span>FinanSee</span>
        </div>
        <p className="auth-card__subtitle">{SUBTITLES[mode]}</p>

        {!isForgot && (
          <div className="segmented">
            <button
              type="button"
              className={`segmented__option ${!isSignup ? "segmented__option--positive" : ""}`}
              onClick={() => changeMode("login")}
            >
              Entrar
            </button>
            <button
              type="button"
              className={`segmented__option ${isSignup ? "segmented__option--positive" : ""}`}
              onClick={() => changeMode("signup")}
            >
              Criar conta
            </button>
          </div>
        )}

        <form className="form auth-card__form" onSubmit={handleSubmit} noValidate>
          {isSignup && (
            <label className="field">
              <span className="field__label">Nome</span>
              <input
                className="field__input"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Como devemos te chamar?"
              />
              {errors.name && <span className="field__error">{errors.name}</span>}
            </label>
          )}

          <label className="field">
            <span className="field__label">E-mail</span>
            <input
              className="field__input"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@email.com"
            />
            {errors.email && <span className="field__error">{errors.email}</span>}
          </label>

          {!isForgot && (
            <label className="field">
              <span className="field__label">Senha</span>
              <input
                className="field__input"
                type="password"
                autoComplete={isSignup ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo de 6 caracteres"
              />
              {errors.password && <span className="field__error">{errors.password}</span>}
            </label>
          )}

          {mode === "login" && (
            <button type="button" className="link-button" onClick={() => changeMode("forgot")}>
              Esqueci minha senha
            </button>
          )}

          {formError && (
            <div className="alert" role="alert">
              <div>
                <p>{formError}</p>
                {errorDetail && <p className="alert__detail">{errorDetail}</p>}
              </div>
            </div>
          )}
          {notice && (
            <div className="notice" role="status">
              {notice}
            </div>
          )}

          <button type="submit" className="button button--primary" disabled={submitting}>
            {submitting ? "Aguarde..." : submitLabel}
          </button>

          {isForgot && (
            <button type="button" className="link-button" onClick={() => changeMode("login")}>
              Voltar para o login
            </button>
          )}
        </form>
      </div>
    </div>
  )
}

export default Login