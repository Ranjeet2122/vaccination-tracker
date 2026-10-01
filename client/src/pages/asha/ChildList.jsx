import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchParents, fetchChildren, createChild, clearError } from '../../features/asha/ashaSlice';
const inp = 'w-full rounded-2xl border border-ink/15 bg-white px-4 py-3 outline-none focus:border-teal focus:ring-4 focus:ring-teal/15';
const empty = { name: '', dob: '', gender: 'female', parentId: '' };
export default function ChildList() {
  const d = useDispatch(); const { parents, children, saving, error } = useSelector((s) => s.asha); const [f, setF] = useState(empty);
  useEffect(() => { d(clearError()); d(fetchParents()); d(fetchChildren()); }, [d]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => { e.preventDefault(); const r = await d(createChild(f)); if (!r.error) setF(empty); };
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight">Children</h1>
      {parents.length === 0 ? <p className="rounded-3xl bg-white p-6 text-ink/70">Add a parent first, then you can register her child. <Link to="/asha/parents" className="font-bold text-teal underline">Go to Parents</Link></p> : (
        <form onSubmit={submit} className="grid gap-3 rounded-3xl bg-white p-6 sm:grid-cols-2 xl:grid-cols-5">
          <select className={inp} value={f.parentId} onChange={set('parentId')} required><option value="">Choose parent</option>{parents.map((p) => <option key={p._id} value={p._id}>{p.name} ({p.phone})</option>)}</select>
          <input className={inp} placeholder="Child name" value={f.name} onChange={set('name')} required />
          <input type="date" max={new Date().toISOString().slice(0, 10)} className={inp} value={f.dob} onChange={set('dob')} required aria-label="Date of birth" />
          <select className={inp} value={f.gender} onChange={set('gender')}><option value="female">Girl</option><option value="male">Boy</option></select>
          <button disabled={saving} className="rounded-2xl bg-teal px-6 py-3 font-bold text-white hover:bg-ink disabled:opacity-60">{saving ? 'Adding…' : 'Add child'}</button>
          {error && <p role="alert" className="text-sm font-medium text-miss sm:col-span-2 xl:col-span-5">{error}</p>}
        </form>)}
      {children.length === 0 ? <p className="rounded-3xl bg-white p-10 text-center text-ink/60">No children yet. The full vaccine schedule is created automatically when you add one.</p> : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{children.map((c) => (
          <Link key={c._id} to={`/asha/children/${c._id}`} className="rounded-3xl bg-white p-5 transition hover:shadow-lg">
            <p className="text-lg font-bold">{c.name}</p>
            <p className="text-sm text-ink/60">Born {new Date(c.dob).toLocaleDateString('en-IN')} · {c.parentId?.name}</p>
            <p className="mt-3 text-sm font-bold text-teal">View vaccination timeline</p>
          </Link>))}</div>)}
    </div>
  );
}
