import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchTimeline } from '../../features/asha/ashaSlice';
import DoseRow from '../../components/DoseRow';
const DOT = { completed: '#1f9d6b', upcoming: '#3b82f6', due: '#c99400', pending: '#ec7a1c', missed: '#d9435b' };
export default function ChildDetail() {
  const { id } = useParams(); const d = useDispatch(); const t = useSelector((s) => s.asha.timeline);
  const load = () => d(fetchTimeline(id)); useEffect(() => { load(); }, [id]);
  if (!t || t.child._id !== id) return <p className="text-ink/60">Loading…</p>;
  const done = t.records.filter((r) => r.status === 'completed').length;
  return (
    <div className="space-y-5">
      <Link to="/asha/children" className="text-sm font-bold text-teal underline">All children</Link>
      <div className="rounded-3xl bg-white p-6">
        <h1 className="text-3xl font-extrabold tracking-tight">{t.child.name}</h1>
        <p className="text-ink/60">Born {new Date(t.child.dob).toLocaleDateString('en-IN')} · Parent {t.child.parentId?.name} ({t.child.parentId?.phone})</p>
        <div className="mt-4 h-3 overflow-hidden rounded-full bg-canvas"><div className="h-full rounded-full bg-ok" style={{ width: `${(done / (t.records.length || 1)) * 100}%` }} /></div>
        <p className="mt-2 text-sm text-ink/60">{done} of {t.records.length} doses given</p>
      </div>
      {t.records.length === 0 && <p className="rounded-3xl bg-due/15 p-5 text-sm font-medium">No doses found. Run the vaccine schedule seed (node src/seed/seedSchedule.js) and add the child again.</p>}
      <div className="space-y-3 border-l-2 border-ink/10 pl-5">
        {t.records.map((r) => <div key={r._id} className="relative"><i className="absolute -left-[1.85rem] top-6 h-3 w-3 rounded-full" style={{ background: DOT[r.status] }} /><DoseRow rec={r} onDone={load} /></div>)}
      </div>
    </div>
  );
}
