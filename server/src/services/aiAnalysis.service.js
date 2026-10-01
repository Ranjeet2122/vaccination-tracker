import Child from '../models/Child.js';
import VaccinationRecord from '../models/VaccinationRecord.js';
import { CFG } from '../config/vaccine.config.js';
const DAY = 86400000;
// Status from due date: completed / upcoming / due / pending / missed
export function computeStatus(rec, vaccine, now = new Date()) {
  if (rec.givenDate) return 'completed';
  const late = Math.floor((now - rec.dueDate) / DAY); // positive = days late
  const grace = vaccine?.graceDays ?? CFG.defaultGraceDays;
  if (late < -CFG.dueWindowDays) return 'upcoming';
  if (late <= 0) return 'due';
  return late <= grace ? 'pending' : 'missed';
}
// Priority score (see CFG.weights)
export function scorePriority(status, vaccine, ageMonths, overdueCount) {
  if (status === 'completed' || status === 'upcoming') return 'normal';
  const w = CFG.weights; let s = w[status];
  if (ageMonths < CFG.infantMonths) s += w.infant;
  if (vaccine?.isMandatory) s += w.mandatory;
  if (overdueCount >= 2) s += w.multiOverdue;
  return s >= CFG.highScore ? 'high' : s >= CFG.mediumScore ? 'medium' : 'normal';
}
export async function analyzeChild(childId) {
  const child = await Child.findById(childId); if (!child) return;
  const recs = await VaccinationRecord.find({ childId }).populate('vaccineId'); if (!recs.length) return;
  const now = new Date(); const ageMonths = (now - child.dob) / (DAY * 30.44);
  const statuses = recs.map((r) => computeStatus(r, r.vaccineId, now));
  const overdue = statuses.filter((s) => s === 'pending' || s === 'missed').length;
  await VaccinationRecord.bulkWrite(recs.map((r, i) => ({ updateOne: { filter: { _id: r._id }, update: { status: statuses[i], priority: scorePriority(statuses[i], r.vaccineId, ageMonths, overdue) } } })));
}
export async function analyzeAll() {
  for await (const c of Child.find({ isActive: true }).select('_id')) await analyzeChild(c._id);
}
// High > Medium > Normal, then oldest due date first
export async function getPriorityList(areaId) {
  const ids = (await Child.find({ areaId, isActive: true }).select('_id')).map((c) => c._id);
  const recs = await VaccinationRecord.find({ childId: { $in: ids }, status: { $in: ['due', 'pending', 'missed'] } })
    .populate('vaccineId', 'name').populate({ path: 'childId', select: 'name dob', populate: { path: 'parentId', select: 'name phone' } });
  const rank = { high: 0, medium: 1, normal: 2 };
  return recs.sort((a, b) => rank[a.priority] - rank[b.priority] || a.dueDate - b.dueDate);
}
