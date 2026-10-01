import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import User from '../models/User.js';
import Parent from '../models/Parent.js';
import Child from '../models/Child.js';
import VaccinationRecord from '../models/VaccinationRecord.js';
import { analyzeChild, getPriorityList } from '../services/aiAnalysis.service.js';
const fail = (res, code, message) => res.status(code).json({ success: false, message });
const area = (req) => ({ areaId: req.user.areaId }); // every query is limited to this ASHA's area

export const dashboard = async (req, res, next) => {
  try {
    const ids = (await Child.find({ ...area(req), isActive: true }).select('_id')).map((c) => c._id);
    const [byStatus, high] = await Promise.all([
      VaccinationRecord.aggregate([{ $match: { childId: { $in: ids } } }, { $group: { _id: '$status', n: { $sum: 1 } } }]),
      VaccinationRecord.countDocuments({ childId: { $in: ids }, priority: 'high', status: { $in: ['due', 'pending', 'missed'] } }),
    ]);
    const s = Object.fromEntries(byStatus.map((x) => [x._id, x.n]));
    res.json({ success: true, data: { children: ids.length, due: s.due || 0, pending: s.pending || 0, missed: s.missed || 0, completed: s.completed || 0, high } });
  } catch (e) { next(e); }
};
export const priorityList = async (req, res, next) => {
  try { res.json({ success: true, data: await getPriorityList(req.user.areaId) }); } catch (e) { next(e); }
};
export const listParents = async (req, res, next) => {
  try { res.json({ success: true, data: await Parent.find(area(req)).sort('-createdAt') }); } catch (e) { next(e); }
};
// Adds a parent and creates her login (loginId = phone number, temporary password shown once)
export const createParent = async (req, res, next) => {
  try {
    const { name, phone, alternatePhone, address, language } = req.body;
    if (!name?.trim() || !phone?.trim()) return fail(res, 400, 'Name and phone are required');
    if (await User.findOne({ loginId: phone.trim() })) return fail(res, 400, 'A parent with this phone number already exists');
    const parent = await Parent.create({ name: name.trim(), phone: phone.trim(), alternatePhone, address, language, areaId: req.user.areaId, ashaId: req.user._id });
    const tempPassword = crypto.randomBytes(4).toString('hex');
    const user = await User.create({ name: parent.name, loginId: phone.trim(), phone: phone.trim(), role: 'parent', parentId: parent._id, mustChangePassword: true, passwordHash: await bcrypt.hash(tempPassword, 10) });
    parent.userId = user._id; await parent.save();
    res.status(201).json({ success: true, data: { name: parent.name, loginId: user.loginId, tempPassword } });
  } catch (e) { next(e); }
};
export const listChildren = async (req, res, next) => {
  try { res.json({ success: true, data: await Child.find({ ...area(req), isActive: true }).populate('parentId', 'name phone').sort('-createdAt') }); } catch (e) { next(e); }
};
export const createChild = async (req, res, next) => {
  try {
    const { name, dob, gender, parentId } = req.body;
    if (!name?.trim() || !dob || !parentId) return fail(res, 400, 'Child name, date of birth and parent are required');
    if (!(await Parent.findOne({ _id: parentId, ...area(req) }))) return fail(res, 404, 'Parent not found in your area');
    const child = await Child.create({ name: name.trim(), dob, gender, parentId, areaId: req.user.areaId, ashaId: req.user._id });
    await analyzeChild(child._id); // dose records are auto-created on save, now set status + priority
    res.status(201).json({ success: true, data: child });
  } catch (e) { next(e); }
};
export const childVaccinations = async (req, res, next) => {
  try {
    const child = await Child.findOne({ _id: req.params.id, ...area(req) }).populate('parentId', 'name phone');
    if (!child) return fail(res, 404, 'Child not found');
    await analyzeChild(child._id);
    const records = await VaccinationRecord.find({ childId: child._id }).populate('vaccineId', 'name').sort('dueDate');
    res.json({ success: true, data: { child, records } });
  } catch (e) { next(e); }
};
export const completeDose = async (req, res, next) => {
  try {
    const rec = await VaccinationRecord.findById(req.params.id).populate('childId', 'areaId');
    if (!rec || String(rec.childId.areaId) !== String(req.user.areaId)) return fail(res, 404, 'Dose not found');
    rec.givenDate = req.body.givenDate ? new Date(req.body.givenDate) : new Date();
    rec.batchNo = req.body.batchNo; rec.givenBy = req.user._id; rec.remarks = req.body.remarks;
    await rec.save(); await analyzeChild(rec.childId._id);
    res.json({ success: true, message: 'Dose marked as given' });
  } catch (e) { next(e); }
};
