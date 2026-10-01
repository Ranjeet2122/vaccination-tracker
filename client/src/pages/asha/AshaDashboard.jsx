import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDashboard, fetchPriority } from '../../features/asha/ashaSlice';
import StatCard from '../../components/StatCard';
import DoseRow from '../../components/DoseRow';
export default function AshaDashboard() {
  const d = useDispatch(); const name = useSelector((s) => s.auth.user.name); const { dashboard: s, priority } = useSelector((x) => x.asha);
  const load = () => { d(fetchDashboard()); d(fetchPriority()); };
  useEffect(load, [d]);
  return (
    <div className="space-y-6">
      <div className="rounded-[2rem] bg-gradient-to-br from-teal to-plum p-8 text-white">
        <p className="text-white/80">Hello, {name}</p>
        <p className="mt-1 text-3xl font-extrabold tracking-tight">{s?.high ? `${s.high} children need a call today` : 'No urgent follow-ups today'}</p>
        <Link to="/asha/children" className="mt-4 inline-block rounded-full bg-white px-5 py-2 text-sm font-bold text-ink">Add a child</Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Children in your area" value={s?.children} icon="♡" color="var(--color-teal)" />
        <StatCard label="Due this week" value={s?.due} icon="◷" color="var(--color-due)" />
        <StatCard label="Pending" value={s?.pending} icon="!" color="var(--color-pend)" />
        <StatCard label="Missed" value={s?.missed} icon="✕" color="var(--color-miss)" />
      </div>
      <h2 className="text-xl font-extrabold">Follow up first</h2>
      {priority.length === 0 ? <p className="rounded-3xl bg-white p-8 text-center text-ink/60">No due, pending or missed doses. Great work!</p>
        : <div className="space-y-3">{priority.slice(0, 5).map((r) => <DoseRow key={r._id} rec={r} showChild onDone={load} />)}
          {priority.length > 5 && <Link to="/asha/priority" className="block text-center font-bold text-teal underline">See all {priority.length}</Link>}</div>}
    </div>
  );
}
