import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { changePassword, logout } from '../../features/auth/authSlice';
const inp = 'mt-1.5 w-full rounded-2xl border border-ink/15 bg-white px-4 py-3.5 text-base outline-none focus:border-teal focus:ring-4 focus:ring-teal/15';
export default function ChangePassword() {
  const { user, loading, error } = useSelector((s) => s.auth); const d = useDispatch();
  const [f, setF] = useState({ currentPassword: '', newPassword: '', confirm: '' }); const [local, setLocal] = useState('');
  if (!user) return <Navigate to="/login" replace />;
  if (!user.mustChangePassword) return <Navigate to={`/${user.role}`} replace />;
  const submit = (e) => {
    e.preventDefault();
    if (f.newPassword !== f.confirm) return setLocal('The two new passwords do not match');
    setLocal(''); d(changePassword({ currentPassword: f.currentPassword, newPassword: f.newPassword }));
  };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <div className="grid min-h-screen place-items-center p-6">
      <form onSubmit={submit} className="w-full max-w-md space-y-4 rounded-[2rem] bg-white p-8 shadow-[0_20px_50px_-25px_rgba(15,42,46,.35)]">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-teal text-2xl text-white">✚</span>
        <h1 className="text-3xl font-extrabold tracking-tight">Set your own password</h1>
        <p className="text-ink/60">Hello {user.name}. You are using a temporary password. Choose a new one to continue.</p>
        <label className="block text-sm font-semibold">Temporary password<input type="password" className={inp} value={f.currentPassword} onChange={set('currentPassword')} required /></label>
        <label className="block text-sm font-semibold">New password (at least 8 characters)<input type="password" className={inp} value={f.newPassword} onChange={set('newPassword')} minLength={8} required /></label>
        <label className="block text-sm font-semibold">Type the new password again<input type="password" className={inp} value={f.confirm} onChange={set('confirm')} required /></label>
        {(local || error) && <p role="alert" className="rounded-xl bg-miss/10 px-4 py-3 text-sm font-medium text-miss">{local || error}</p>}
        <button disabled={loading} className="w-full rounded-2xl bg-teal py-3.5 font-bold text-white transition hover:bg-ink disabled:opacity-60">{loading ? 'Saving…' : 'Save new password'}</button>
        <button type="button" onClick={() => d(logout())} className="w-full text-sm font-semibold text-ink/60 underline">Log out</button>
      </form>
    </div>
  );
}
