import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
export const login = async (req, res, next) => {
  try {
    const { loginId, password } = req.body ?? {};
    if (typeof loginId !== 'string' || !loginId.trim() || typeof password !== 'string' || !password) {
      return res.status(400).json({ success: false, message: 'Login ID and password are required' });
    }
    const user = await User.findOne({ loginId }).select('+passwordHash');
    if (!user || !user.isActive || !(await bcrypt.compare(password || '', user.passwordHash)))
      return res.status(401).json({ success: false, message: 'Wrong login ID or password' });
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });
    const { _id, name, role, areaId, parentId, mustChangePassword } = user;
    res.json({ success: true, data: { token, user: { id: _id, name, role, areaId, parentId, mustChangePassword } } });
  } catch (e) { next(e); }
};
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body ?? {};
    const bad = (message) => res.status(400).json({ success: false, message });
    if (typeof currentPassword !== 'string') return bad('Current password is required');
    if (typeof newPassword !== 'string' || newPassword.length < 8) return bad('New password must be at least 8 characters');
    const user = await User.findById(req.user._id).select('+passwordHash');
    if (!(await bcrypt.compare(currentPassword || '', user.passwordHash))) return bad('Current password is wrong');
    if (currentPassword === newPassword) return bad('Choose a password different from the current one');
    user.passwordHash = await bcrypt.hash(newPassword, 10); user.mustChangePassword = false; await user.save();
    res.json({ success: true, message: 'Password changed' });
  } catch (e) { next(e); }
};
