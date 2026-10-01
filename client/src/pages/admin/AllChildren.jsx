import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllChildren, deleteItem } from '../../features/manage/manageSlice';
import ConfirmDialog from '../../components/ConfirmDialog';
export default function AllChildren() {
  const d = useDispatch(); const children = useSelector((s) => s.manage.children); const [del, setDel] = useState(null); const [q, setQ] = useState('');
  useEffect(() => { d(fetchAllChildren()); }, [d]);
  const shown = children.filter((c) => c.name.toLowerCase().includes(q.toLowerCase()));
  const confirm = async () => { await d(deleteItem({ kind: 'children', id: del._id })); setDel(null); d(fetchAllChildren()); };
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl font-extrabold tracking-tight">All children</h1>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search child name" className="rounded-2xl border border-ink/15 bg-white px-4 py-2.5 outline-none focus:border-teal" /></div>
      <div className="overflow-x-auto rounded-3xl bg-white">
        {shown.length === 0 ? <p className="p-10 text-center text-ink/60">No children found.</p> : (
          <table className="w-full text-left text-sm"><thead className="bg-canvas text-ink/60"><tr>{['Child', 'Born', 'Parent', 'Area', 'Actions'].map((h) => <th key={h} className="px-5 py-3 font-semibold">{h}</th>)}</tr></thead>
            <tbody>{shown.map((c) => (
              <tr key={c._id} className="border-t border-ink/5">
                <td className="px-5 py-4 font-semibold">{c.name}</td><td className="px-5 py-4">{new Date(c.dob).toLocaleDateString('en-IN')}</td><td className="px-5 py-4">{c.parentId?.name} ({c.parentId?.phone})</td><td className="px-5 py-4">{c.areaId?.name || '–'}</td>
                <td className="px-5 py-4"><button onClick={() => setDel(c)} className="rounded-full border border-miss/40 px-4 py-1.5 font-semibold text-miss hover:bg-miss/10">Delete</button></td>
              </tr>))}</tbody></table>)}
      </div>
      <ConfirmDialog open={!!del} title={`Delete ${del?.name}?`} text="All of this child's vaccination records and reminders are deleted too. This cannot be undone." onConfirm={confirm} onCancel={() => setDel(null)} />
    </div>
  );
}
