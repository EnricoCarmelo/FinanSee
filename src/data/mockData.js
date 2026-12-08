// Dados fictícios do FinanSee.
// Cada lista aqui vira uma tabela no Supabase (Etapa 5).
// Regras: valores em decimal, datas no formato "YYYY-MM-DD".

export const categories = [
  { id: "c1", name: "Moradia", type: "expense" },
  { id: "c2", name: "Alimentação", type: "expense" },
  { id: "c3", name: "Transporte", type: "expense" },
  { id: "c4", name: "Lazer", type: "expense" },
  { id: "c5", name: "Saúde", type: "expense" },
  { id: "c6", name: "Assinaturas", type: "expense" },
  { id: "c7", name: "Educação", type: "expense" },
  { id: "c8", name: "Salário", type: "income" },
  { id: "c9", name: "Freelance", type: "income" },
]

// Única fonte dos totais de receitas e despesas.
// sourceType/sourceId ligam a transação à assinatura ou despesa recorrente que a gerou.
export const transactions = [
  // Dezembro
  { id: "t1", type: "income", description: "Salário", amount: 5200.0, date: "2026-12-05", categoryId: "c8", sourceType: null, sourceId: null },
  { id: "t2", type: "income", description: "Projeto freelance", amount: 850.0, date: "2026-12-03", categoryId: "c9", sourceType: null, sourceId: null },
  { id: "t3", type: "expense", description: "Aluguel", amount: 1500.0, date: "2026-12-05", categoryId: "c1", sourceType: "recurring", sourceId: "r1" },
  { id: "t4", type: "expense", description: "Internet", amount: 119.9, date: "2026-12-06", categoryId: "c1", sourceType: "recurring", sourceId: "r2" },
  { id: "t5", type: "expense", description: "Netflix", amount: 55.9, date: "2026-12-04", categoryId: "c6", sourceType: "subscription", sourceId: "s1" },
  { id: "t6", type: "expense", description: "Supermercado", amount: 487.35, date: "2026-12-02", categoryId: "c2", sourceType: null, sourceId: null },
  { id: "t7", type: "expense", description: "Combustível", amount: 210.0, date: "2026-12-01", categoryId: "c3", sourceType: null, sourceId: null },
  { id: "t8", type: "expense", description: "Cinema", amount: 64.0, date: "2026-12-06", categoryId: "c4", sourceType: null, sourceId: null },
  // Novembro
  { id: "t9", type: "income", description: "Salário", amount: 5200.0, date: "2026-11-05", categoryId: "c8", sourceType: null, sourceId: null },
  { id: "t10", type: "expense", description: "Aluguel", amount: 1500.0, date: "2026-11-05", categoryId: "c1", sourceType: "recurring", sourceId: "r1" },
  { id: "t11", type: "expense", description: "Internet", amount: 119.9, date: "2026-11-06", categoryId: "c1", sourceType: "recurring", sourceId: "r2" },
  { id: "t12", type: "expense", description: "Netflix", amount: 55.9, date: "2026-11-04", categoryId: "c6", sourceType: "subscription", sourceId: "s1" },
  { id: "t13", type: "expense", description: "Supermercado", amount: 612.8, date: "2026-11-10", categoryId: "c2", sourceType: null, sourceId: null },
  { id: "t14", type: "expense", description: "Consulta médica", amount: 280.0, date: "2026-11-18", categoryId: "c5", sourceType: null, sourceId: null },
]

// Cadastro das assinaturas. NÃO soma nas despesas.
// billingCycle: "monthly" ou "yearly". status: "active" ou "canceled".
export const subscriptions = [
  { id: "s1", name: "Netflix", description: "Plano padrão", amount: 55.9, categoryId: "c6", billingCycle: "monthly", nextBillingDate: "2027-01-04", status: "active", paymentMethod: "Cartão final 1234" },
  { id: "s2", name: "Spotify", description: "Plano individual", amount: 23.9, categoryId: "c6", billingCycle: "monthly", nextBillingDate: "2026-12-12", status: "active", paymentMethod: "Cartão final 1234" },
  { id: "s3", name: "Armazenamento em nuvem", description: "200 GB", amount: 119.0, categoryId: "c6", billingCycle: "yearly", nextBillingDate: "2027-03-20", status: "active", paymentMethod: "Pix" },
  { id: "s4", name: "YouTube Premium", description: "", amount: 24.9, categoryId: "c6", billingCycle: "monthly", nextBillingDate: "2026-10-15", status: "canceled", paymentMethod: "" },
]

// Cadastro das despesas fixas. NÃO soma nas despesas.
export const recurringExpenses = [
  { id: "r1", name: "Aluguel", amount: 1500.0, categoryId: "c1", billingCycle: "monthly", dueDate: "2027-01-05" },
  { id: "r2", name: "Internet", amount: 119.9, categoryId: "c1", billingCycle: "monthly", dueDate: "2027-01-06" },
  { id: "r3", name: "Energia elétrica", amount: 185.0, categoryId: "c1", billingCycle: "monthly", dueDate: "2026-12-15" },
  { id: "r4", name: "Mensalidade do curso", amount: 320.0, categoryId: "c7", billingCycle: "monthly", dueDate: "2026-12-10" },
]

export const goals = [
  { id: "g1", name: "Notebook novo", description: "Para estudos e trabalho", targetAmount: 4500.0, createdAt: "2026-08-01", deadline: "2027-04-30", status: "active" },
  { id: "g2", name: "Viagem de férias", description: "Praia em julho", targetAmount: 3000.0, createdAt: "2026-10-01", deadline: "2027-07-01", status: "active" },
]

// Histórico das metas. O saldo de cada meta é calculado somando estes registros:
// depósitos (deposit) somam, retiradas (withdrawal) subtraem.
export const goalMovements = [
  { id: "m1", goalId: "g1", type: "deposit", amount: 500.0, date: "2026-08-15" },
  { id: "m2", goalId: "g1", type: "deposit", amount: 500.0, date: "2026-09-15" },
  { id: "m3", goalId: "g1", type: "deposit", amount: 400.0, date: "2026-10-15" },
  { id: "m4", goalId: "g1", type: "withdrawal", amount: 100.0, date: "2026-10-20" },
  { id: "m5", goalId: "g1", type: "deposit", amount: 600.0, date: "2026-11-15" },
  { id: "m6", goalId: "g1", type: "deposit", amount: 500.0, date: "2026-12-03" },
  { id: "m7", goalId: "g2", type: "deposit", amount: 300.0, date: "2026-10-20" },
  { id: "m8", goalId: "g2", type: "deposit", amount: 400.0, date: "2026-11-20" },
  { id: "m9", goalId: "g2", type: "deposit", amount: 300.0, date: "2026-12-04" },
]