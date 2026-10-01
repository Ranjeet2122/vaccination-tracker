import Child from '../models/Child.js';
import VaccinationRecord from '../models/VaccinationRecord.js';
import Notification from '../models/Notification.js';
import { analyzeChild } from '../services/aiAnalysis.service.js';
// A parent only ever sees children linked to her own parentId
export const myChildren = async (req, res, next) => {
  try {
    const children = await Child.find({ parentId: req.user.parentId, isActive: true }); const out = [];
    for (const c of children) {
      await analyzeChild(c._id);
      out.push({ child: c, records: await VaccinationRecord.find({ childId: c._id }).populate('vaccineId', 'name').sort('dueDate') });
    }
    res.json({ success: true, data: out });
  } catch (e) { next(e); }
};
// Used by both ASHA and parent: notifications addressed to the logged-in user
export const myNotifications = async (req, res, next) => {
  try { res.json({ success: true, data: await Notification.find({ toUserId: req.user._id }).sort('-sentAt').limit(50) }); } catch (e) { next(e); }
};
export const readAll = async (req, res, next) => {
  try { await Notification.updateMany({ toUserId: req.user._id, isRead: false }, { isRead: true }); res.json({ success: true }); } catch (e) { next(e); }
};
