import { useEffect } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../features/auth/authSlice';
import { fetchNotifications } from '../features/notifications/notificationSlice';
const MENUS = {
  admin: [['Dashboard', '/admin', '▦'], ['ASHA workers', '/admin/asha', '☺'], ['Parents', '/admin/parents', '☻'], ['Children', '/admin/children', '♡'], ['Areas', '/admin/areas', '⌂'], ['Reports', '/admin/reports', '▤']],
  asha: [['Dashboard', '/asha', '▦'], ['Priority list', '/asha/priority', '!'], ['Parents', '/asha/parents', '☺'], ['Children', '/asha/children', '♡'], ['Reminders', '/asha/reminders', '✉']],
  parent: [['My child', '/parent', '♡'], ['Upcoming doses', '/parent/upcoming', '◷'], ['Reminders', '/parent/reminders', '✉']],
};
export default function Layout() {
  const user = useSelector((s) => s.auth.user); const dispatch = useDispatch();
  const unread = useSelector((s) => s.notifications.items.filter((n) => !n.isRead).length);
  useEffect(() => { if (user.role !== 'admin') dispatch(fetchNotifications()); }, [dispatch, user.role]);
  return (
    <div className="min-h-screen lg:flex">
      <aside className="bg-ink p-3 text-white lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:p-6">
        <div className="flex items-center gap-3 px-2 py-1 lg:mb-8">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-teal text-xl">✚</span>
          <span className="text-xl font-extrabold tracking-tight">ShotSure</span>
        </div>
        <nav className="mt-2 flex gap-1 overflow-x-auto lg:mt-0 lg:flex-col">
          {MENUS[user.role].map(([label, to, ic]) => (
            <NavLink key={to} to={to} end className={({ isActive }) =>
              `flex items-center gap-3 whitespace-nowrap rounded-2xl px-4 py-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-white ${isActive ? 'bg-white text-ink' : 'text-white/70 hover:bg-white/10'}`}>
              <span className="w-4 text-center">{ic}</span>{label}
              {label === 'Reminders' && unread > 0 && <span className="ml-auto rounded-full bg-miss px-2 py-0.5 text-xs font-bold text-white">{unread}</span>}
            </NavLink>))}
        </nav>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-between px-5 py-4 lg:px-10">
          <p className="text-sm text-ink/60">Signed in as <b className="text-ink">{user.name}</b> ({user.role})</p>
          <button onClick={() => dispatch(logout())} className="rounded-full bg-white px-5 py-2 text-sm font-semibold shadow-sm hover:bg-plum-soft">Log out</button>
        </header>
        <main className="px-5 pb-10 lg:px-10"><Outlet /></main>
      </div>
    </div>
  );
}
