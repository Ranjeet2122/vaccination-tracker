import mongoose from 'mongoose';
import Child from '../models/Child.js';
import User from '../models/User.js';
import Area from '../models/Area.js';
import VaccinationRecord from '../models/VaccinationRecord.js';
const lookup = [{ $lookup: { from: Child.collection.name, localField: 'childId', foreignField: '_id', as: 'c' } }, { $unwind: '$c' }];
// Shared pipeline start: optional date range (on due date) and area filter
function base(q) {
  const m = {};
  if (q.from || q.to) m.dueDate = { ...(q.from && { $gte: new Date(q.from) }), ...(q.to && { $lte: new Date(q.to) }) };
  const s = [{ $match: m }, ...lookup];
  if (q.areaId) s.push({ $match: { 'c.areaId': new mongoose.Types.ObjectId(q.areaId) } });
  return s;
}
const tally = (rows, key) => { const o = {}; for (const r of rows) { const k = String(r._id[key]); o[k] = o[k] || {}; o[k][r._id.s] = r.n; } return o; };
const ok = (res, data) => res.json({ success: true, data });

export const status = async (req, res, next) => {
  try { const rows = await VaccinationRecord.aggregate([...base(req.query), { $group: { _id: '$status', n: { $sum: 1 } } }]); ok(res, Object.fromEntries(rows.map((r) => [r._id, r.n]))); } catch (e) { next(e); }
};
export const areaWise = async (req, res, next) => {
  try {
    const [rows, kids, areas] = await Promise.all([
      VaccinationRecord.aggregate([...base(req.query), { $group: { _id: { a: '$c.areaId', s: '$status' }, n: { $sum: 1 } } }]),
      Child.aggregate([{ $match: { isActive: true } }, { $group: { _id: '$areaId', n: { $sum: 1 } } }]),
      Area.find(req.query.areaId ? { _id: req.query.areaId } : {}),
    ]);
    const t = tally(rows, 'a'); const k = Object.fromEntries(kids.map((x) => [String(x._id), x.n]));
    ok(res, areas.map((a) => { const s = t[String(a._id)] || {}; const total = Object.values(s).reduce((x, y) => x + y, 0);
      return { area: a.name, children: k[String(a._id)] || 0, completed: s.completed || 0, due: s.due || 0, pending: s.pending || 0, missed: s.missed || 0, completedPct: total ? Math.round(((s.completed || 0) / total) * 100) : 0 }; }));
  } catch (e) { next(e); }
};
export const ashaWise = async (req, res, next) => {
  try {
    const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0);
    const [rows, kids, given, ashas] = await Promise.all([
      VaccinationRecord.aggregate([...base(req.query), { $group: { _id: { a: '$c.ashaId', s: '$status' }, n: { $sum: 1 } } }]),
      Child.aggregate([{ $match: { isActive: true } }, { $group: { _id: '$ashaId', n: { $sum: 1 } } }]),
      VaccinationRecord.aggregate([{ $match: { givenDate: { $gte: monthStart } } }, { $group: { _id: '$givenBy', n: { $sum: 1 } } }]),
      User.find({ role: 'asha', ...(req.query.areaId && { areaId: req.query.areaId }) }).populate('areaId', 'name'),
    ]);
    const t = tally(rows, 'a'); const k = Object.fromEntries(kids.map((x) => [String(x._id), x.n])); const g = Object.fromEntries(given.map((x) => [String(x._id), x.n]));
    ok(res, ashas.map((a) => ({ asha: a.name, loginId: a.loginId, area: a.areaId?.name || '–', children: k[String(a._id)] || 0, givenThisMonth: g[String(a._id)] || 0, missed: t[String(a._id)]?.missed || 0 })));
  } catch (e) { next(e); }
};
export const monthly = async (req, res, next) => {
  try {
    const start = new Date(); start.setMonth(start.getMonth() - 11, 1); start.setHours(0, 0, 0, 0);
    const stages = [{ $match: { givenDate: { $gte: start } } }];
    if (req.query.areaId) stages.push(...lookup, { $match: { 'c.areaId': new mongoose.Types.ObjectId(req.query.areaId) } });
    const rows = await VaccinationRecord.aggregate([...stages, { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$givenDate' } }, n: { $sum: 1 } } }]);
    const m = Object.fromEntries(rows.map((r) => [r._id, r.n]));
    ok(res, Array.from({ length: 12 }, (_, i) => { const d = new Date(start.getFullYear(), start.getMonth() + i, 1);
      return { month: d.toLocaleString('en-IN', { month: 'short', year: '2-digit' }), doses: m[`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`] || 0 }; }));
  } catch (e) { next(e); }
};
