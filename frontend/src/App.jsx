import { useEffect, useState } from 'react';
import * as api from './api.js';

const KEY = 'eum-user';

export default function App() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
  });
  const [welcome, setWelcome] = useState('');

  const save = (next) => {
    if (next) localStorage.setItem(KEY, JSON.stringify(next));
    else localStorage.removeItem(KEY);
    setUser(next);
  };

  // Confirm the cookie is still valid whenever someone is signed in.
  useEffect(() => {
    if (!user) return;
    api.checkSession().then((d) => setWelcome(d.message)).catch(() => save(null));
  }, [user?.id]);

  return (
    <main className="shell">
      <header className="brand">
        <h1>Express User Management</h1>
        <p>Accounts and roles for the approval workflow.</p>
      </header>
      <section className="panel">
        {user
          ? <Dashboard user={user} welcome={welcome} onSignOut={() => save(null)} />
          : <AuthForm onSignIn={save} />}
      </section>
    </main>
  );
}

function AuthForm({ onSignIn }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [note, setNote] = useState(null);
  const [busy, setBusy] = useState(false);
  const isNew = mode === 'register';

  const field = (key, label, type, extra) => (
    <label>
      {label}
      <input type={type} required value={form[key]} {...extra}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
    </label>
  );

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setNote(null);
    try {
      if (isNew) {
        await api.register(form);
        setMode('login');
        setForm({ ...form, password: '' });
        setNote({ ok: true, text: 'Account created. Sign in to continue.' });
      } else {
        onSignIn(await api.login(form));
      }
    } catch (err) {
      setNote({ ok: false, text: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <h2>{isNew ? 'Create account' : 'Sign in'}</h2>
      {isNew && field('name', 'Full name', 'text', { autoComplete: 'name' })}
      {field('email', 'Email', 'email', { autoComplete: 'email' })}
      {field('password', 'Password', 'password', {
        minLength: isNew ? 6 : undefined,
        autoComplete: isNew ? 'new-password' : 'current-password',
      })}
      {note && <p role="alert" className={note.ok ? 'note ok' : 'note'}>{note.text}</p>}
      <button disabled={busy}>
        {busy ? 'Please wait…' : isNew ? 'Create account' : 'Sign in'}
      </button>
      <button type="button" className="link"
        onClick={() => { setMode(isNew ? 'login' : 'register'); setNote(null); }}>
        {isNew ? 'I already have an account' : 'Create a new account'}
      </button>
    </form>
  );
}

function Dashboard({ user, welcome, onSignOut }) {
  const [error, setError] = useState('');

  async function signOut() {
    try {
      await api.logout();
      onSignOut();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="dash">
      <h2>{user.name}</h2>
      <span className="stamp">{user.role}</span>
      <p>{welcome || 'Checking your session…'}</p>
      {error && <p role="alert" className="note">{error}</p>}
      <button onClick={signOut}>Sign out</button>
    </div>
  );
}
