import { useEffect, useState } from "react";
import { api, getToken } from "./api.js";

function fmt(n) {
  const num = Number(n);
  return `${num < 0 ? "-" : ""}$${Math.abs(num).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function Login({ onLoggedIn }) {
  const [email, setEmail] = useState("demo@ledgerly.app");
  const [password, setPassword] = useState("demo1234");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const user = await api.login(email, password);
      onLoggedIn(user);
    } catch (err) {
      setError(err.message === "401" ? "Invalid credentials" : "Could not sign in");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-screen">
      <form className="auth-card" onSubmit={submit}>
        <h1>Ledgerly</h1>
        <p className="muted">Sign in with the seeded demo account.</p>
        <label>
          Email
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
        </label>
        <label>
          Password
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required />
        </label>
        {error && <div className="error">{error}</div>}
        <button type="submit" disabled={loading}>
          {loading ? "Signing in…" : "Sign in"}
        </button>
        <p className="hint">demo@ledgerly.app / demo1234 (seeded by prisma/seed.js)</p>
      </form>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [booted, setBooted] = useState(false);
  const [accounts, setAccounts] = useState([]);
  const [txns, setTxns] = useState([]);
  const [insights, setInsights] = useState(null);
  const [query, setQuery] = useState("");

  const loadAll = async (q = "") => {
    const [a, t, i] = await Promise.all([api.getAccounts(), api.getTransactions({ q, perPage: "15" }), api.getInsights()]);
    setAccounts(a);
    setTxns(t.items);
    setInsights(i);
  };

  useEffect(() => {
    if (getToken()) {
      loadAll()
        .then(() => setUser({ email: "demo@ledgerly.app" }))
        .catch(() => api.logout())
        .finally(() => setBooted(true));
    } else {
      setBooted(true);
    }
  }, []);

  const onLoggedIn = async (u) => {
    setUser(u);
    await loadAll();
  };

  const search = async (e) => {
    e.preventDefault();
    await loadAll(query);
  };

  if (!booted) return null;
  if (!user) return <Login onLoggedIn={onLoggedIn} />;

  return (
    <div className="app">
      <header className="topbar">
        <span className="brand">Ledgerly</span>
        <button
          className="ghost"
          onClick={() => {
            api.logout();
            setUser(null);
          }}
        >
          Sign out
        </button>
      </header>
      <main>
        <div className="accounts">
          {accounts.map((a) => (
            <div className="account-card" key={a.id}>
              <div className="muted">{a.type} •••• {a.last4}</div>
              <div className="balance">{fmt(a.balance)}</div>
              <div className="muted">{a.name}</div>
            </div>
          ))}
        </div>

        {insights && (
          <div className="insight">
            {insights.topCategoryChange && (
              <p>
                {insights.topCategoryChange.pct >= 0 ? "You spent " : "You spent "}
                <b>{Math.abs(insights.topCategoryChange.pct)}%</b>{" "}
                {insights.topCategoryChange.pct >= 0 ? "more" : "less"} on <b>{insights.topCategoryChange.category}</b> this month.
              </p>
            )}
            {insights.biggestTransaction && (
              <p>
                Largest recent transaction: <b>{fmt(insights.biggestTransaction.amount)}</b> at{" "}
                <b>{insights.biggestTransaction.merchant}</b>.
              </p>
            )}
          </div>
        )}

        <form className="search" onSubmit={search}>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search merchant…" />
          <button type="submit">Search</button>
        </form>

        <table className="txns">
          <thead>
            <tr>
              <th>Date</th>
              <th>Merchant</th>
              <th>Category</th>
              <th className="right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {txns.map((t) => (
              <tr key={t.id}>
                <td className="muted">{new Date(t.date).toLocaleDateString()}</td>
                <td>{t.merchant}</td>
                <td className="muted">{t.category}</td>
                <td className={`right ${Number(t.amount) > 0 ? "positive" : ""}`}>{fmt(t.amount)}</td>
              </tr>
            ))}
            {txns.length === 0 && (
              <tr>
                <td colSpan={4} className="muted center">No transactions match.</td>
              </tr>
            )}
          </tbody>
        </table>
      </main>
    </div>
  );
}
