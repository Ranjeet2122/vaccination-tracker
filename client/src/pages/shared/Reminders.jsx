import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchNotifications, markAllRead } from '../../features/notifications/notificationSlice';
const COLOR = { reminder: '#c99400', missed: '#d9435b', followup: '#0e7c86' };
export default function Reminders() {
  const d = useDispatch(); const items = useSelector((s) => s.notifications.items); const unread = items.filter((n) => !n.isRead).length;
  useEffect(() => { d(fetchNotifications()); }, [d]);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold tracking-tight">Reminders</h1>
        {unread > 0 && <button onClick={() => d(markAllRead())} className="rounded-full border border-ink/15 bg-white px-5 py-2 text-sm font-semibold hover:bg-plum-soft">Mark all as read</button>}
      </div>
      {items.length === 0 ? <p className="rounded-3xl bg-white p-10 text-center text-ink/60">No reminders yet. You will see a message here when a dose is due.</p>
        : items.map((n) => (
          <div key={n._id} className={`flex gap-4 rounded-2xl bg-white p-4 ${n.isRead ? 'opacity-70' : ''}`}>
            <i className="mt-1.5 h-3 w-3 shrink-0 rounded-full" style={{ background: COLOR[n.type] }} />
            <div><p className="font-medium">{n.message}</p><p className="mt-1 text-xs text-ink/50">{new Date(n.sentAt).toLocaleString('en-IN')}</p></div>
          </div>))}
    </div>
  );
}
