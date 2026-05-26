import { useState, useEffect } from 'react';
import { 
  Home, CreditCard, TrendingUp, Target, PieChart as PieIcon, FileText, Users, Settings, 
  Plus, Minus, Bell, Search, LogOut, Wallet, ArrowUpRight, ArrowDownRight,
  Trash2, CheckCircle 
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart as RechartsPie, Pie, Cell, BarChart, Bar 
} from 'recharts';
import { format } from 'date-fns';
import { Toaster, toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

interface Transaction {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  date: string;
  description: string;
  account: string;
  status?: 'completed' | 'pending';
}

interface Goal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  category: string;
}

interface Investment {
  id: string;
  name: string;
  type: string;
  amount: number;
  currentValue: number;
  returnRate: number;
  date: string;
}

interface Budget {
  id: string;
  category: string;
  planned: number;
  spent: number;
}

const CATEGORIES_INCOME = ['Salário', 'Freelance', 'Investimentos', 'Bônus', 'Outros'];
const CATEGORIES_EXPENSE = ['Alimentação', 'Transporte', 'Moradia', 'Saúde', 'Lazer', 'Assinaturas', 'Educação', 'Compras', 'Outros'];

const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: '1', type: 'income', amount: 8500, category: 'Salário', date: '2025-01-01', description: 'Salário mensal', account: 'Conta Principal', status: 'completed' },
  { id: '2', type: 'expense', amount: 245, category: 'Alimentação', date: '2025-01-03', description: 'Supermercado', account: 'Cartão Nubank', status: 'completed' },
  { id: '3', type: 'expense', amount: 120, category: 'Transporte', date: '2025-01-04', description: 'Uber e metrô', account: 'Conta Principal', status: 'completed' },
  { id: '4', type: 'income', amount: 1250, category: 'Freelance', date: '2025-01-05', description: 'Projeto de design', account: 'Conta Principal', status: 'completed' },
  { id: '5', type: 'expense', amount: 89, category: 'Assinaturas', date: '2025-01-06', description: 'Netflix + Spotify', account: 'Cartão Visa', status: 'completed' },
  { id: '6', type: 'expense', amount: 650, category: 'Moradia', date: '2025-01-10', description: 'Aluguel', account: 'Conta Principal', status: 'completed' },
  { id: '7', type: 'income', amount: 420, category: 'Investimentos', date: '2025-01-12', description: 'Dividendos PETR4', account: 'Corretora XP', status: 'completed' },
  { id: '8', type: 'expense', amount: 175, category: 'Saúde', date: '2025-01-15', description: 'Consulta médica', account: 'Cartão Nubank', status: 'completed' },
];

const INITIAL_GOALS: Goal[] = [
  { id: 'g1', title: 'Fundo de Emergência', targetAmount: 15000, currentAmount: 8750, deadline: '2025-12-31', category: 'Poupança' },
  { id: 'g2', title: 'Viagem para Europa', targetAmount: 12000, currentAmount: 3400, deadline: '2025-08-15', category: 'Viagem' },
  { id: 'g3', title: 'Novo Notebook', targetAmount: 8500, currentAmount: 6200, deadline: '2025-04-30', category: 'Tecnologia' },
];

const INITIAL_INVESTMENTS: Investment[] = [
  { id: 'i1', name: 'PETR4', type: 'Ações', amount: 3200, currentValue: 3780, returnRate: 18.1, date: '2024-11-10' },
  { id: 'i2', name: 'Bitcoin', type: 'Criptomoedas', amount: 4500, currentValue: 6120, returnRate: 36.0, date: '2024-09-05' },
  { id: 'i3', name: 'Fundo Imobiliário', type: 'Fundos', amount: 8500, currentValue: 9275, returnRate: 9.1, date: '2024-12-01' },
];

const INITIAL_BUDGETS: Budget[] = [
  { id: 'b1', category: 'Alimentação', planned: 1200, spent: 845 },
  { id: 'b2', category: 'Transporte', planned: 650, spent: 420 },
  { id: 'b3', category: 'Lazer', planned: 800, spent: 930 },
  { id: 'b4', category: 'Assinaturas', planned: 250, spent: 175 },
];

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [currentPage, setCurrentPage] = useState<'dashboard' | 'transactions' | 'budgets' | 'goals' | 'investments' | 'reports' | 'accounts' | 'admin'>('dashboard');
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [goals, setGoals] = useState<Goal[]>(INITIAL_GOALS);
  const [investments] = useState<Investment[]>(INITIAL_INVESTMENTS);
  const [budgets] = useState<Budget[]>(INITIAL_BUDGETS);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('2025-01');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [modalType, setModalType] = useState<'income' | 'expense'>('expense');
  const [newTransaction, setNewTransaction] = useState({
    type: 'expense' as 'income' | 'expense',
    amount: '',
    category: '',
    description: '',
    account: 'Conta Principal',
    date: format(new Date(), 'yyyy-MM-dd')
  });
  const [newGoal, setNewGoal] = useState({
    title: '',
    targetAmount: '',
    deadline: '',
    category: 'Poupança'
  });
  const [user] = useState({
    name: 'Ana Beatriz',
    avatar: 'https://i.pravatar.cc/128?u=ana',
    email: 'ana.beatriz@email.com',
    currency: 'BRL'
  });
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isAdminView, setIsAdminView] = useState(false);
  const [notifications] = useState([
    { id: 1, message: 'Sua meta de Notebook está 73% completa', time: '2h atrás', read: false },
    { id: 2, message: 'Alerta: Gastos com Lazer acima do orçamento', time: '5h atrás', read: false },
    { id: 3, message: 'Dividendos de R$ 420 creditados', time: 'Ontem', read: true },
  ]);

  // Calculate totals
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpense;

  const savingsRate = totalIncome > 0 ? Math.round(((totalIncome - totalExpense) / totalIncome) * 100) : 0;

  // Filtered transactions
  const filteredTransactions = transactions
    .filter(t => {
      const matchesSearch = t.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           t.category.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesMonth = t.date.startsWith(selectedMonth);
      return matchesSearch && matchesMonth;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Chart data
  const monthlyData = [
    { month: 'Dez', income: 8200, expense: 6100 },
    { month: 'Jan', income: 9750, expense: 5340 },
    { month: 'Fev', income: 8900, expense: 6720 },
  ];

  const categoryData = [
    { name: 'Alimentação', value: 845, fill: '#f43f5e' },
    { name: 'Moradia', value: 650, fill: '#8b5cf6' },
    { name: 'Transporte', value: 420, fill: '#06b67f' },
    { name: 'Lazer', value: 310, fill: '#eab308' },
    { name: 'Saúde', value: 175, fill: '#3b82f6' },
  ];

  const investmentData = investments.map(inv => ({
    name: inv.name,
    value: inv.currentValue,
    rate: inv.returnRate
  }));

  // Recent transactions (last 5)
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  const handleAddTransaction = () => {
    if (!newTransaction.amount || !newTransaction.category || !newTransaction.description) {
      toast.error('Preencha todos os campos');
      return;
    }

    const transaction: Transaction = {
      id: Date.now().toString(),
      type: newTransaction.type,
      amount: parseFloat(newTransaction.amount),
      category: newTransaction.category,
      date: newTransaction.date,
      description: newTransaction.description,
      account: newTransaction.account,
      status: 'completed'
    };

    setTransactions([...transactions, transaction]);
    setShowAddModal(false);
    
    // Reset form
    setNewTransaction({
      type: 'expense',
      amount: '',
      category: '',
      description: '',
      account: 'Conta Principal',
      date: format(new Date(), 'yyyy-MM-dd')
    });

    toast.success(
      newTransaction.type === 'income' 
        ? 'Receita adicionada com sucesso!' 
        : 'Despesa registrada com sucesso!'
    );
  };

  const handleAddGoal = () => {
    if (!newGoal.title || !newGoal.targetAmount || !newGoal.deadline) {
      toast.error('Preencha todos os campos da meta');
      return;
    }

    const goal: Goal = {
      id: Date.now().toString(),
      title: newGoal.title,
      targetAmount: parseFloat(newGoal.targetAmount),
      currentAmount: 0,
      deadline: newGoal.deadline,
      category: newGoal.category
    };

    setGoals([...goals, goal]);
    setShowGoalModal(false);
    setNewGoal({ title: '', targetAmount: '', deadline: '', category: 'Poupança' });
    toast.success('Meta financeira criada com sucesso!');
  };

  const deleteTransaction = (id: string) => {
    if (confirm('Excluir esta transação?')) {
      setTransactions(transactions.filter(t => t.id !== id));
      toast.success('Transação excluída');
    }
  };

  const updateGoalProgress = (id: string, addedAmount: number) => {
    setGoals(goals.map(goal => {
      if (goal.id === id) {
        const newCurrent = Math.min(goal.currentAmount + addedAmount, goal.targetAmount);
        if (newCurrent === goal.targetAmount) {
          toast.success(`🎉 Meta "${goal.title}" concluída!`);
        }
        return { ...goal, currentAmount: newCurrent };
      }
      return goal;
    }));
  };

  // Simulate real-time balance update
  useEffect(() => {
    const interval = setInterval(() => {
      // Could update with mock live changes but disabled for stability
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pt-BR', { 
      style: 'currency', 
      currency: 'BRL' 
    }).format(amount);
  };

  const getProgressColor = (progress: number) => {
    if (progress > 85) return 'bg-emerald-500';
    if (progress > 60) return 'bg-amber-500';
    return 'bg-violet-500';
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-zinc-950 via-slate-950 to-black flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full"
        >
          <div className="text-center mb-10">
            <div className="inline-flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 mb-6 shadow-2xl shadow-violet-500/30">
              <span className="text-5xl">💎</span>
            </div>
            <h1 className="text-6xl font-bold tracking-tighter text-white mb-3">FINORA</h1>
            <p className="text-xl text-slate-400">Gestão Financeira Inteligente</p>
          </div>

          <div className="bg-zinc-900/70 backdrop-blur-xl border border-white/10 rounded-3xl p-10 shadow-2xl">
            <h2 className="text-3xl font-semibold text-white mb-8 text-center">Bem-vindo de volta</h2>
            
            <div className="space-y-6">
              <div>
                <label className="text-xs uppercase tracking-widest text-slate-400 mb-1.5 block">E-mail</label>
                <input 
                  type="email" 
                  defaultValue="ana.beatriz@email.com"
                  className="w-full bg-zinc-800 border border-white/10 focus:border-violet-500 rounded-2xl px-5 py-4 text-white placeholder:text-slate-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="text-xs uppercase tracking-widest text-slate-400 mb-1.5 block">Senha</label>
                <input 
                  type="password" 
                  defaultValue="123456"
                  className="w-full bg-zinc-800 border border-white/10 focus:border-violet-500 rounded-2xl px-5 py-4 text-white placeholder:text-slate-500 outline-none transition-all"
                />
              </div>

              <button 
                onClick={() => setIsLoggedIn(true)}
                className="w-full py-4 bg-white text-black font-semibold rounded-2xl hover:bg-white/90 active:scale-[0.985] transition-all text-lg shadow-xl shadow-violet-500/20 flex items-center justify-center gap-2"
              >
                ENTRAR NA CONTA
                <ArrowUpRight className="w-5 h-5" />
              </button>

              <div className="flex justify-center gap-6 text-sm text-slate-400 pt-4 border-t border-white/10">
                <button className="hover:text-white transition-colors">Esqueci minha senha</button>
                <button onClick={() => toast('Demo: Cadastro simulado')} className="hover:text-white transition-colors">Criar conta gratuita</button>
              </div>
            </div>
          </div>

          <p className="text-center text-xs text-slate-500 mt-8">Segurança bancária • Criptografia AES-256</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-zinc-950 text-white overflow-hidden">
      {/* SIDEBAR */}
      <div className="w-72 bg-zinc-900 border-r border-white/10 flex flex-col">
        <div className="px-8 pt-8 pb-6 flex items-center gap-3 border-b border-white/10">
          <div className="w-9 h-9 bg-gradient-to-br from-violet-400 to-fuchsia-500 rounded-2xl flex items-center justify-center text-xl shadow-inner">✦</div>
          <div>
            <div className="font-bold text-3xl tracking-tighter">FINORA</div>
            <div className="text-[10px] text-emerald-400 -mt-1 font-mono">FINANCE OS</div>
          </div>
        </div>

        <div className="px-3 pt-8 flex-1 overflow-y-auto">
          <nav className="space-y-1">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: Home },
              { id: 'transactions', label: 'Transações', icon: CreditCard },
              { id: 'budgets', label: 'Orçamentos', icon: PieIcon },
              { id: 'goals', label: 'Metas', icon: Target },
              { id: 'investments', label: 'Investimentos', icon: TrendingUp },
              { id: 'reports', label: 'Relatórios', icon: FileText },
              { id: 'accounts', label: 'Contas & Cartões', icon: Wallet },
              { id: 'admin', label: 'Admin', icon: Users },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setCurrentPage(item.id as any);
                    setIsAdminView(item.id === 'admin');
                  }}
                  className={cn(
                    "w-full flex items-center gap-3.5 px-6 py-3.5 rounded-2xl text-sm font-medium transition-all",
                    isActive 
                      ? "bg-white/10 text-white shadow-inner" 
                      : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
                  )}
                >
                  <Icon className="w-5 h-5" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="mt-10 px-6">
            <div className="text-xs font-mono tracking-[1px] text-slate-500 mb-4">QUICK ACTIONS</div>
            <button 
              onClick={() => {
                setModalType('expense');
                setNewTransaction({...newTransaction, type: 'expense'});
                setShowAddModal(true);
              }}
              className="w-full flex items-center justify-center gap-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 py-3 rounded-2xl text-sm font-medium transition-colors border border-rose-500/30"
            >
              <Minus className="w-4 h-4" /> NOVA DESPESA
            </button>
            <button 
              onClick={() => {
                setModalType('income');
                setNewTransaction({...newTransaction, type: 'income'});
                setShowAddModal(true);
              }}
              className="w-full mt-3 flex items-center justify-center gap-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 py-3 rounded-2xl text-sm font-medium transition-colors border border-emerald-500/30"
            >
              <Plus className="w-4 h-4" /> NOVA RECEITA
            </button>
          </div>
        </div>

        <div className="p-4 border-t border-white/10 mt-auto">
          <div 
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-3 px-4 py-3 hover:bg-white/5 rounded-2xl cursor-pointer"
          >
            <img src={user.avatar} alt={user.name} className="w-9 h-9 rounded-2xl object-cover ring-2 ring-white/20" />
            <div className="flex-1 min-w-0">
              <div className="font-medium text-sm truncate">{user.name}</div>
              <div className="text-xs text-emerald-400">Premium</div>
            </div>
            <Settings className="w-4 h-4 text-slate-400" />
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* TOP HEADER */}
        <header className="h-16 border-b border-white/10 bg-zinc-900/80 backdrop-blur-xl px-8 flex items-center justify-between z-20">
          <div className="flex items-center gap-4">
            <div className="flex items-center bg-zinc-800 rounded-3xl px-4 h-10">
              <Search className="w-4 h-4 text-slate-400 mr-2" />
              <input 
                type="text" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar transações, metas..."
                className="bg-transparent border-0 focus:outline-none text-sm w-72 placeholder:text-slate-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-6">
            {/* Notifications */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="w-9 h-9 flex items-center justify-center hover:bg-white/10 rounded-2xl transition-colors relative"
              >
                <Bell className="w-5 h-5" />
                {notifications.filter(n => !n.read).length > 0 && (
                  <div className="absolute top-1 right-1 w-4 h-4 bg-rose-500 rounded-full flex items-center justify-center text-[9px] font-bold">3</div>
                )}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-2 w-80 bg-zinc-900 border border-white/10 rounded-3xl shadow-2xl overflow-hidden z-50"
                  >
                    <div className="p-5 border-b border-white/10">
                      <div className="font-semibold">Notificações</div>
                    </div>
                    <div className="max-h-[340px] overflow-auto">
                      {notifications.map((notif, index) => (
                        <div key={index} className="px-5 py-4 border-b border-white/5 hover:bg-white/5 flex gap-4">
                          <div className="mt-0.5">
                            <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center">
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                            </div>
                          </div>
                          <div className="flex-1 text-sm">
                            <div>{notif.message}</div>
                            <div className="text-xs text-slate-500 mt-1">{notif.time}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="p-4 text-center text-xs text-violet-400 hover:bg-white/5 cursor-pointer">Ver todas as notificações</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="flex items-center gap-2.5 pr-3 border-r border-white/10">
              <div className="text-right">
                <div className="text-xs text-slate-400">Saldo atual</div>
                <div className="font-mono text-emerald-400 text-lg font-semibold tracking-tighter">{formatCurrency(balance)}</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div onClick={() => setIsAdminView(!isAdminView)} className="cursor-pointer px-4 py-1.5 text-xs font-mono border border-white/20 rounded-3xl hover:border-violet-400 transition-colors">
                {isAdminView ? 'MODO USUÁRIO' : 'MODO ADMIN'}
              </div>
              <button 
                onClick={() => {
                  setIsLoggedIn(false);
                  toast.success("Sessão encerrada com segurança");
                }}
                className="flex items-center gap-2 text-xs uppercase tracking-widest px-5 py-2 rounded-3xl border border-white/10 hover:border-white/40"
              >
                <LogOut className="w-3 h-3" />
                SAIR
              </button>
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="flex-1 overflow-auto p-8 bg-zinc-950">
          <AnimatePresence mode="wait">
            {currentPage === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="max-w-7xl mx-auto"
              >
                <div className="flex justify-between items-end mb-8">
                  <div>
                    <div className="text-emerald-400 text-sm font-medium tracking-[2px]">BOA NOITE, {user.name.split(' ')[0].toUpperCase()}</div>
                    <h1 className="text-5xl font-semibold tracking-tighter">Visão Geral</h1>
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm">
                    <div className="bg-zinc-900 border border-white/10 px-5 py-2 rounded-3xl flex items-center gap-2">
                      <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                      ATUALIZADO AGORA
                    </div>
                    <button 
                      onClick={() => window.location.reload()}
                      className="bg-white/5 hover:bg-white/10 px-6 py-2 rounded-3xl text-xs transition-colors"
                    >
                      ATUALIZAR DASHBOARD
                    </button>
                  </div>
                </div>

                {/* KEY METRICS */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                  <motion.div 
                    whileHover={{ scale: 1.02 }}
                    className="bg-zinc-900 border border-white/10 rounded-3xl p-7"
                  >
                    <div className="flex justify-between">
                      <div>
                        <div className="text-xs tracking-widest text-slate-400">SALDO DISPONÍVEL</div>
                        <div className="text-4xl font-semibold tabular-nums tracking-tighter mt-3">{formatCurrency(balance)}</div>
                      </div>
                      <div className="h-11 w-11 bg-emerald-500/10 rounded-2xl flex items-center justify-center">
                        <Wallet className="text-emerald-400" />
                      </div>
                    </div>
                    <div className="mt-6 text-xs flex items-center gap-1 text-emerald-400">
                      <ArrowUpRight className="w-3 h-3" /> +18,2% desde o mês passado
                    </div>
                  </motion.div>

                  <motion.div whileHover={{ scale: 1.02 }} className="bg-zinc-900 border border-white/10 rounded-3xl p-7">
                    <div className="flex justify-between">
                      <div>
                        <div className="text-xs tracking-widest text-slate-400">RECEITAS DO MÊS</div>
                        <div className="text-4xl font-semibold tabular-nums tracking-tighter mt-3 text-emerald-400">{formatCurrency(totalIncome)}</div>
                      </div>
                      <div className="h-11 w-11 bg-emerald-500/10 rounded-2xl flex items-center justify-center">
                        <ArrowUpRight className="text-emerald-400" />
                      </div>
                    </div>
                    <div className="text-xs text-slate-400 mt-8">4 entradas • Maior: Salário</div>
                  </motion.div>

                  <motion.div whileHover={{ scale: 1.02 }} className="bg-zinc-900 border border-white/10 rounded-3xl p-7">
                    <div className="flex justify-between">
                      <div>
                        <div className="text-xs tracking-widest text-slate-400">DESPESAS DO MÊS</div>
                        <div className="text-4xl font-semibold tabular-nums tracking-tighter mt-3 text-rose-400">{formatCurrency(totalExpense)}</div>
                      </div>
                      <div className="h-11 w-11 bg-rose-500/10 rounded-2xl flex items-center justify-center">
                        <ArrowDownRight className="text-rose-400" />
                      </div>
                    </div>
                    <div className="text-xs text-slate-400 mt-8">8 saídas • 3 recorrentes</div>
                  </motion.div>

                  <motion.div whileHover={{ scale: 1.02 }} className="bg-zinc-900 border border-white/10 rounded-3xl p-7 relative overflow-hidden">
                    <div className="flex justify-between">
                      <div>
                        <div className="text-xs tracking-widest text-slate-400">TAXA DE ECONOMIA</div>
                        <div className="text-4xl font-semibold tabular-nums tracking-tighter mt-3">{savingsRate}<span className="text-2xl">%</span></div>
                      </div>
                      <div className="h-11 w-11 bg-violet-500/10 rounded-2xl flex items-center justify-center">
                        <Target className="text-violet-400" />
                      </div>
                    </div>
                    
                    <div className="absolute -bottom-6 -right-6 text-[120px] font-black text-white/5">SR</div>
                    
                    <div className="mt-auto pt-8 text-xs text-emerald-400 flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-white/10 rounded">
                        <div className="h-1.5 w-[73%] bg-emerald-400 rounded"></div>
                      </div>
                      ACIMA DA META
                    </div>
                  </motion.div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  {/* MAIN CHART */}
                  <div className="lg:col-span-8 bg-zinc-900 border border-white/10 rounded-3xl p-8">
                    <div className="flex items-center justify-between mb-8">
                      <div>
                        <div className="font-semibold">Evolução Financeira</div>
                        <div className="text-xs text-slate-400">Últimos 3 meses</div>
                      </div>
                      <div className="flex gap-5 text-xs">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-px bg-emerald-400"></div>
                          <span>Receitas</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-px bg-rose-400"></div>
                          <span>Despesas</span>
                        </div>
                      </div>
                    </div>
                    
                    <ResponsiveContainer width="100%" height={260}>
                      <LineChart data={monthlyData}>
                        <CartesianGrid strokeDasharray="2 2" stroke="#27272a" />
                        <XAxis dataKey="month" stroke="#3f3f46" />
                        <YAxis stroke="#3f3f46" />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#18181b', border: 'none', borderRadius: '12px' }} 
                        />
                        <Line type="natural" dataKey="income" stroke="#10b981" strokeWidth={3} dot={{ fill: '#10b981', r: 5 }} />
                        <Line type="natural" dataKey="expense" stroke="#f43f5e" strokeWidth={3} dot={{ fill: '#f43f5e', r: 5 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  {/* SPENDING BY CATEGORY */}
                  <div className="lg:col-span-4 bg-zinc-900 border border-white/10 rounded-3xl p-8">
                    <div className="font-semibold mb-6">Gastos por Categoria</div>
                    <ResponsiveContainer width="100%" height={260}>
                      <RechartsPie>
                        <Pie
                          data={categoryData}
                          cx="50%"
                          cy="48%"
                          innerRadius={68}
                          outerRadius={105}
                          dataKey="value"
                        >
                          {categoryData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </RechartsPie>
                    </ResponsiveContainer>
                    
                    <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-xs mt-4">
                      {categoryData.map((cat, i) => (
                        <div key={i} className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <div className="w-2.5 h-2.5 rounded-full" style={{backgroundColor: cat.fill}}></div>
                            <span>{cat.name}</span>
                          </div>
                          <span className="font-mono">{formatCurrency(cat.value)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* RECENT TRANSACTIONS */}
                  <div className="lg:col-span-5 bg-zinc-900 border border-white/10 rounded-3xl p-8">
                    <div className="flex items-center justify-between mb-6">
                      <div className="font-semibold">Últimas Movimentações</div>
                      <button onClick={() => setCurrentPage('transactions')} className="text-xs text-violet-400 hover:text-violet-300 flex items-center gap-1">
                        VER TODAS <ArrowUpRight className="w-3 h-3" />
                      </button>
                    </div>
                    
                    <div className="space-y-4">
                      {recentTransactions.map((tx, index) => (
                        <div key={index} className="flex justify-between items-center group">
                          <div className="flex items-center gap-4">
                            <div className={`w-9 h-9 rounded-2xl flex items-center justify-center ${tx.type === 'income' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                              {tx.type === 'income' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                            </div>
                            <div>
                              <div className="font-medium text-sm">{tx.description}</div>
                              <div className="text-xs text-slate-500">{tx.category} • {tx.account}</div>
                            </div>
                          </div>
                          
                          <div className={`font-mono text-right tabular-nums ${tx.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {tx.type === 'income' ? '+' : ''}{formatCurrency(tx.amount)}
                            <div className="text-[10px] text-slate-500">{format(new Date(tx.date), 'dd MMM')}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* GOALS SNAPSHOT */}
                  <div className="lg:col-span-7 bg-zinc-900 border border-white/10 rounded-3xl p-8">
                    <div className="flex justify-between mb-7 items-center">
                      <div className="font-semibold">Progresso das Metas</div>
                      <button onClick={() => setCurrentPage('goals')} className="text-xs px-5 py-2 bg-white/5 rounded-3xl">GERENCIAR METAS</button>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {goals.map((goal, i) => {
                        const progress = Math.floor((goal.currentAmount / goal.targetAmount) * 100);
                        return (
                          <div key={i} className="bg-zinc-950 border border-white/10 rounded-3xl p-5">
                            <div className="text-xs uppercase tracking-widest text-slate-400 mb-3">{goal.category}</div>
                            <div className="font-medium leading-tight mb-4 line-clamp-2">{goal.title}</div>
                            
                            <div className="h-2 bg-white/10 rounded-3xl mb-3 overflow-hidden">
                              <motion.div 
                                initial={{width: 0}}
                                animate={{ width: `${progress}%` }}
                                className={`h-2 ${getProgressColor(progress)} rounded-3xl`}
                              />
                            </div>
                            
                            <div className="flex justify-between text-xs">
                              <div className="font-mono">{formatCurrency(goal.currentAmount)}</div>
                              <div className="text-slate-400">{progress}%</div>
                              <div className="font-mono text-right">{formatCurrency(goal.targetAmount)}</div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {currentPage === 'transactions' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-7xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h1 className="text-4xl font-semibold tracking-tight">Transações</h1>
                    <p className="text-slate-400">Histórico completo de entradas e saídas</p>
                  </div>
                  
                  <div className="flex gap-3">
                    <select 
                      value={selectedMonth} 
                      onChange={(e) => setSelectedMonth(e.target.value)}
                      className="bg-zinc-900 border border-white/10 text-white rounded-3xl px-5 py-2 text-sm focus:outline-none"
                    >
                      <option value="2025-01">Janeiro 2025</option>
                      <option value="2024-12">Dezembro 2024</option>
                      <option value="2024-11">Novembro 2024</option>
                    </select>
                    
                    <button 
                      onClick={() => setShowAddModal(true)}
                      className="flex items-center gap-2 bg-white text-black px-7 h-11 rounded-3xl font-medium text-sm active:scale-95 transition-all"
                    >
                      <Plus className="w-4 h-4" /> NOVA TRANSAÇÃO
                    </button>
                  </div>
                </div>

                <div className="bg-zinc-900 border border-white/10 rounded-3xl">
                  <div className="flex border-b border-white/10 px-8 py-5 text-xs font-medium text-slate-400">
                    <div className="flex-1">DESCRIÇÃO</div>
                    <div className="w-36">CATEGORIA</div>
                    <div className="w-36">CONTA</div>
                    <div className="w-28">DATA</div>
                    <div className="w-36 text-right">VALOR</div>
                    <div className="w-12"></div>
                  </div>
                  
                  {filteredTransactions.length > 0 ? (
                    filteredTransactions.map(tx => (
                      <div key={tx.id} className="group flex items-center px-8 py-5 border-b border-white/5 hover:bg-white/5 transition-all">
                        <div className="flex-1 flex items-center gap-4">
                          <div className={`rounded-2xl w-8 h-8 flex items-center justify-center ${tx.type === 'income' ? 'bg-emerald-500/10' : 'bg-rose-500/10'}`}>
                            {tx.type === 'income' ? 
                              <ArrowUpRight className="text-emerald-400 w-4 h-4" /> : 
                              <ArrowDownRight className="text-rose-400 w-4 h-4" />
                            }
                          </div>
                          <div>
                            <div>{tx.description}</div>
                            <div className="text-xs text-slate-500">{tx.status}</div>
                          </div>
                        </div>
                        <div className="w-36 text-sm">{tx.category}</div>
                        <div className="w-36 text-xs text-slate-400 font-mono">{tx.account}</div>
                        <div className="w-28 text-xs text-slate-400 font-medium">{format(new Date(tx.date), 'dd/MM/yyyy')}</div>
                        <div className={`w-36 text-right font-semibold tabular-nums font-mono ${tx.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {tx.type === 'income' ? '+' : ''}{formatCurrency(tx.amount)}
                        </div>
                        <div className="w-12 flex justify-end opacity-0 group-hover:opacity-100 transition-all">
                          <button onClick={() => deleteTransaction(tx.id)} className="text-slate-400 hover:text-rose-400">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-20 text-center text-slate-400">Nenhuma transação encontrada</div>
                  )}
                </div>
                
                <div className="flex justify-between text-xs text-slate-400 mt-6 px-2">
                  <div>Mostrando {filteredTransactions.length} de {transactions.length} transações</div>
                  <button onClick={() => toast('Exportando para Excel...')} className="underline">Exportar como Excel</button>
                </div>
              </motion.div>
            )}

            {currentPage === 'budgets' && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto">
                <h1 className="text-4xl font-semibold tracking-tighter mb-2">Orçamentos Mensais</h1>
                <p className="text-slate-400 mb-8">Controle inteligente dos seus gastos por categoria</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {budgets.map((budget, index) => {
                    const percentUsed = Math.round((budget.spent / budget.planned) * 100);
                    const statusColor = percentUsed > 100 ? 'rose' : percentUsed > 75 ? 'amber' : 'emerald';
                    
                    return (
                      <div key={index} className="bg-zinc-900 border border-white/10 rounded-3xl p-8">
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="font-semibold text-xl">{budget.category}</div>
                            <div className="text-xs text-slate-400">Orçamento mensal</div>
                          </div>
                          <div className={`text-xs font-mono uppercase tracking-widest px-4 py-1 rounded-3xl border ${percentUsed > 100 ? 'border-rose-400 text-rose-400' : 'border-emerald-400 text-emerald-400'}`}>
                            {percentUsed}%
                          </div>
                        </div>
                        
                        <div className="my-9">
                          <div className="flex justify-between text-sm mb-2 font-medium">
                            <div>{formatCurrency(budget.spent)}</div>
                            <div className="text-slate-400">{formatCurrency(budget.planned)}</div>
                          </div>
                          <div className="h-2.5 bg-zinc-800 rounded-full overflow-hidden">
                            <div 
                              className={`h-2.5 rounded-full transition-all ${statusColor === 'rose' ? 'bg-rose-500' : statusColor === 'amber' ? 'bg-amber-400' : 'bg-emerald-400'}`}
                              style={{ width: `${Math.min(percentUsed, 100)}%` }}
                            ></div>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <div className={`px-3 py-1 rounded-3xl ${statusColor === 'rose' ? 'bg-rose-400/10 text-rose-400' : 'bg-emerald-400/10 text-emerald-400'}`}>
                              {percentUsed > 100 ? 'ACIMA DO LIMITE' : 'DENTRO DO ORÇAMENTO'}
                            </div>
                          </div>
                          <button 
                            onClick={() => toast('Ajuste de orçamento em breve')}
                            className="text-violet-400 hover:underline"
                          >
                            Ajustar →
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-8 bg-zinc-900 border border-white/10 rounded-3xl p-8">
                  <div className="text-lg font-semibold mb-6">Dicas Inteligentes de Orçamento</div>
                  <div className="text-slate-300 leading-relaxed">
                    Você está gastando muito com Lazer este mês. Considere reduzir em 22% para ficar dentro da meta. 
                    Suas assinaturas representam apenas 4% dos gastos totais. Bom trabalho!
                  </div>
                </div>
              </motion.div>
            )}

            {currentPage === 'goals' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-5xl mx-auto">
                <div className="flex justify-between items-center mb-10">
                  <div>
                    <h1 className="font-semibold text-5xl tracking-tighter">Metas Financeiras</h1>
                    <p className="text-slate-400">Acompanhe seus objetivos e conquiste-os</p>
                  </div>
                  <button 
                    onClick={() => setShowGoalModal(true)}
                    className="bg-white text-zinc-950 px-8 py-3 rounded-3xl font-medium flex items-center gap-2 hover:shadow-xl"
                  >
                    <Target className="w-4 h-4" /> NOVA META
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {goals.map((goal) => {
                    const progress = Math.min(Math.floor((goal.currentAmount / goal.targetAmount) * 100), 100);
                    return (
                      <motion.div 
                        key={goal.id}
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-zinc-900 border border-white/10 p-8 rounded-3xl"
                      >
                        <div className="flex items-start justify-between mb-6">
                          <div className="text-xl font-medium pr-6">{goal.title}</div>
                          <div className="text-xs bg-white/10 text-white px-4 py-2 rounded-3xl whitespace-nowrap">{goal.category}</div>
                        </div>
                        
                        <div className="mb-8">
                          <div className="flex justify-between items-baseline mb-3">
                            <div className="text-4xl font-semibold tabular-nums tracking-tighter">{formatCurrency(goal.currentAmount)}</div>
                            <div className="text-slate-400 text-sm">de {formatCurrency(goal.targetAmount)}</div>
                          </div>
                          <div className="h-px w-full bg-white/10 relative">
                            <div className="absolute h-px bg-gradient-to-r from-violet-400 to-fuchsia-400" style={{width: `${progress}%`}}></div>
                          </div>
                        </div>
                        
                        <div className="flex justify-between items-center">
                          <div>
                            <div className="text-xs text-slate-400">Prazo</div>
                            <div className="font-medium text-sm">{format(new Date(goal.deadline), 'dd MMM yyyy')}</div>
                          </div>
                          
                          <div className="text-right">
                            <div className="text-xs text-slate-400">Progresso</div>
                            <div className="text-xl font-semibold text-violet-400">{progress}%</div>
                          </div>
                          
                          <button 
                            onClick={() => {
                              const add = Math.floor(Math.random() * 1200) + 400;
                              updateGoalProgress(goal.id, add);
                            }}
                            className="bg-white/5 hover:bg-white/10 transition-colors px-6 py-2 text-xs rounded-3xl border border-white/30"
                          >
                            + CONTRIBUIR
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {currentPage === 'investments' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-6xl mx-auto">
                <h1 className="text-5xl font-semibold tracking-tighter mb-1">Seus Investimentos</h1>
                <p className="text-slate-400 mb-10">Rendimento total: <span className="text-emerald-400 font-medium">+R$ 2.475,00 (21,4%)</span></p>
                
                <div className="grid grid-cols-12 gap-6">
                  <div className="col-span-12 lg:col-span-7 bg-zinc-900 border border-white/10 rounded-3xl p-8">
                    <div className="flex justify-between mb-8">
                      <div className="font-medium text-xl">Carteira Atual</div>
                      <div className="text-xs px-6 py-2 border border-white/20 rounded-3xl">RENTABILIDADE ANUALIZADA</div>
                    </div>
                    
                    <div className="space-y-6">
                      {investments.map((inv, index) => (
                        <div key={index} className="flex items-center justify-between border-b border-white/10 pb-6 last:border-none last:pb-0">
                          <div className="flex items-center gap-5">
                            <div className="w-12 h-12 bg-gradient-to-br from-amber-300 to-orange-400 rounded-2xl flex items-center justify-center text-2xl font-bold text-black">📈</div>
                            <div>
                              <div className="font-semibold">{inv.name}</div>
                              <div className="text-xs text-slate-400">{inv.type}</div>
                            </div>
                          </div>
                          
                          <div className="text-right">
                            <div className="font-mono text-xl tabular-nums">{formatCurrency(inv.currentValue)}</div>
                            <div className={`text-xs ${inv.returnRate > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                              +{inv.returnRate.toFixed(1)}%
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="col-span-12 lg:col-span-5 bg-zinc-900 border border-white/10 rounded-3xl p-8 flex flex-col">
                    <div className="font-semibold mb-8">Distribuição da Carteira</div>
                    
                      <ResponsiveContainer width="100%" height={220}>
                        <RechartsPie>
                          <Pie data={investmentData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={95}>
                            {investmentData.map((_, index) => (
                              <Cell key={`cell-${index}`} fill={['#22c55e', '#a855f7', '#eab308'][index % 3]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </RechartsPie>
                      </ResponsiveContainer>

                    <div className="mt-auto pt-4 text-xs space-y-4">
                      {investmentData.map((item, index) => (
                        <div key={index} className="flex justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`w-3 h-3 rounded-full bg-[${['#22c55e','#a855f7','#eab308'][index]}]`}></div>
                            <span>{item.name}</span>
                          </div>
                          <span className="font-medium tabular-nums">{formatCurrency(item.value)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {currentPage === 'reports' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-10">
                  <h1 className="text-4xl font-semibold tracking-tight">Relatórios e Análises</h1>
                  <div className="flex gap-3">
                    <button onClick={() => toast('Gerando PDF...')} className="border border-white/30 px-6 py-3 rounded-3xl text-sm flex items-center gap-2 hover:bg-white/5">
                      <FileText className="w-4 h-4" /> EXPORTAR PDF
                    </button>
                    <button onClick={() => toast('Exportando planilha...')} className="bg-white text-black px-8 py-3 rounded-3xl text-sm font-medium">EXPORTAR EXCEL</button>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-zinc-900 border border-white/10 rounded-3xl p-8">
                    <div className="uppercase text-xs mb-4 tracking-widest text-slate-400">Fluxo de Caixa Mensal</div>
                    <ResponsiveContainer width="100%" height={340}>
                      <BarChart data={monthlyData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="income" fill="#10b981" radius={4} />
                        <Bar dataKey="expense" fill="#f43f5e" radius={4} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  
                  <div className="bg-zinc-900 border border-white/10 rounded-3xl p-8">
                    <div className="uppercase text-xs mb-6 tracking-widest text-slate-400">Resumo Financeiro Inteligente</div>
                    
                    <div className="space-y-8">
                      <div className="flex gap-6">
                        <div className="flex-1 bg-black/40 rounded-3xl p-6">
                          <div className="flex items-center gap-3 text-emerald-400 mb-4">
                            <div className="text-2xl">↑</div>
                            <div>
                              <div className="text-xs">RECEITAS</div>
                              <div className="text-3xl font-semibold tabular-nums tracking-tight mt-1">{formatCurrency(totalIncome)}</div>
                            </div>
                          </div>
                          <div className="text-xs text-emerald-400/70">+12% em relação ao mês anterior</div>
                        </div>
                        <div className="flex-1 bg-black/40 rounded-3xl p-6">
                          <div className="flex items-center gap-3 text-rose-400 mb-4">
                            <div className="text-2xl">↓</div>
                            <div>
                              <div className="text-xs">DESPESAS</div>
                              <div className="text-3xl font-semibold tabular-nums tracking-tight mt-1">{formatCurrency(totalExpense)}</div>
                            </div>
                          </div>
                          <div className="text-xs text-rose-400/70">-4% em relação ao mês anterior</div>
                        </div>
                      </div>
                      
                      <div className="pt-4 border-t border-white/10 text-sm">
                        <div className="font-medium mb-5">Análise de IA</div>
                        <ul className="space-y-4 text-sm text-slate-300">
                          <li className="flex gap-3">• Seus gastos com Lazer aumentaram 41% desde dezembro. Considere definir limites mais rígidos.</li>
                          <li className="flex gap-3">• Você recebeu R$ 1.670 de dividendos e rendimentos este mês. Parabéns!</li>
                          <li className="flex gap-3">• Sua taxa de economia está 8 pontos acima da média dos usuários do Finora.</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {(currentPage === 'accounts' || currentPage === 'admin') && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-5xl mx-auto">
                {currentPage === 'accounts' ? (
                  <>
                    <h1 className="text-4xl font-semibold tracking-tighter mb-8">Contas e Cartões</h1>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {/* Bank Account Card */}
                      <div className="bg-gradient-to-br from-zinc-800 to-zinc-900 border border-white/20 rounded-3xl p-8 flex flex-col">
                        <div className="flex justify-between">
                          <div>
                            <div className="font-mono text-sm opacity-60">•••• 4281</div>
                            <div className="text-3xl mt-8 font-light tracking-[3px]">CONTA CORRENTE</div>
                          </div>
                          <div className="text-xs bg-white/10 self-start px-4 py-2 rounded-3xl">NUBANK</div>
                        </div>
                        
                        <div className="mt-auto">
                          <div className="text-xs tracking-widest opacity-60">SALDO DISPONÍVEL</div>
                          <div className="text-5xl font-light tabular-nums mt-1">{formatCurrency(18420)}</div>
                          <div className="text-xs text-emerald-400 mt-6 flex items-center gap-2">+R$ 1.240 este mês</div>
                        </div>
                      </div>
                      
                      {/* Credit Card */}
                      <div className="bg-gradient-to-br from-rose-900/80 to-violet-900/70 border border-rose-300/30 rounded-3xl p-8 flex flex-col text-white relative overflow-hidden">
                        <div className="absolute top-8 right-8 text-xs font-mono opacity-75">VISA</div>
                        
                        <div className="mt-16">
                          <div className="text-4xl font-light tracking-widest">4982  ••••  ••••  2291</div>
                        </div>
                        
                        <div className="mt-auto flex justify-between items-end">
                          <div>
                            <div className="text-xs opacity-70">LIMITE DISPONÍVEL</div>
                            <div className="text-4xl tabular-nums font-light">R$ 4.820</div>
                          </div>
                          <div className="-mb-2">
                            <div className="text-xs bg-white/20 px-6 py-2 rounded-3xl text-center">Fatura fecha em 4 dias</div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="rounded-3xl bg-zinc-900 border border-white/10 p-8 flex flex-col justify-center items-center text-center">
                        <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center mb-6">
                          <Plus className="w-7 h-7" />
                        </div>
                        <div className="font-medium">Adicionar nova conta ou cartão</div>
                        <div className="text-xs text-slate-400 mt-3 max-w-[170px]">Conecte bancos, corretoras e mais com nossa integração segura</div>
                        <button onClick={() => toast('Integração com Open Banking em breve')} className="mt-8 border border-dashed border-white/40 text-xs py-3 px-10 rounded-3xl">CONECTAR INSTITUIÇÃO</button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div>
                    <h1 className="text-4xl font-semibold tracking-tighter mb-2">Painel Administrativo</h1>
                    <p className="text-slate-400 mb-10">Visão geral do sistema e estatísticas globais</p>
                    
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                      {[
                        { label: 'Usuários Ativos', value: '2.459', change: '+84 hoje' },
                        { label: 'Total de Transações', value: '184k', change: 'Este mês' },
                        { label: 'Receita Plataforma', value: 'R$ 87k', change: '↑14%' },
                        { label: 'Metas Concluídas', value: '1.394', change: '68% da base' },
                      ].map((stat, index) => (
                        <div key={index} className="bg-zinc-900 border border-white/10 rounded-3xl p-8">
                          <div className="text-xs text-slate-400 tracking-widest">{stat.label}</div>
                          <div className="text-6xl font-semibold tracking-tighter mt-3 mb-1">{stat.value}</div>
                          <div className="text-xs text-emerald-400">{stat.change}</div>
                        </div>
                      ))}
                    </div>
                    
                    <div className="mt-8 text-xs bg-zinc-900 border border-white/10 rounded-3xl p-8">
                      <div className="font-mono mb-6 text-violet-400">ÚLTIMAS ATIVIDADES DO SISTEMA</div>
                      <div className="space-y-5 text-sm">
                        {[
                          "Usuário #3921 (Maria Clara) concluiu a meta de comprar um carro",
                          "Novo usuário cadastrado: Pedro Mendes • São Paulo",
                          "Sistema detectou 14 tentativas de login suspeitas hoje",
                          "Exportação de relatório mensal concluída (PDF)",
                        ].map((log, i) => (
                          <div key={i} className="flex items-start gap-6">
                            <div className="font-mono text-[10px] bg-white/10 px-3 py-1 rounded">HOJE</div>
                            <div>{log}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ADD TRANSACTION MODAL */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50" onClick={() => setShowAddModal(false)}>
            <motion.div 
              initial={{ opacity: 0, scale: 0.88, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              transition={{ type: "spring", bounce: 0.02 }}
              onClick={e => e.stopPropagation()}
              className="bg-zinc-900 w-full max-w-lg rounded-3xl overflow-hidden"
            >
              <div className="px-8 pt-8 pb-6 border-b border-white/10">
                <div className="text-2xl font-semibold">
                  {modalType === 'income' ? 'Registrar Receita' : 'Registrar Despesa'}
                </div>
                <div className="text-sm text-slate-400 mt-1">Preencha os detalhes da movimentação</div>
              </div>
              
              <div className="p-8 space-y-8">
                <div>
                  <div className="text-xs text-slate-400 mb-3">TIPO DE MOVIMENTAÇÃO</div>
                  <div className="flex gap-3">
                    <button 
                      onClick={() => setNewTransaction({ ...newTransaction, type: 'income' })}
                      className={`flex-1 py-4 text-sm rounded-3xl border transition-all ${newTransaction.type === 'income' ? 'border-emerald-400 bg-emerald-400/10' : 'border-white/10'}`}
                    >
                      RECEITA
                    </button>
                    <button 
                      onClick={() => setNewTransaction({ ...newTransaction, type: 'expense' })}
                      className={`flex-1 py-4 text-sm rounded-3xl border transition-all ${newTransaction.type === 'expense' ? 'border-rose-400 bg-rose-400/10' : 'border-white/10'}`}
                    >
                      DESPESA
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-2">VALOR (R$)</label>
                  <input 
                    type="number" 
                    value={newTransaction.amount}
                    onChange={(e) => setNewTransaction({ ...newTransaction, amount: e.target.value })}
                    className="w-full bg-black border border-white/10 rounded-2xl py-5 px-6 text-4xl font-light placeholder:text-zinc-700 focus:outline focus:outline-1 focus:-outline-offset-1 focus:outline-white"
                    placeholder="0,00"
                  />
                </div>

                <div className="grid grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs text-slate-400 mb-2">CATEGORIA</label>
                    <select 
                      value={newTransaction.category}
                      onChange={(e) => setNewTransaction({ ...newTransaction, category: e.target.value })}
                      className="w-full bg-zinc-950 border border-white/10 rounded-2xl py-4 px-5 text-white"
                    >
                      <option value="">Selecione...</option>
                      {(newTransaction.type === 'income' ? CATEGORIES_INCOME : CATEGORIES_EXPENSE).map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-2">DATA</label>
                    <input 
                      type="date" 
                      value={newTransaction.date}
                      onChange={(e) => setNewTransaction({ ...newTransaction, date: e.target.value })}
                      className="w-full bg-zinc-950 border border-white/10 rounded-2xl py-4 px-5 text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-2">DESCRIÇÃO</label>
                  <input 
                    type="text"
                    value={newTransaction.description}
                    onChange={(e) => setNewTransaction({ ...newTransaction, description: e.target.value })}
                    placeholder="Ex: Compra de material de escritório"
                    className="w-full bg-zinc-950 border border-white/10 rounded-2xl py-4 px-6"
                  />
                </div>
              </div>

              <div className="flex border-t border-white/10">
                <button 
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-6 text-sm font-medium text-slate-400 hover:bg-white/5 transition-colors"
                >
                  CANCELAR
                </button>
                <button 
                  onClick={handleAddTransaction}
                  className="flex-1 py-6 bg-white text-zinc-950 font-semibold text-sm active:bg-zinc-100 transition-colors"
                >
                  CONFIRMAR {newTransaction.type === 'income' ? 'RECEITA' : 'DESPESA'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* GOAL MODAL */}
      <AnimatePresence>
        {showGoalModal && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[60]" onClick={() => setShowGoalModal(false)}>
            <motion.div 
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.88 }}
              onClick={e => e.stopPropagation()}
              className="bg-zinc-900 w-full max-w-md rounded-3xl"
            >
              <div className="p-8">
                <div className="text-3xl font-semibold mb-1">Criar Nova Meta</div>
                <div className="text-slate-400 text-sm">Defina um objetivo financeiro importante</div>
                
                <div className="mt-8 space-y-6">
                  <div>
                    <label className="text-xs text-slate-400">NOME DA META</label>
                    <input 
                      value={newGoal.title}
                      onChange={(e) => setNewGoal({...newGoal, title: e.target.value})}
                      className="mt-2 block w-full bg-black border border-white/10 rounded-2xl py-4 px-6 text-lg" 
                      placeholder="Ex: Comprar um carro"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-5">
                    <div>
                      <label className="text-xs text-slate-400">VALOR ALVO</label>
                      <div className="mt-2 relative">
                        <div className="absolute left-6 top-4 text-slate-400">R$</div>
                        <input 
                          type="number"
                          value={newGoal.targetAmount}
                          onChange={(e) => setNewGoal({...newGoal, targetAmount: e.target.value})}
                          className="w-full bg-black border border-white/10 rounded-2xl py-4 pl-12 pr-6" 
                          placeholder="15000"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs text-slate-400">DATA LIMITE</label>
                      <input 
                        type="date"
                        value={newGoal.deadline}
                        onChange={(e) => setNewGoal({...newGoal, deadline: e.target.value})}
                        className="mt-2 block w-full bg-black border border-white/10 rounded-2xl py-4 px-6" 
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-xs text-slate-400 block mb-2">CATEGORIA DA META</label>
                    <select 
                      value={newGoal.category} 
                      onChange={(e) => setNewGoal({...newGoal, category: e.target.value})}
                      className="bg-black border border-white/10 w-full py-4 px-6 rounded-2xl text-white"
                    >
                      <option value="Poupança">Poupança / Reserva</option>
                      <option value="Viagem">Viagem</option>
                      <option value="Tecnologia">Tecnologia</option>
                      <option value="Imóvel">Imóvel</option>
                      <option value="Veículo">Veículo</option>
                    </select>
                  </div>
                </div>
              </div>
              
              <div className="border-t border-white/10 flex">
                <button onClick={() => setShowGoalModal(false)} className="flex-1 py-7 text-slate-400 text-sm">CANCELAR</button>
                <button onClick={handleAddGoal} className="flex-1 py-7 bg-white text-zinc-900 font-semibold">CRIAR META</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <Toaster position="top-right" toastOptions={{ duration: 2400 }} />
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
