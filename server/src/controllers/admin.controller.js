import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import User from '../models/User.js';
import Area from '../models/Area.js';
import Child from '../models/Child.js';
import VaccinationRecord from '../models/VaccinationRecord.js';
const fail = (res, code, message) => res.status(code).json({ success: false, message });

export const stats = async (req, res, next) => {
  try {
    const [ashas, areas, children, byStatus] = await Promise.all([
      User.countDocuments({ role: 'asha' }), Area.countDocuments(), Child.countDocuments({ isActive: true }),
      VaccinationRecord.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ]);
    res.json({ success: true, data: { ashas, areas, children, byStatus: Object.fromEntries(byStatus.map((s) => [s._id, s.count])) } });
  } catch (e) { next(e); }
};

export const listAreas = async (req, res, next) => {
  try { res.json({ success: true, data: await Area.find().populate('ashaId', 'name loginId').sort('-createdAt') }); } catch (e) { next(e); }
};
export const createArea = async (req, res, next) => {
  try {
    const { name, village, district, pincode } = req.body;
    if (!name?.trim()) return fail(res, 400, 'Area name is required');
    res.status(201).json({ success: true, data: await Area.create({ name: name.trim(), village, district, pincode }) });
  } catch (e) { next(e); }
};

export const listAsha = async (req, res, next) => {
  try { res.json({ success: true, data: await User.find({ role: 'asha' }).populate('areaId', 'name').sort('-createdAt') }); } catch (e) { next(e); }
};
// Registers an ASHA, auto-generates loginId (ASHA-0001...) and a one-time temporary password
export const createAsha = async (req, res, next) => {
  try {
    const { name, phone, areaId } = req.body;
    if (!name?.trim() || !areaId) return fail(res, 400, 'Name and area are required');
    const area = await Area.findById(areaId);
    if (!area) return fail(res, 404, 'Area not found');
    if (area.ashaId) return fail(res, 400, 'This area already has an ASHA worker');
    const last = await User.findOne({ role: 'asha' }).sort({ createdAt: -1 });
    const loginId = `ASHA-${String((last ? parseInt(last.loginId.split('-')[1], 10) : 0) + 1).padStart(4, '0')}`;
    const tempPassword = crypto.randomBytes(5).toString('base64url');
    const user = await User.create({ name: name.trim(), phone, loginId, role: 'asha', areaId, mustChangePassword: true, passwordHash: await bcrypt.hash(tempPassword, 10) });
    area.ashaId = user._id; await area.save();
    res.status(201).json({ success: true, message: 'Save the password now, it is shown only once', data: { name: user.name, loginId, tempPassword, area: area.name } });
  } catch (e) { next(e); }
};
export const toggleAsha = async (req, res, next) => {
  try {
    const u = await User.findOne({ _id: req.params.id, role: 'asha' });
    if (!u) return fail(res, 404, 'ASHA not found');
    u.isActive = !u.isActive; await u.save();
    res.json({ success: true, data: { id: u._id, isActive: u.isActive } });
  } catch (e) { next(e); }
};
