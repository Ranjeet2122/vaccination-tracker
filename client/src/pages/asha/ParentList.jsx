import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchParents, createParent, clearNewParent, clearError } from '../../features/asha/ashaSlice';
const inp = 'w-full rounded-2xl border border-ink/15 bg-white px-4 py-3 outline-none focus:border-teal focus:ring-4 focus:ring-teal/15';
const empty = { name: '', phone: '', alternatePhone: '', address: '', language: 'en' };
export default function ParentList() {
  const d = useDispatch(); const { parents, newParent, saving, error } = useSelector((s) => s.asha); const [f, setF] = useState(empty);
  useEffect(() => { d(clearError()); d(fetchParents()); }, [d]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => { e.preventDefault(); const r = await d(createParent(f)); if (!r.error) setF(empty); };
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight">Parents</h1>
      {newParent && (
        <div className="rounded-3xl bg-gradient-to-br from-teal to-plum p-6 text-white">
          <p className="font-bold">{newParent.name} can now log in</p>
          <p className="text-sm text-white/80">Tell her these details now. The password is shown only once.</p>
          <p className="mt-3 flex flex-wrap gap-3 font-mono text-lg"><span className="rounded-xl bg-white/20 px-4 py-2">{newParent.loginId}</span><span className="rounded-xl bg-white/20 px-4 py-2">{newParent.tempPassword}</span>
            <button onClick={() => d(clearNewParent())} className="font-sans text-sm underline">Done</button></p>
        </div>)}
      <form onSubmit={submit} className="grid gap-3 rounded-3xl bg-white p-6 sm:grid-cols-2 xl:grid-cols-3">
        <input className={inp} placeholder="Mother / father name" value={f.name} onChange={set('name')} required />
        <input className={inp} placeholder="Phone (used as login ID)" value={f.phone} onChange={set('phone')} required />
        <input className={inp} placeholder="Alternate phone" value={f.alternatePhone} onChange={set('alternatePhone')} />
        <input className={`${inp} xl:col-span-2`} placeholder="Address" value={f.address} onChange={set('address')} />
        <select className={inp} value={f.language} onChange={set('language')}><option value="en">English</option><option value="mr">Marathi</option><option value="hi">Hindi</option></select>
        {error && <p role="alert" className="text-sm font-medium text-miss sm:col-span-2 xl:col-span-3">{error}</p>}
        <button disabled={saving} className="rounded-2xl bg-teal px-6 py-3 font-bold text-white hover:bg-ink disabled:opacity-60 xl:justify-self-start">{saving ? 'Adding…' : 'Add parent'}</button>
      </form>
      {parents.length === 0 ? <p className="rounded-3xl bg-white p-10 text-center text-ink/60">No parents yet. Add the first parent above, then register her child.</p> : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{parents.map((p) => <div key={p._id} className="rounded-3xl bg-white p-5"><p className="font-bold">{p.name}</p><p className="text-sm text-ink/60">{p.phone}{p.address && ` · ${p.address}`}</p></div>)}</div>)}
    </div>
  );
}
