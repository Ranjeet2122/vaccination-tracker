import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPriority } from '../../features/asha/ashaSlice';
import DoseRow from '../../components/DoseRow';
export default function PriorityList() {
  const d = useDispatch(); const priority = useSelector((s) => s.asha.priority);
  const load = () => d(fetchPriority()); useEffect(() => { load(); }, [d]);
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-extrabold tracking-tight">Priority list</h1>
      <p className="text-ink/60">Highest priority first, then the oldest due date. Call the parent, then mark the dose once it is given.</p>
      {priority.length === 0 ? <p className="rounded-3xl bg-white p-10 text-center text-ink/60">No missed or pending doses. Great work!</p>
        : priority.map((r) => <DoseRow key={r._id} rec={r} showChild onDone={load} />)}
    </div>
  );
}
