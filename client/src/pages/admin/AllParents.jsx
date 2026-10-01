import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllParents, resetPassword, deleteItem, clearCredentials } from '../../features/manage/manageSlice';
import ConfirmDialog from '../../components/ConfirmDialog';
import CredentialsCard from '../../components/CredentialsCard';
export default function AllParents() {
  const d = useDispatch(); const { parents, credentials } = useSelector((s) => s.manage); const [del, setDel] = useState(null); const [q, setQ] = useState('');
  useEffect(() => { d(clearCredentials()); d(fetchAllParents()); }, [d]);
  const shown = parents.filter((p) => `${p.name} ${p.phone}`.toLowerCase().includes(q.toLowerCase()));
  const confirm = async () => { await d(deleteItem({ kind: 'parents', id: del._id })); setDel(null); d(fetchAllParents()); };
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl font-extrabold tracking-tight">All parents</h1>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or phone" className="rounded-2xl border border-ink/15 bg-white px-4 py-2.5 outline-none focus:border-teal" /></div>
      <CredentialsCard data={credentials} onClose={() => d(clearCredentials())} />
      <div className="overflow-x-auto rounded-3xl bg-white">
        {shown.length === 0 ? <p className="p-10 text-center text-ink/60">No parents found.</p> : (
          <table className="w-full text-left text-sm"><thead className="bg-canvas text-ink/60"><tr>{['Name', 'Phone (login ID)', 'Area', 'ASHA', 'Children', 'Actions'].map((h) => <th key={h} className="px-5 py-3 font-semibold">{h}</th>)}</tr></thead>
            <tbody>{shown.map((p) => (
              <tr key={p._id} className="border-t border-ink/5">
                <td className="px-5 py-4 font-semibold">{p.name}</td><td className="px-5 py-4 font-mono">{p.phone}</td><td className="px-5 py-4">{p.areaId?.name || '–'}</td><td className="px-5 py-4">{p.ashaId?.name || '–'}</td><td className="px-5 py-4">{p.childCount}</td>
                <td className="flex flex-wrap gap-2 px-5 py-4">
                  {p.userId && <button onClick={() => d(resetPassword(p.userId))} className="rounded-full border border-ink/15 px-4 py-1.5 font-semibold hover:bg-plum-soft">Reset password</button>}
                  <button onClick={() => setDel(p)} className="rounded-full border border-miss/40 px-4 py-1.5 font-semibold text-miss hover:bg-miss/10">Delete</button>
                </td>
              </tr>))}</tbody></table>)}
      </div>
      <ConfirmDialog open={!!del} title={`Delete ${del?.name}?`} text={`This also deletes her ${del?.childCount} child(ren), all their vaccination records and her login. This cannot be undone.`} onConfirm={confirm} onCancel={() => setDel(null)} />
    </div>
  );
}
