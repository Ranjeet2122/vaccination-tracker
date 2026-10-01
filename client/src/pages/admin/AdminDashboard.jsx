import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { fetchStats } from '../../features/dashboard/dashboardSlice';
import StatCard from '../../components/StatCard';
const COLORS = { completed: '#1f9d6b', upcoming: '#3b82f6', due: '#e0a800', pending: '#ec7a1c', missed: '#d9435b' };
// Shown until real data exists, so the layout is always visible
const DEMO = { ashas: 12, areas: 8, children: 640, byStatus: { completed: 1820, upcoming: 940, due: 120, pending: 85, missed: 46 } };
export default function AdminDashboard() {
  const dispatch = useDispatch(); const stats = useSelector((s) => s.dashboard.stats);
  useEffect(() => { dispatch(fetchStats()); }, [dispatch]);
  const d = stats && stats.children ? stats : DEMO; const b = d.byStatus;
  const pie = Object.keys(COLORS).map((k) => ({ name: k, value: b[k] || 0 }));
  const total = pie.reduce((a, x) => a + x.value, 0) || 1;
  const coverage = Math.round(((b.completed || 0) / total) * 100);
  return (
    <div className="space-y-6">
      <div className="rounded-[2rem] bg-gradient-to-br from-teal to-plum p-8 text-white lg:p-10">
        <p className="text-white/80">Overall coverage</p>
        <p className="mt-1 text-6xl font-extrabold tracking-tight">{coverage}%</p>
        <p className="mt-2 max-w-md text-white/80">{b.missed || 0} doses are missed and {b.pending || 0} are pending. Open the ASHA-wise report to see where follow-up is needed.</p>
        {d === DEMO && <p className="mt-4 inline-block rounded-full bg-white/20 px-3 py-1 text-xs">Sample numbers – add real data to replace them</p>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="ASHA workers" value={d.ashas} icon="☺" color="var(--color-teal)" />
        <StatCard label="Areas" value={d.areas} icon="⌂" color="var(--color-plum)" />
        <StatCard label="Children" value={d.children} icon="♡" color="var(--color-ok)" />
        <StatCard label="Missed doses" value={b.missed} icon="!" color="var(--color-miss)" hint={`${b.due || 0} due this week`} />
      </div>
      <div className="grid gap-4 xl:grid-cols-5">
        <div className="rounded-3xl bg-white p-6 xl:col-span-2">
          <h3 className="font-bold">Dose status</h3>
          <div className="h-64"><ResponsiveContainer><PieChart><Pie data={pie} dataKey="value" innerRadius={60} outerRadius={95} paddingAngle={3}>{pie.map((p) => <Cell key={p.name} fill={COLORS[p.name]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div>
          <div className="flex flex-wrap gap-3 text-xs font-semibold">{pie.map((p) => <span key={p.name} className="flex items-center gap-1.5 capitalize"><i className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[p.name] }} />{p.name}</span>)}</div>
        </div>
        <div className="rounded-3xl bg-white p-6 xl:col-span-3">
          <h3 className="font-bold">Doses by status</h3>
          <div className="h-72"><ResponsiveContainer><BarChart data={pie}><CartesianGrid vertical={false} stroke="#e5eeee" /><XAxis dataKey="name" tickLine={false} axisLine={false} /><YAxis tickLine={false} axisLine={false} /><Tooltip cursor={{ fill: '#f3f7f7' }} />
            <Bar dataKey="value" radius={[10, 10, 0, 0]}>{pie.map((p) => <Cell key={p.name} fill={COLORS[p.name]} />)}</Bar></BarChart></ResponsiveContainer></div>
        </div>
      </div>
    </div>
  );
}
