import { StatusBadge } from '../../components/Badges';
import { useMyChildren, fmt, daysFrom } from './ParentDashboard';
export default function Upcoming() {
  const items = useMyChildren();
  if (!items) return <p className="text-ink/60">Loading…</p>;
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight">Upcoming doses</h1>
      {items.map(({ child, records }) => {
        const todo = records.filter((r) => r.status !== 'completed').slice(0, 12);
        return (
          <section key={child._id} className="space-y-3">
            <h2 className="text-xl font-extrabold">{child.name}</h2>
            {todo.length === 0 ? <p className="rounded-3xl bg-white p-8 text-center text-ink/60">No doses left. Well done!</p> : todo.map((r) => {
              const n = daysFrom(r.dueDate);
              return (
                <div key={r._id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white p-4">
                  <div><p className="font-bold">{r.vaccineId.name}</p><p className="text-sm text-ink/60">{fmt(r.dueDate)} · {n < 0 ? `${-n} days overdue` : n === 0 ? 'today' : `in ${n} days`}</p></div>
                  <StatusBadge status={r.status} />
                </div>);
            })}
          </section>);
      })}
    </div>
  );
}
