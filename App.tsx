
import React, { useState, useEffect, useMemo } from 'react';
import { HashRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  CreditCard, 
  Wallet, 
  TrendingUp, 
  Plus, 
  Trash2, 
  Bot,
  PieChart as PieChartIcon,
  ChevronRight,
  Menu,
  X
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { FinancialState, Transaction, Debt, Budget, TransactionType } from './types';
import { getFinancialAdvice } from './services/geminiService';

// --- Data Layer (Mock/Local Storage) ---
const INITIAL_STATE: FinancialState = {
  transactions: [
    { id: '1', description: 'Salario Mensual', amount: 3000, category: 'Salario', type: 'income', date: '2024-05-01' },
    { id: '2', description: 'Alquiler', amount: 1000, category: 'Vivienda', type: 'expense', date: '2024-05-02' },
    { id: '3', description: 'Supermercado', amount: 450, category: 'Comida', type: 'expense', date: '2024-05-05' },
  ],
  debts: [
    { id: 'd1', name: 'Tarjeta de Crédito Visa', totalAmount: 5000, balance: 3200, interestRate: 18, monthlyPayment: 200, dueDate: '15' },
    { id: 'd2', name: 'Préstamo Auto', totalAmount: 15000, balance: 12000, interestRate: 6.5, monthlyPayment: 350, dueDate: '05' },
  ],
  budgets: [
    { id: 'b1', category: 'Comida', limit: 500 },
    { id: 'b2', category: 'Entretenimiento', limit: 200 },
  ]
};

// --- Components ---

const SidebarItem = ({ to, icon: Icon, label, active }: { to: string, icon: any, label: string, active: boolean }) => (
  <Link 
    to={to} 
    className={`flex items-center space-x-3 p-3 rounded-xl transition-all ${
      active ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-100'
    }`}
  >
    <Icon size={20} />
    <span className="font-medium">{label}</span>
  </Link>
);

// Fixing missing children and key property errors by using React.FC and optional children
interface CardProps {
  children?: React.ReactNode;
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
}

const Card: React.FC<CardProps> = ({ children, title, subtitle, action }) => (
  <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
    {(title || action) && (
      <div className="flex justify-between items-start mb-6">
        <div>
          {title && <h3 className="text-lg font-bold text-slate-800">{title}</h3>}
          {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
        </div>
        {action}
      </div>
    )}
    {children}
  </div>
);

const StatCard = ({ title, value, type, trend }: { title: string, value: string, type: 'income' | 'expense' | 'debt' | 'net', trend?: string }) => {
  const colors = {
    income: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    expense: 'bg-rose-50 text-rose-600 border-rose-100',
    debt: 'bg-amber-50 text-amber-600 border-amber-100',
    net: 'bg-indigo-50 text-indigo-600 border-indigo-100'
  };

  return (
    <div className={`p-5 rounded-2xl border ${colors[type]}`}>
      <p className="text-xs font-semibold uppercase tracking-wider mb-1 opacity-80">{title}</p>
      <div className="flex items-end justify-between">
        <h2 className="text-2xl font-bold">{value}</h2>
        {trend && <span className="text-xs font-medium">{trend}</span>}
      </div>
    </div>
  );
};

// --- Pages ---

const Dashboard = ({ state }: { state: FinancialState }) => {
  const totalIncome = state.transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const totalExpense = state.transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
  const totalDebt = state.debts.reduce((acc, d) => acc + d.balance, 0);
  const netSavings = totalIncome - totalExpense;

  const chartData = [
    { name: 'Ingresos', val: totalIncome },
    { name: 'Gastos', val: totalExpense },
    { name: 'Ahorro', val: Math.max(0, netSavings) },
  ];

  const pieData = state.transactions
    .filter(t => t.type === 'expense')
    .reduce((acc: any[], t) => {
      const idx = acc.findIndex(a => a.name === t.category);
      if (idx > -1) acc[idx].value += t.amount;
      else acc.push({ name: t.category, value: t.amount });
      return acc;
    }, []);

  const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-800">Hola, de nuevo 👋</h1>
        <p className="text-slate-500">Aquí tienes un resumen de tus finanzas este mes.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Ingresos" value={`$${totalIncome.toLocaleString()}`} type="income" />
        <StatCard title="Gastos" value={`$${totalExpense.toLocaleString()}`} type="expense" />
        <StatCard title="Deudas Totales" value={`$${totalDebt.toLocaleString()}`} type="debt" />
        <StatCard title="Saldo Neto" value={`$${netSavings.toLocaleString()}`} type="net" trend={netSavings > 0 ? "En positivo" : "En déficit"} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Ingresos vs Gastos" subtitle="Comparativa mensual">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Bar dataKey="val" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Distribución de Gastos" subtitle="Por categoría">
          <div className="h-64 flex items-center justify-center">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-slate-400 italic">No hay gastos registrados aún</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

const TransactionsPage = ({ state, dispatch }: { state: FinancialState, dispatch: any }) => {
  const [desc, setDesc] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Comida');
  const [type, setType] = useState<TransactionType>('expense');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!desc || !amount) return;
    const newTx: Transaction = {
      id: Date.now().toString(),
      description: desc,
      amount: parseFloat(amount),
      category,
      type,
      date: new Date().toISOString().split('T')[0]
    };
    dispatch({ type: 'ADD_TX', payload: newTx });
    setDesc('');
    setAmount('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <Card title="Transacciones Recientes">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-slate-400 text-xs font-semibold uppercase tracking-wider border-b border-slate-100">
                  <th className="py-3 px-2">Descripción</th>
                  <th className="py-3 px-2">Categoría</th>
                  <th className="py-3 px-2">Tipo</th>
                  <th className="py-3 px-2 text-right">Monto</th>
                  <th className="py-3 px-2"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {state.transactions.map(t => (
                  <tr key={t.id} className="text-sm text-slate-700">
                    <td className="py-4 px-2 font-medium">{t.description}</td>
                    <td className="py-4 px-2">{t.category}</td>
                    <td className="py-4 px-2">
                      <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                        t.type === 'income' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                      }`}>
                        {t.type === 'income' ? 'Ingreso' : 'Gasto'}
                      </span>
                    </td>
                    <td className={`py-4 px-2 text-right font-bold ${
                      t.type === 'income' ? 'text-emerald-600' : 'text-slate-900'
                    }`}>
                      {t.type === 'expense' ? '-' : ''}${t.amount.toLocaleString()}
                    </td>
                    <td className="py-4 px-2 text-right">
                      <button 
                        onClick={() => dispatch({ type: 'DELETE_TX', payload: t.id })}
                        className="text-slate-300 hover:text-rose-500 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <div className="space-y-6">
        <Card title="Añadir Movimiento">
          <form onSubmit={handleAdd} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Descripción</label>
              <input 
                type="text" value={desc} onChange={e => setDesc(e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                placeholder="Ej. Supermercado"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Monto ($)</label>
                <input 
                  type="number" value={amount} onChange={e => setAmount(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Tipo</label>
                <select 
                  value={type} onChange={e => setType(e.target.value as TransactionType)}
                  className="w-full p-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  <option value="expense">Gasto</option>
                  <option value="income">Ingreso</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Categoría</label>
              <select 
                value={category} onChange={e => setCategory(e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                <option value="Comida">Comida</option>
                <option value="Vivienda">Vivienda</option>
                <option value="Transporte">Transporte</option>
                <option value="Salario">Salario</option>
                <option value="Entretenimiento">Entretenimiento</option>
                <option value="Salud">Salud</option>
                <option value="Otros">Otros</option>
              </select>
            </div>
            <button 
              type="submit"
              className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold flex items-center justify-center space-x-2 hover:bg-indigo-700 transition-colors shadow-md"
            >
              <Plus size={20} />
              <span>Guardar</span>
            </button>
          </form>
        </Card>
      </div>
    </div>
  );
};

const DebtsPage = ({ state, dispatch }: { state: FinancialState, dispatch: any }) => {
  const [name, setName] = useState('');
  const [balance, setBalance] = useState('');
  const [total, setTotal] = useState('');
  const [rate, setRate] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !balance || !total) return;
    const newDebt: Debt = {
      id: Date.now().toString(),
      name,
      balance: parseFloat(balance),
      totalAmount: parseFloat(total),
      interestRate: parseFloat(rate) || 0,
      monthlyPayment: 0,
      dueDate: '01'
    };
    dispatch({ type: 'ADD_DEBT', payload: newDebt });
    setName('');
    setBalance('');
    setTotal('');
    setRate('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <header className="flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800">Control de Deudas</h2>
        </header>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.debts.map(d => {
            const progress = (1 - (d.balance / d.totalAmount)) * 100;
            return (
              <Card key={d.id} title={d.name} action={
                <button onClick={() => dispatch({ type: 'DELETE_DEBT', payload: d.id })} className="text-slate-300 hover:text-rose-500">
                  <Trash2 size={16} />
                </button>
              }>
                <div className="space-y-4">
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-xs text-slate-500 font-bold uppercase tracking-tight">Saldo Pendiente</p>
                      <p className="text-2xl font-black text-slate-900">${d.balance.toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-500 font-bold uppercase tracking-tight">Interés</p>
                      <p className="font-bold text-amber-600">{d.interestRate}%</p>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase mb-1">
                      <span>Progreso de Pago</span>
                      <span>{progress.toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div className="bg-indigo-600 h-2 rounded-full transition-all duration-1000" style={{ width: `${progress}%` }}></div>
                    </div>
                    <p className="text-[10px] mt-1 text-slate-400">Total Original: ${d.totalAmount.toLocaleString()}</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      <div>
        <Card title="Nueva Deuda">
          <form onSubmit={handleAdd} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Nombre (Banco/Entidad)</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full p-2 border rounded-lg" placeholder="Visa Oro" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Saldo Actual</label>
                <input type="number" value={balance} onChange={e => setBalance(e.target.value)} className="w-full p-2 border rounded-lg" placeholder="0" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Total Original</label>
                <input type="number" value={total} onChange={e => setTotal(e.target.value)} className="w-full p-2 border rounded-lg" placeholder="0" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Tasa de Interés (%)</label>
              <input type="number" value={rate} onChange={e => setRate(e.target.value)} className="w-full p-2 border rounded-lg" placeholder="18" />
            </div>
            <button type="submit" className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors">
              Añadir Deuda
            </button>
          </form>
        </Card>
      </div>
    </div>
  );
};

const AIAdvisorPage = ({ state }: { state: FinancialState }) => {
  const [advice, setAdvice] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const generateAdvice = async () => {
    setLoading(true);
    const result = await getFinancialAdvice(state);
    setAdvice(result);
    setLoading(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <header className="text-center">
        <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <Bot size={32} />
        </div>
        <h1 className="text-2xl font-bold text-slate-800">Asesor Financiero IA</h1>
        <p className="text-slate-500">Analiza tus datos para recibir consejos personalizados.</p>
      </header>

      <div className="flex justify-center">
        <button 
          onClick={generateAdvice}
          disabled={loading}
          className="px-8 py-3 bg-indigo-600 text-white rounded-full font-bold shadow-lg hover:shadow-indigo-200 transition-all disabled:opacity-50"
        >
          {loading ? "Analizando..." : "Generar Diagnóstico"}
        </button>
      </div>

      {advice && (
        <div className="animate-in fade-in duration-500 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card title="Puntuación de Salud">
              <div className="text-center">
                <div className={`text-5xl font-black mb-2 ${
                  advice.healthScore > 70 ? 'text-emerald-500' : advice.healthScore > 40 ? 'text-amber-500' : 'text-rose-500'
                }`}>
                  {advice.healthScore}/100
                </div>
                <p className="text-sm text-slate-500">Tu nivel de estabilidad financiera actual.</p>
              </div>
            </Card>

            <Card title="Alertas Críticas">
              <ul className="space-y-2">
                {advice.alerts.length > 0 ? advice.alerts.map((alert: string, i: number) => (
                  <li key={i} className="flex items-start space-x-2 text-rose-600 text-sm font-medium">
                    <span className="mt-1 flex-shrink-0 w-1.5 h-1.5 rounded-full bg-rose-500" />
                    <span>{alert}</span>
                  </li>
                )) : <li className="text-slate-400 italic text-sm">No hay alertas detectadas</li>}
              </ul>
            </Card>
          </div>

          <Card title="Resumen Ejecutivo">
            <p className="text-slate-700 leading-relaxed">{advice.summary}</p>
          </Card>

          <Card title="Plan de Acción">
            <div className="space-y-4">
              {advice.advice.map((item: string, i: number) => (
                <div key={i} className="flex items-start space-x-4 p-4 bg-slate-50 rounded-xl">
                  <div className="w-8 h-8 bg-white border border-slate-100 flex items-center justify-center rounded-lg font-bold text-indigo-600 shadow-sm">
                    {i + 1}
                  </div>
                  <p className="text-slate-700 text-sm font-medium">{item}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

// --- Main App & Layout ---

// Fixing missing children error by using React.FC and optional children
const Layout: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-slate-100 p-6">
        <div className="flex items-center space-x-3 mb-10">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg">
            <TrendingUp size={24} />
          </div>
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-indigo-800">
            FinanzasHogar
          </span>
        </div>
        <nav className="flex-1 space-y-2">
          <SidebarItem to="/" icon={LayoutDashboard} label="Dashboard" active={location.pathname === '/'} />
          <SidebarItem to="/transactions" icon={Wallet} label="Movimientos" active={location.pathname === '/transactions'} />
          <SidebarItem to="/debts" icon={CreditCard} label="Deudas" active={location.pathname === '/debts'} />
          <SidebarItem to="/advisor" icon={Bot} label="Asesor IA" active={location.pathname === '/advisor'} />
        </nav>
        <div className="mt-auto p-4 bg-indigo-50 rounded-2xl">
          <p className="text-xs font-bold text-indigo-600 uppercase mb-1">Plan Pro</p>
          <p className="text-xs text-indigo-500">Gestión inteligente activada</p>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between p-4 bg-white border-b sticky top-0 z-50">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
            <TrendingUp size={18} />
          </div>
          <span className="font-bold">FinanzasHogar</span>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </header>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 bg-white z-40 p-6 flex flex-col pt-20">
          <nav className="space-y-4">
            <Link onClick={() => setIsMobileMenuOpen(false)} to="/" className="flex items-center space-x-4 p-4 rounded-xl bg-slate-50 text-slate-800 font-bold">
              <LayoutDashboard size={24} /> <span>Dashboard</span>
            </Link>
            <Link onClick={() => setIsMobileMenuOpen(false)} to="/transactions" className="flex items-center space-x-4 p-4 rounded-xl bg-slate-50 text-slate-800 font-bold">
              <Wallet size={24} /> <span>Movimientos</span>
            </Link>
            <Link onClick={() => setIsMobileMenuOpen(false)} to="/debts" className="flex items-center space-x-4 p-4 rounded-xl bg-slate-50 text-slate-800 font-bold">
              <CreditCard size={24} /> <span>Deudas</span>
            </Link>
            <Link onClick={() => setIsMobileMenuOpen(false)} to="/advisor" className="flex items-center space-x-4 p-4 rounded-xl bg-slate-50 text-slate-800 font-bold">
              <Bot size={24} /> <span>Asesor IA</span>
            </Link>
          </nav>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 p-4 md:p-8 lg:p-12 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

export default function App() {
  const [state, setState] = useState<FinancialState>(() => {
    const saved = localStorage.getItem('finanzashogar_state');
    return saved ? JSON.parse(saved) : INITIAL_STATE;
  });

  useEffect(() => {
    localStorage.setItem('finanzashogar_state', JSON.stringify(state));
  }, [state]);

  const dispatch = (action: { type: string, payload: any }) => {
    switch (action.type) {
      case 'ADD_TX':
        setState(s => ({ ...s, transactions: [action.payload, ...s.transactions] }));
        break;
      case 'DELETE_TX':
        setState(s => ({ ...s, transactions: s.transactions.filter(t => t.id !== action.payload) }));
        break;
      case 'ADD_DEBT':
        setState(s => ({ ...s, debts: [...s.debts, action.payload] }));
        break;
      case 'DELETE_DEBT':
        setState(s => ({ ...s, debts: s.debts.filter(d => d.id !== action.payload) }));
        break;
      default:
        break;
    }
  };

  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard state={state} />} />
          <Route path="/transactions" element={<TransactionsPage state={state} dispatch={dispatch} />} />
          <Route path="/debts" element={<DebtsPage state={state} dispatch={dispatch} />} />
          <Route path="/advisor" element={<AIAdvisorPage state={state} />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
}
