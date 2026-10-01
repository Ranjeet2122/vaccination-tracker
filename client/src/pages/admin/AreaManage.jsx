import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAreas, createArea, clearError } from '../../features/admin/adminSlice';
const inp = 'w-full rounded-2xl border border-ink/15 bg-white px-4 py-3 outline-none focus:border-teal focus:ring-4 focus:ring-teal/15';
export default function AreaManage() {
  const d = useDispatch(); const { areas, saving, error } = useSelector((s) => s.admin);
  const empty = { name: '', village: '', district: '', pincode: '' }; const [f, setF] = useState(empty);
  useEffect(() => { d(clearError()); d(fetchAreas()); }, [d]);
  const submit = async (e) => { e.preventDefault(); const r = await d(createArea(f)); if (!r.error) setF(empty); };
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight">Areas</h1>
      <form onSubmit={submit} className="grid gap-3 rounded-3xl bg-white p-6 sm:grid-cols-2 xl:grid-cols-5">
        <input className={`${inp} xl:col-span-2`} placeholder="Area name (required)" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required />
        <input className={inp} placeholder="Village / ward" value={f.village} onChange={(e) => setF({ ...f, village: e.target.value })} />
        <input className={inp} placeholder="District" value={f.district} onChange={(e) => setF({ ...f, district: e.target.value })} />
        <input className={inp} placeholder="Pincode" value={f.pincode} onChange={(e) => setF({ ...f, pincode: e.target.value })} />
        {error && <p role="alert" className="text-sm font-medium text-miss sm:col-span-2 xl:col-span-5">{error}</p>}
        <button disabled={saving} className="rounded-2xl bg-teal px-6 py-3 font-bold text-white hover:bg-ink disabled:opacity-60 sm:col-span-2 xl:col-span-5 xl:justify-self-start">{saving ? 'Adding…' : 'Add area'}</button>
      </form>
      {areas.length === 0 ? <p className="rounded-3xl bg-white p-10 text-center text-ink/60">No areas yet. Add your first area above, then register an ASHA worker for it.</p> : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {areas.map((a) => (
            <div key={a._id} className="rounded-3xl bg-white p-5">
              <p className="text-lg font-bold">{a.name}</p>
              <p className="text-sm text-ink/60">{[a.village, a.district, a.pincode].filter(Boolean).join(', ') || 'No details added'}</p>
              <p className={`mt-4 inline-block rounded-full px-3 py-1 text-xs font-semibold ${a.ashaId ? 'bg-teal-soft text-teal' : 'bg-due/15 text-due'}`}>{a.ashaId ? `${a.ashaId.name} (${a.ashaId.loginId})` : 'No ASHA assigned'}</p>
            </div>))}
        </div>)}
    </div>
  );
}
