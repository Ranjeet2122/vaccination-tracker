import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { redirectFor } from './routeAccess';

export default function ProtectedRoute({ role, children }) {
  const user = useSelector((state) => state.auth.user);
  const destination = redirectFor(user, role);
  return destination ? <Navigate to={destination} replace /> : children;
}
