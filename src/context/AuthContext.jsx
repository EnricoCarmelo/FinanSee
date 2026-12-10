import { createContext, useEffect, useState } from "react"
import { supabase } from "../lib/supabaseClient"

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  // true enquanto verificamos se já existe uma sessão salva no navegador
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // 1) Ao abrir o app, recupera a sessão salva (se houver)
    supabase.auth
      .getSession()
      .then(({ data }) => setSession(data.session))
      .finally(() => setLoading(false))

    // 2) Fica ouvindo entradas e saídas (login, logout, sessão renovada)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })

    return () => subscription.unsubscribe()
  }, [])

  // Todas devolvem { error } para a tela mostrar a mensagem.
  async function signIn(email, password) {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return { error }
  }

  async function signUp(name, email, password) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } }, // fica salvo no perfil do usuário
    })
    // Sem sessão após o cadastro = o projeto exige confirmação por e-mail
    return { error, needsConfirmation: !error && !data.session }
  }

  async function signOut() {
    await supabase.auth.signOut()
  }

  const value = {
    user: session?.user ?? null,
    loading,
    signIn,
    signUp,
    signOut,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}