import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { PieChart, Pie, Cell, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { fetchReports } from '../../features/reports/reportSlice';
import { fetchAreas } from '../../features/admin/adminSlice';
const COLORS = { completed: '#1f9d6b', upcoming: '#3b82f6', due: '#e0a800', pending: '#ec7a1c', missed: '#d9435b' };
const inp = 'rounded-2xl border border-ink/15 bg-white px-4 py-2.5 outline-none focus:border-teal focus:ring-4 focus:ring-teal/15';
// Builds a CSV in the browser and downloads it
function csv(name, rows) {
  if (!rows.length) return;
  const keys = Object.keys(rows[0]); const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const text = [keys.join(','), ...rows.map((r) => keys.map((k) => esc(r[k])).join(','))].join('\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' })); a.download = `${name}.csv`; a.click();
}
const Card = ({ title, onExport, children }) => (
  <section className="rounded-3xl bg-white p-6">
    <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-extrabold">{title}</h2>
      {onExport && <button onClick={onExport} className="rounded-full border border-ink/15 px-4 py-1.5 text-sm font-semibold hover:bg-plum-soft">Download CSV</button>}</div>{children}
  </section>
);
const Table = ({ cols, rows }) => (
  <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="text-ink/60"><tr>{cols.map(([, h]) => <th key={h} className="py-2 pr-4 font-semibold">{h}</th>)}</tr></thead>
    <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-ink/5">{cols.map(([k]) => <td key={k} className="py-3 pr-4">{r[k]}</td>)}</tr>)}</tbody></table></div>
);
export default function Reports() {
  const d = useDispatch(); const { data, loading } = useSelector((s) => s.reports); const areas = useSelector((s) => s.admin.areas);
  const [f, setF] = useState({ areaId: '', from: '', to: '' });
  useEffect(() => { d(fetchAreas()); }, [d]);
  useEffect(() => { d(fetchReports(f)); }, [d, f]);
  const pie = data ? Object.keys(COLORS).map((k) => ({ name: k, value: data.status[k] || 0 })) : [];
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight">Reports</h1>
      <div className="flex flex-wrap gap-3 rounded-3xl bg-white p-4">
        <select className={inp} value={f.areaId} onChange={(e) => setF({ ...f, areaId: e.target.value })} aria-label="Area"><option value="">All areas</option>{areas.map((a) => <option key={a._id} value={a._id}>{a.name}</option>)}</select>
        <label className="flex items-center gap-2 text-sm font-semibold">Due from<input type="date" className={inp} value={f.from} onChange={(e) => setF({ ...f, from: e.target.value })} /></label>
        <label className="flex items-center gap-2 text-sm font-semibold">to<input type="date" className={inp} value={f.to} onChange={(e) => setF({ ...f, to: e.target.value })} /></label>
        {(f.areaId || f.from || f.to) && <button onClick={() => setF({ areaId: '', from: '', to: '' })} className="text-sm font-bold text-teal underline">Clear filters</button>}
      </div>
      {!data ? <p className="text-ink/60">{loading ? 'Loading reports…' : 'No data'}</p> : (
        <div className={`grid gap-4 xl:grid-cols-2 ${loading ? 'opacity-60' : ''}`}>
          <Card title="Vaccination status" onExport={() => csv('status', pie.map((p) => ({ status: p.name, doses: p.value })))}>
            <div className="h-64"><ResponsiveContainer><PieChart><Pie data={pie} dataKey="value" innerRadius={55} outerRadius={90} paddingAngle={3}>{pie.map((p) => <Cell key={p.name} fill={COLORS[p.name]} />)}</Pie><Tooltip /><Legend /></PieChart></ResponsiveContainer></div>
          </Card>
          <Card title="Doses given per month" onExport={() => csv('monthly-progress', data.monthly)}>
            <div className="h-64"><ResponsiveContainer><LineChart data={data.monthly}><CartesianGrid vertical={false} stroke="#e5eeee" /><XAxis dataKey="month" tickLine={false} axisLine={false} /><YAxis allowDecimals={false} tickLine={false} axisLine={false} /><Tooltip />
              <Line type="monotone" dataKey="doses" stroke="#6d4bd8" strokeWidth={3} dot={{ r: 4 }} /></LineChart></ResponsiveContainer></div>
          </Card>
          <div className="xl:col-span-2"><Card title="Area-wise coverage" onExport={() => csv('area-wise', data.area)}>
            {data.area.length === 0 ? <p className="text-ink/60">No areas yet.</p> : <>
              <div className="h-64"><ResponsiveContainer><BarChart data={data.area}><CartesianGrid vertical={false} stroke="#e5eeee" /><XAxis dataKey="area" tickLine={false} axisLine={false} /><YAxis allowDecimals={false} tickLine={false} axisLine={false} /><Tooltip /><Legend />
                {['completed', 'due', 'pending', 'missed'].map((k) => <Bar key={k} dataKey={k} fill={COLORS[k]} radius={[6, 6, 0, 0]} />)}</BarChart></ResponsiveContainer></div>
              <Table cols={[['area', 'Area'], ['children', 'Children'], ['completedPct', 'Completed %'], ['due', 'Due'], ['pending', 'Pending'], ['missed', 'Missed']]} rows={data.area} /></>}
          </Card></div>
          <div className="xl:col-span-2"><Card title="ASHA-wise performance" onExport={() => csv('asha-wise', data.asha)}>
            {data.asha.length === 0 ? <p className="text-ink/60">No ASHA workers yet.</p> : <Table cols={[['asha', 'ASHA'], ['loginId', 'Login ID'], ['area', 'Area'], ['children', 'Children handled'], ['givenThisMonth', 'Doses given this month'], ['missed', 'Missed doses']]} rows={data.asha} />}
          </Card></div>
        </div>)}
    </div>
  );
}
