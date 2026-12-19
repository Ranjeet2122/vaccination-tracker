// The server independently enforces permissions on every protected endpoint.
export function redirectFor(user, requiredRole) {
  if (!user || !['admin', 'asha', 'parent'].includes(user.role)) return '/login';
  if (user.mustChangePassword) return '/change-password';
  return user.role === requiredRole ? null : '/' + user.role;
}
