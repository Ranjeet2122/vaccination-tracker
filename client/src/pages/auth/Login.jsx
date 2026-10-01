import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser } from '../../features/auth/authSlice';
export default function Login() {
  const { user, loading, error } = useSelector((s) => s.auth); const dispatch = useDispatch();
  const [f, setF] = useState({ loginId: '', password: '' });
  if (user) return <Navigate to={`/${user.role}`} replace />;
  const input = 'w-full rounded-2xl border border-ink/15 bg-white px-4 py-3.5 text-base outline-none focus:border-teal focus:ring-4 focus:ring-teal/15';
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-ink p-14 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-teal/50 blur-3xl" />
        <div className="absolute -bottom-32 left-10 h-96 w-96 rounded-full bg-plum/40 blur-3xl" />
        <div className="relative flex items-center gap-3 text-2xl font-extrabold"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-teal">✚</span>ShotSure</div>
        <div className="relative">
          <h1 className="max-w-md text-5xl font-extrabold leading-[1.1] tracking-tight">No child misses a dose.</h1>
          <p className="mt-5 max-w-sm text-lg text-white/70">Every village, every ASHA worker, every parent — one shared schedule that flags what is due before it is late.</p>
        </div>
        <div className="relative flex gap-3 text-sm">{['Due', 'Pending', 'Missed'].map((t, i) => <span key={t} className="rounded-full px-4 py-1.5 font-semibold" style={{ background: ['#e0a800', '#ec7a1c', '#d9435b'][i] }}>{t}</span>)}</div>
      </section>
      <section className="grid place-items-center p-6">
        <form onSubmit={(e) => { e.preventDefault(); dispatch(loginUser(f)); }} className="w-full max-w-sm space-y-4">
          <h2 className="text-3xl font-extrabold tracking-tight">Welcome back</h2>
          <p className="text-ink/60">Log in with the ID given to you by your admin or ASHA worker.</p>
          <label className="block text-sm font-semibold">Login ID<input className={`${input} mt-1.5`} value={f.loginId} onChange={(e) => setF({ ...f, loginId: e.target.value })} required autoFocus /></label>
          <label className="block text-sm font-semibold">Password<input type="password" className={`${input} mt-1.5`} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required /></label>
          {error && <p role="alert" className="rounded-xl bg-miss/10 px-4 py-3 text-sm font-medium text-miss">{error}</p>}
          <button disabled={loading} className="w-full rounded-2xl bg-teal py-3.5 text-base font-bold text-white transition hover:bg-ink disabled:opacity-60">{loading ? 'Logging in…' : 'Log in'}</button>
        </form>
      </section>
    </div>
  );
}
