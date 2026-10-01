import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { completeDose } from '../features/asha/ashaSlice';
import { StatusBadge, PriorityBadge } from './Badges';
const fmt = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
// One vaccine dose. showChild adds the child + parent phone (call button) for the priority list.
export default function DoseRow({ rec, showChild, onDone }) {
  const d = useDispatch(); const [open, setOpen] = useState(false); const [err, setErr] = useState('');
  const [f, setF] = useState({ givenDate: new Date().toISOString().slice(0, 10), batchNo: '' });
  const save = async (e) => { e.preventDefault(); const r = await d(completeDose({ id: rec._id, ...f })); if (r.error) setErr(r.payload); else { setOpen(false); onDone(); } };
  const child = rec.childId, phone = child?.parentId?.phone;
  return (
    <div className="rounded-2xl bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-bold">{rec.vaccineId?.name}{showChild && <span className="font-medium text-ink/60"> · {child?.name}</span>}</p>
          <p className="text-sm text-ink/60">Due {fmt(rec.dueDate)}{rec.givenDate && ` · given ${fmt(rec.givenDate)}`}{showChild && child?.parentId && ` · ${child.parentId.name}`}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={rec.status} />{rec.status !== 'completed' && rec.status !== 'upcoming' && <PriorityBadge priority={rec.priority} />}
          {showChild && phone && <a href={`tel:${phone}`} className="rounded-full bg-teal px-4 py-2 text-sm font-bold text-white">Call {phone}</a>}
          {rec.status !== 'completed' && <button onClick={() => setOpen(!open)} className="rounded-full border border-ink/15 px-4 py-2 text-sm font-semibold hover:bg-plum-soft">Mark as given</button>}
        </div>
      </div>
      {open && (
        <form onSubmit={save} className="mt-3 flex flex-wrap items-end gap-3 border-t border-ink/10 pt-3">
          <label className="text-sm font-semibold">Date given<input type="date" max={new Date().toISOString().slice(0, 10)} value={f.givenDate} onChange={(e) => setF({ ...f, givenDate: e.target.value })} className="mt-1 block rounded-xl border border-ink/15 px-3 py-2" required /></label>
          <label className="text-sm font-semibold">Batch number<input value={f.batchNo} onChange={(e) => setF({ ...f, batchNo: e.target.value })} className="mt-1 block rounded-xl border border-ink/15 px-3 py-2" /></label>
          <button className="rounded-xl bg-ok px-5 py-2.5 font-bold text-white">Save dose</button>
          {err && <p role="alert" className="text-sm text-miss">{err}</p>}
        </form>)}
    </div>
  );
}
