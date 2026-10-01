import jwt from 'jsonwebtoken';
import User from '../models/User.js';
// Verifies the Bearer token and attaches the user to req.user
export const protect = async (req, res, next) => {
  try {
    const token = (req.headers.authorization || '').split(' ')[1];
    if (!token) return res.status(401).json({ success: false, message: 'Not logged in' });
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(id);
    if (!user || !user.isActive) return res.status(401).json({ success: false, message: 'Account inactive' });
    // Users on a temporary password may only change it, nothing else
    if (user.mustChangePassword && !req.originalUrl.includes('/auth/change-password'))
      return res.status(403).json({ success: false, message: 'Please change your temporary password first' });
    req.user = user; next();
  } catch { res.status(401).json({ success: false, message: 'Invalid or expired token' }); }
};
export const allowRoles = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : res.status(403).json({ success: false, message: 'Access denied' });
// Data guard: ASHA -> her area only, Parent -> own parentId only
export const scopeFilter = (req) =>
  req.user.role === 'asha' ? { areaId: req.user.areaId } : req.user.role === 'parent' ? { parentId: req.user.parentId } : {};
