import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAreas, fetchAsha, createAsha, toggleAsha, clearNewAsha, clearError } from '../../features/admin/adminSlice';
import { resetPassword, deleteItem, clearCredentials } from '../../features/manage/manageSlice';
import ConfirmDialog from '../../components/ConfirmDialog';
import CredentialsCard from '../../components/CredentialsCard';
const inp = 'w-full rounded-2xl border border-ink/15 bg-white px-4 py-3 outline-none focus:border-teal focus:ring-4 focus:ring-teal/15';
const btn = 'rounded-full border border-ink/15 px-4 py-1.5 text-sm font-semibold hover:bg-plum-soft';
export default function AshaList() {
  const d = useDispatch(); const { areas, asha, newAsha, saving, error } = useSelector((s) => s.admin); const creds = useSelector((s) => s.manage.credentials);
  const [f, setF] = useState({ name: '', phone: '', areaId: '' }); const [copied, setCopied] = useState(false);
  const [del, setDel] = useState(null); const [delErr, setDelErr] = useState('');
  const load = () => { d(fetchAreas()); d(fetchAsha()); };
  useEffect(() => { d(clearError()); d(clearCredentials()); load(); }, [d]);
  const free = areas.filter((a) => !a.ashaId);
  const submit = async (e) => { e.preventDefault(); const r = await d(createAsha(f)); if (!r.error) setF({ name: '', phone: '', areaId: '' }); };
  const confirmDelete = async () => { const r = await d(deleteItem({ kind: 'asha', id: del._id })); setDelErr(r.error ? r.payload : ''); setDel(null); if (!r.error) load(); };
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight">ASHA workers</h1>
      <CredentialsCard data={creds} onClose={() => d(clearCredentials())} />
      {newAsha && (
        <div className="rounded-3xl bg-gradient-to-br from-teal to-plum p-6 text-white">
          <p className="font-bold">{newAsha.name} is registered for {newAsha.area}</p>
          <p className="mt-1 text-sm text-white/80">Share these details now. The password is shown only once.</p>
          <div className="mt-4 flex flex-wrap items-center gap-3 font-mono text-lg">
            <span className="rounded-xl bg-white/20 px-4 py-2">{newAsha.loginId}</span><span className="rounded-xl bg-white/20 px-4 py-2">{newAsha.tempPassword}</span>
            <button onClick={() => { navigator.clipboard.writeText(`Login ID: ${newAsha.loginId}\nPassword: ${newAsha.tempPassword}`); setCopied(true); }} className="rounded-full bg-white px-4 py-2 font-sans text-sm font-bold text-ink">{copied ? 'Copied' : 'Copy details'}</button>
            <button onClick={() => { d(clearNewAsha()); setCopied(false); }} className="font-sans text-sm underline">Done</button>
          </div>
        </div>)}
      {delErr && <p role="alert" className="rounded-2xl bg-miss/10 px-4 py-3 text-sm font-medium text-miss">{delErr}</p>}
      {free.length === 0 ? (
        <p className="rounded-3xl bg-white p-6 text-ink/70">Every area already has an ASHA worker. <Link to="/admin/areas" className="font-bold text-teal underline">Add a new area</Link> to register another.</p>
      ) : (
        <form onSubmit={submit} className="grid gap-3 rounded-3xl bg-white p-6 sm:grid-cols-2 xl:grid-cols-4">
          <input className={inp} placeholder="Full name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required />
          <input className={inp} placeholder="Phone number" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
          <select className={inp} value={f.areaId} onChange={(e) => setF({ ...f, areaId: e.target.value })} required>
            <option value="">Choose area</option>{free.map((a) => <option key={a._id} value={a._id}>{a.name}</option>)}
          </select>
          <button disabled={saving} className="rounded-2xl bg-teal px-6 py-3 font-bold text-white hover:bg-ink disabled:opacity-60">{saving ? 'Registering…' : 'Register ASHA'}</button>
          {error && <p role="alert" className="text-sm font-medium text-miss sm:col-span-2 xl:col-span-4">{error}</p>}
        </form>)}
      <div className="overflow-x-auto rounded-3xl bg-white">
        {asha.length === 0 ? <p className="p-10 text-center text-ink/60">No ASHA workers yet. Register the first one above.</p> : (
          <table className="w-full text-left text-sm"><thead className="bg-canvas text-ink/60"><tr>{['Name', 'Login ID', 'Area', 'Phone', 'Status', 'Actions'].map((h) => <th key={h} className="px-5 py-3 font-semibold">{h}</th>)}</tr></thead>
            <tbody>{asha.map((a) => (
              <tr key={a._id} className="border-t border-ink/5">
                <td className="px-5 py-4 font-semibold">{a.name}</td><td className="px-5 py-4 font-mono">{a.loginId}</td><td className="px-5 py-4">{a.areaId?.name}</td><td className="px-5 py-4">{a.phone || '–'}</td>
                <td className="px-5 py-4"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${a.isActive ? 'bg-ok/15 text-ok' : 'bg-miss/15 text-miss'}`}>{a.isActive ? 'Active' : 'Inactive'}</span></td>
                <td className="flex flex-wrap gap-2 px-5 py-4">
                  <button onClick={() => d(resetPassword(a._id))} className={btn}>Reset password</button>
                  <button onClick={() => d(toggleAsha(a._id))} className={btn}>{a.isActive ? 'Deactivate' : 'Activate'}</button>
                  <button onClick={() => { setDelErr(''); setDel(a); }} className="rounded-full border border-miss/40 px-4 py-1.5 text-sm font-semibold text-miss hover:bg-miss/10">Delete</button>
                </td>
              </tr>))}</tbody></table>)}
      </div>
      <ConfirmDialog open={!!del} title={`Delete ${del?.name}?`} text="Her login is removed permanently. Her area stays and can be given a new ASHA. This cannot be undone." onConfirm={confirmDelete} onCancel={() => setDel(null)} />
    </div>
  );
}
