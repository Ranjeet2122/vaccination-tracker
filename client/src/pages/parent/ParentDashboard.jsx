import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyChildren } from '../../features/parent/parentSlice';
import { StatusBadge } from '../../components/Badges';
const DOT = { completed: '#1f9d6b', upcoming: '#3b82f6', due: '#c99400', pending: '#ec7a1c', missed: '#d9435b' };
export const fmt = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export const daysFrom = (d) => Math.round((new Date(d) - new Date()) / 86400000);
const age = (dob) => { const m = Math.floor((Date.now() - new Date(dob)) / (86400000 * 30.44)); return m < 24 ? `${m} months old` : `${Math.floor(m / 12)} years old`; };
export function useMyChildren() { const d = useDispatch(); const items = useSelector((s) => s.parent.items); useEffect(() => { d(fetchMyChildren()); }, [d]); return items; }
export default function ParentDashboard() {
  const items = useMyChildren();
  if (!items) return <p className="text-ink/60">Loading…</p>;
  if (items.length === 0) return <p className="rounded-3xl bg-white p-10 text-center text-ink/60">No child is linked to your account yet. Please ask your ASHA worker.</p>;
  return (
    <div className="space-y-8">
      {items.map(({ child, records }) => {
        const done = records.filter((r) => r.status === 'completed').length; const next = records.find((r) => r.status !== 'completed');
        return (
          <section key={child._id} className="space-y-4">
            <div className="rounded-[2rem] bg-gradient-to-br from-teal to-plum p-8 text-white">
              <p className="text-white/80">{age(child.dob)} · born {fmt(child.dob)}</p>
              <h1 className="mt-1 text-4xl font-extrabold tracking-tight">{child.name}</h1>
              <p className="mt-3 text-lg">{next ? `Next: ${next.vaccineId.name} ${daysFrom(next.dueDate) < 0 ? `was due ${-daysFrom(next.dueDate)} days ago` : daysFrom(next.dueDate) === 0 ? 'is due today' : `in ${daysFrom(next.dueDate)} days`}` : 'All vaccines are complete. Well done!'}</p>
              <div className="mt-4 h-3 max-w-md overflow-hidden rounded-full bg-white/25"><div className="h-full rounded-full bg-white" style={{ width: `${(done / (records.length || 1)) * 100}%` }} /></div>
              <p className="mt-1 text-sm text-white/80">{done} of {records.length} vaccines given</p>
            </div>
            <h2 className="text-xl font-extrabold">Vaccination history</h2>
            <div className="space-y-3 border-l-2 border-ink/10 pl-5">
              {records.map((r) => (
                <div key={r._id} className="relative flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white p-4">
                  <i className="absolute -left-[1.85rem] top-6 h-3 w-3 rounded-full" style={{ background: DOT[r.status] }} />
                  <div><p className="font-bold">{r.vaccineId.name}</p><p className="text-sm text-ink/60">{r.givenDate ? `Given ${fmt(r.givenDate)}` : `Due ${fmt(r.dueDate)}`}</p></div>
                  <StatusBadge status={r.status} />
                </div>))}
            </div>
          </section>);
      })}
    </div>
  );
}
