import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/auth/Login';
import ChangePassword from './pages/auth/ChangePassword';
import AshaList from './pages/admin/AshaList';
import AllParents from './pages/admin/AllParents';
import AllChildren from './pages/admin/AllChildren';
import AreaManage from './pages/admin/AreaManage';
import AshaDashboard from './pages/asha/AshaDashboard';
import PriorityList from './pages/asha/PriorityList';
import ParentList from './pages/asha/ParentList';
import ChildList from './pages/asha/ChildList';
import ChildDetail from './pages/asha/ChildDetail';
import ParentDashboard from './pages/parent/ParentDashboard';
import Upcoming from './pages/parent/Upcoming';
import RemindersPage from './pages/shared/Reminders';

const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const Reports = lazy(() => import('./pages/admin/Reports'));
const guard = (role) => <ProtectedRoute role={role}><Layout /></ProtectedRoute>;

export default function App() {
  return (
    <Suspense fallback={<p role="status">Loading dashboard...</p>}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/change-password" element={<ChangePassword />} />
        <Route path="/admin" element={guard('admin')}>
          <Route index element={<AdminDashboard />} />
          <Route path="asha" element={<AshaList />} />
          <Route path="parents" element={<AllParents />} />
          <Route path="children" element={<AllChildren />} />
          <Route path="areas" element={<AreaManage />} />
          <Route path="reports" element={<Reports />} />
        </Route>
        <Route path="/asha" element={guard('asha')}>
          <Route index element={<AshaDashboard />} />
          <Route path="priority" element={<PriorityList />} />
          <Route path="parents" element={<ParentList />} />
          <Route path="children" element={<ChildList />} />
          <Route path="children/:id" element={<ChildDetail />} />
          <Route path="reminders" element={<RemindersPage />} />
        </Route>
        <Route path="/parent" element={guard('parent')}>
          <Route index element={<ParentDashboard />} />
          <Route path="upcoming" element={<Upcoming />} />
          <Route path="reminders" element={<RemindersPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Suspense>
  );
}
