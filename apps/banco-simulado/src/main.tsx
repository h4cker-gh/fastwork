import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';

const API_BASE = (() => {
  const env = (import.meta as any).env?.VITE_API_URL;
  if (env) return String(env).replace(/\/$/, '');

  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get('api');
    if (fromQuery) {
      const value = fromQuery.replace(/\/$/, '');
      try { localStorage.setItem('fastwork_api_base', value); } catch {}
      return value;
    }
    try {
      const saved = localStorage.getItem('fastwork_api_base');
      if (saved) return saved.replace(/\/$/, '');
    } catch {}

    const { protocol, hostname, port } = window.location;

    // Local dev (PC ou Termux no próprio aparelho)
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return 'http://localhost:3333';
    }

    // Se o banco estiver sendo servido pelo mesmo host da API (túnel/proxy), usa mesma origem
    // Ex.: ngrok apontando para um proxy único
    if (port === '' || port === '80' || port === '443') {
      return `${protocol}//${hostname}`;
    }

    // Acesso por IP da rede (celular em outra máquina): assume API na porta 3333 no mesmo host
    return `${protocol}//${hostname}:3333`;
  }

  return 'http://localhost:3333';
})();

type FastworkUser = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
};

const Icons = {
  Logo: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-7 h-7" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18M7 8c0-1.657 2.239-3 5-3s5 1.343 5 3-2.239 3-5 3-5 1.343-5 3 2.239 3 5 3 5-1.343 5-3" />
    </svg>
  ),
  Pix: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-5 h-5" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  ),
  User: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-5 h-5" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 11a4 4 0 100-8 4 4 0 000 8z" />
    </svg>
  ),
  Logout: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-5 h-5" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h6a2 2 0 012 2v1" />
    </svg>
  ),
  Refresh: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-4 h-4" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m14.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-13.357 2m13.357-2H15" />
    </svg>
  ),
};

const BANK_ACCOUNT = {
  agency: '0001',
  account: '12345-6',
};

function randomBalanceCents() {
  const minReais = 2500;
  const maxReais = 10000;
  const reais = Math.floor(Math.random() * (maxReais - minReais + 1)) + minReais;
  return reais * 100;
}

function formatCurrency(cents: number) {
  return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function avatarFor(user: FastworkUser) {
  if (user.avatarUrl) return user.avatarUrl;
  return `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user.name || user.email)}`;
}

function App() {
  const [loggedIn, setLoggedIn] = React.useState(false);
  const [password, setPassword] = React.useState('');
  const [loginError, setLoginError] = React.useState('');

  const [users, setUsers] = React.useState<FastworkUser[]>([]);
  const [usersLoading, setUsersLoading] = React.useState(false);
  const [usersError, setUsersError] = React.useState('');
  const [selectedUserId, setSelectedUserId] = React.useState('');

  const [balancesByUser, setBalancesByUser] = React.useState<Record<string, number>>({});
  const [amount, setAmount] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');
  const [success, setSuccess] = React.useState('');

  const selectedUser = users.find((u) => u.id === selectedUserId) ?? null;
  const balance = selectedUser ? (balancesByUser[selectedUser.id] ?? 0) : 0;

  const loadUsers = async () => {
    setUsersLoading(true);
    setUsersError('');
    try {
      const response = await fetch(`${API_BASE}/api/simulated-bank/users`);
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.error?.message || 'Não foi possível carregar os usuários do FastWork.');
      }
      const list: FastworkUser[] = Array.isArray(data?.users) ? data.users : [];
      setUsers(list);
      setBalancesByUser((prev) => {
        const next = { ...prev };
        for (const user of list) {
          if (typeof next[user.id] !== 'number') {
            next[user.id] = randomBalanceCents();
          }
        }
        return next;
      });
      setSelectedUserId((current) => {
        if (current && list.some((u) => u.id === current)) return current;
        return list[0]?.id ?? '';
      });
    } catch (err) {
      if (err instanceof TypeError) {
        setUsersError(`Não foi possível conectar à API do FastWork (${API_BASE}).`);
      } else {
        setUsersError(err instanceof Error ? err.message : 'Erro ao carregar usuários.');
      }
    } finally {
      setUsersLoading(false);
    }
  };

  React.useEffect(() => {
    if (loggedIn) {
      void loadUsers();
    }
  }, [loggedIn]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.trim().length < 4) {
      setLoginError('Digite uma senha com pelo menos 4 caracteres.');
      return;
    }
    setLoginError('');
    setLoggedIn(true);
  };

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!selectedUser) {
      setError('Selecione uma conta FastWork para receber o depósito.');
      return;
    }

    const normalized = amount.replace(/\./g, '').replace(',', '.').trim();
    const value = Number(normalized);
    const amountCents = Math.round(value * 100);

    if (!Number.isFinite(value) || amountCents <= 0) {
      setError('Informe um valor válido.');
      return;
    }
    if (amountCents > balance) {
      setError('Saldo insuficiente.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/api/simulated-bank/deposit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: selectedUser.id, amountCents }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const message = data?.error?.message || 'Não foi possível concluir o depósito.';
        throw new Error(message);
      }

      setBalancesByUser((prev) => ({
        ...prev,
        [selectedUser.id]: Math.max(0, (prev[selectedUser.id] ?? 0) - amountCents),
      }));
      setAmount('');
      setSuccess(`Depósito de ${formatCurrency(amountCents)} enviado para ${selectedUser.name} (${selectedUser.email}).`);
    } catch (err) {
      if (err instanceof TypeError) {
        setError(`Não foi possível conectar ao servidor FastWork (${API_BASE}). Verifique se a API está rodando.`);
      } else {
        setError(err instanceof Error ? err.message : 'Erro ao processar depósito.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (!loggedIn) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-[#9333EA] flex items-center justify-center mb-4 text-white shadow-lg shadow-[#9333EA]/20">
              <Icons.Logo />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Banco</h1>
            <p className="text-gray-500 mt-2">Acesse sua conta</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Senha</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Digite sua senha"
                className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:ring-2 focus:ring-[#9333EA] outline-none"
              />
            </div>
            {loginError && <p className="text-sm text-red-600">{loginError}</p>}
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#9333EA] text-white font-bold hover:bg-[#7E22CE] transition"
            >
              Entrar
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#9333EA] flex items-center justify-center text-white shadow-lg shadow-[#9333EA]/20">
              <Icons.Logo />
            </div>
            <span className="text-xl font-bold text-gray-900">Banco</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-semibold text-gray-900">{selectedUser?.name ?? 'Conta bancária'}</p>
              <p className="text-xs text-gray-500">Ag {BANK_ACCOUNT.agency} • CC {BANK_ACCOUNT.account}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-[#F3E8FF] border-2 border-[#9333EA] overflow-hidden flex items-center justify-center text-[#9333EA]">
              {selectedUser ? (
                <img src={avatarFor(selectedUser)} alt={selectedUser.name} className="w-full h-full object-cover" />
              ) : (
                <Icons.User />
              )}
            </div>
            <button
              onClick={() => { setLoggedIn(false); setPassword(''); }}
              className="p-2 rounded-lg hover:bg-gray-100 text-gray-600"
              title="Sair"
            >
              <Icons.Logout />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">
        <section className="bg-[#9333EA] rounded-3xl p-8 text-white shadow-xl shadow-[#9333EA]/20 relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-white/10 rounded-full blur-2xl" />
          <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-48 h-48 bg-black/10 rounded-full blur-2xl" />
          <div className="relative z-10">
            <p className="text-sm uppercase tracking-wide text-white/80 mb-2">Saldo disponível</p>
            <p className="text-4xl md:text-5xl font-bold tracking-tight">{formatCurrency(balance)}</p>
            <p className="mt-4 text-sm text-white/90">Conta pessoal • Ag {BANK_ACCOUNT.agency} / CC {BANK_ACCOUNT.account}</p>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <section className="lg:col-span-1 bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center justify-between gap-3 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-[#F3E8FF] text-[#9333EA] flex items-center justify-center">
                  <Icons.User />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Conta FastWork</h2>
                  <p className="text-sm text-gray-500">Destino do depósito</p>
                </div>
              </div>
              <button
                onClick={() => void loadUsers()}
                className="p-2 rounded-lg hover:bg-gray-100 text-gray-600"
                title="Atualizar usuários"
                disabled={usersLoading}
              >
                <Icons.Refresh />
              </button>
            </div>

            {usersLoading && <p className="text-sm text-gray-500">Carregando usuários...</p>}
            {usersError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm mb-4">
                {usersError}
              </div>
            )}

            {!usersLoading && !usersError && users.length === 0 && (
              <p className="text-sm text-gray-500">Nenhum usuário encontrado no FastWork.</p>
            )}

            {users.length > 0 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Selecionar usuário</label>
                  <select
                    value={selectedUserId}
                    onChange={(e) => setSelectedUserId(e.target.value)}
                    className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 focus:ring-2 focus:ring-[#9333EA] outline-none"
                  >
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.email})
                      </option>
                    ))}
                  </select>
                </div>

                {selectedUser && (
                  <div className="rounded-xl border border-gray-100 bg-gray-50 p-4 space-y-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={avatarFor(selectedUser)}
                        alt={selectedUser.name}
                        className="w-12 h-12 rounded-full object-cover border border-gray-200"
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-gray-900 truncate">{selectedUser.name}</p>
                        <p className="text-sm text-gray-500 truncate">{selectedUser.email}</p>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">ID FastWork</p>
                      <p className="text-xs font-mono text-gray-700 break-all">{selectedUser.id}</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          <section className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-12 h-12 rounded-full bg-[#F3E8FF] text-[#9333EA] flex items-center justify-center">
                <Icons.Pix />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">Depositar na FastWork</h2>
                <p className="text-sm text-gray-500">
                  {selectedUser ? `Enviar para ${selectedUser.name} (${selectedUser.email})` : 'Selecione uma conta FastWork'}
                </p>
              </div>
            </div>

            <form onSubmit={handleDeposit} className="space-y-5 max-w-xl">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Valor (R$)</label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Ex: 50,00"
                  className="w-full p-4 rounded-xl border border-gray-200 bg-gray-50 text-xl font-semibold text-gray-900 focus:ring-2 focus:ring-[#9333EA] outline-none"
                />
                <p className="text-sm text-gray-500 mt-2">Saldo disponível: {formatCurrency(balance)}</p>
              </div>

              {error && (
                <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm">
                  {error}
                </div>
              )}

              {success && (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700 text-sm">
                  {success}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !selectedUser}
                className="w-full sm:w-auto px-8 py-3 rounded-xl bg-[#9333EA] text-white font-bold hover:bg-[#7E22CE] transition disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? 'Enviando...' : 'Depositar'}
              </button>
            </form>

            <p className="text-xs text-gray-500 mt-6">
              Dados do destinatário carregados do banco do FastWork ({API_BASE}).
            </p>
            <p className="text-[11px] text-gray-400 mt-2">
              Dica (ngrok/IP): se precisar, abra com <span className="font-mono">?api=https://SUA-API</span>
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
