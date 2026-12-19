import jwt from 'jsonwebtoken';
import User from '../models/User.js';

function authenticate({ allowTemporary = false } = {}) {
  return async (req, res, next) => {
    const token = /^Bearer (\S+)$/i.exec(req.headers.authorization || '')?.[1];
    if (!token) return res.status(401).json({ success: false, message: 'Not logged in' });

    try {
      const { id } = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
      const user = await User.findById(id);
      if (!user?.isActive) {
        return res.status(401).json({ success: false, message: 'Account inactive' });
      }
      if (user.mustChangePassword && !allowTemporary) {
        return res.status(403).json({ success: false, message: 'Please change your temporary password first' });
      }
      req.user = user;
      return next();
    } catch (error) {
      if (error instanceof jwt.JsonWebTokenError) {
        return res.status(401).json({ success: false, message: 'Invalid or expired token' });
      }
      return next(error);
    }
  };
}

export const protect = authenticate();
// Only mount this middleware on the password update handler.
export const protectPasswordChange = authenticate({ allowTemporary: true });

export const allowRoles = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : res.status(403).json({ success: false, message: 'Access denied' });
