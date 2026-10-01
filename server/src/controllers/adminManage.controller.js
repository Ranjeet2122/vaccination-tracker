import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import User from '../models/User.js';
import Area from '../models/Area.js';
import Parent from '../models/Parent.js';
import Child from '../models/Child.js';
import VaccinationRecord from '../models/VaccinationRecord.js';
import Notification from '../models/Notification.js';
const fail = (res, code, message) => res.status(code).json({ success: false, message });

// Removes children plus everything attached to them
async function removeChildren(filter) {
  const ids = (await Child.find(filter).select('_id')).map((c) => c._id);
  await VaccinationRecord.deleteMany({ childId: { $in: ids } });
  await Notification.deleteMany({ childId: { $in: ids } });
  await Child.deleteMany({ _id: { $in: ids } });
  return ids.length;
}
export const listParents = async (req, res, next) => {
  try {
    const [parents, counts] = await Promise.all([
      Parent.find().populate('areaId', 'name').populate('ashaId', 'name').sort('-createdAt').lean(),
      Child.aggregate([{ $group: { _id: '$parentId', n: { $sum: 1 } } }]),
    ]);
    const m = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
    res.json({ success: true, data: parents.map((p) => ({ ...p, childCount: m[String(p._id)] || 0 })) });
  } catch (e) { next(e); }
};
export const listChildren = async (req, res, next) => {
  try { res.json({ success: true, data: await Child.find().populate('parentId', 'name phone').populate('areaId', 'name').sort('-createdAt') }); } catch (e) { next(e); }
};
// Admin cannot read passwords (only hashes are stored). This creates a new one-time temporary password instead.
export const resetPassword = async (req, res, next) => {
  try {
    const u = await User.findById(req.params.id);
    if (!u || u.role === 'admin') return fail(res, 404, 'User not found');
    const tempPassword = crypto.randomBytes(5).toString('base64url');
    u.passwordHash = await bcrypt.hash(tempPassword, 10); u.mustChangePassword = true; await u.save();
    res.json({ success: true, data: { name: u.name, loginId: u.loginId, tempPassword } });
  } catch (e) { next(e); }
};
export const deleteChild = async (req, res, next) => {
  try { if (!(await removeChildren({ _id: req.params.id }))) return fail(res, 404, 'Child not found'); res.json({ success: true, message: 'Child deleted' }); } catch (e) { next(e); }
};
export const deleteParent = async (req, res, next) => {
  try {
    const p = await Parent.findById(req.params.id); if (!p) return fail(res, 404, 'Parent not found');
    await removeChildren({ parentId: p._id });
    if (p.userId) { await Notification.deleteMany({ toUserId: p.userId }); await User.deleteOne({ _id: p.userId }); }
    await Parent.deleteOne({ _id: p._id });
    res.json({ success: true, message: 'Parent and children deleted' });
  } catch (e) { next(e); }
};
// An ASHA can only be deleted once her area has no parents or children, so no data is left without an owner
export const deleteAsha = async (req, res, next) => {
  try {
    const u = await User.findOne({ _id: req.params.id, role: 'asha' }); if (!u) return fail(res, 404, 'ASHA not found');
    const [np, nc] = await Promise.all([Parent.countDocuments({ areaId: u.areaId }), Child.countDocuments({ areaId: u.areaId })]);
    if (np || nc) return fail(res, 400, `Her area still has ${np} parents and ${nc} children. Delete them first, or deactivate her instead.`);
    await Area.updateMany({ ashaId: u._id }, { $unset: { ashaId: 1 } });
    await Notification.deleteMany({ toUserId: u._id }); await User.deleteOne({ _id: u._id });
    res.json({ success: true, message: 'ASHA deleted. Her area can be given a new ASHA.' });
  } catch (e) { next(e); }
};
