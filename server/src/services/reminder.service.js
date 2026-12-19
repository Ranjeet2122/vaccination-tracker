import Child from '../models/Child.js';
import VaccinationRecord from '../models/VaccinationRecord.js';
import Notification from '../models/Notification.js';
import { analyzeAll } from './aiAnalysis.service.js';
const DAY = 86400000;
const fmt = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
// Message templates by parent language (have a native speaker review the Hindi and Marathi wording)
const T = {
  en: { due: (c, v, d) => `Your child ${c} is due for ${v} on ${d}. Please visit the nearest centre.`, late: (c, v, d) => `Your child ${c} was due for ${v} on ${d} and it is still pending. Please visit the nearest centre soon.` },
  hi: { due: (c, v, d) => `आपके बच्चे ${c} को ${v} का टीका ${d} को लगना है। कृपया नजदीकी केंद्र पर जाएं।`, late: (c, v, d) => `आपके बच्चे ${c} को ${v} का टीका ${d} को लगना था, जो अभी बाकी है। कृपया जल्द नजदीकी केंद्र पर जाएं।` },
  mr: { due: (c, v, d) => `तुमच्या बाळाला ${c} ला ${v} लस ${d} रोजी द्यायची आहे. कृपया जवळच्या केंद्रावर भेट द्या.`, late: (c, v, d) => `तुमच्या बाळाला ${c} ला ${v} लस ${d} रोजी द्यायची होती, ती अजून बाकी आहे. कृपया लवकर केंद्रावर भेट द्या.` },
};
export function reminderCutoff(records, now = Date.now()) {
  const days = records.some((record) => record.priority === 'high') ? 1 : 3;
  return new Date(now - days * DAY);
}

// The query supplies records in due-date order.
export function parentMessage(childName, language, records) {
  const names = records.map((record) => record.vaccineId.name).join(', ');
  const templates = Object.hasOwn(T, language) ? T[language] : T.en;
  const template = records.some((record) => record.status !== 'due') ? templates.late : templates.due;
  return template(childName, names, fmt(records[0].dueDate));
}

// Channel adapter: in-app works now. SMS / WhatsApp: connect a provider (e.g. Twilio) here using env keys.
export async function sendNotification(channel, payload) {
  if (channel === 'in-app') return Notification.create({ ...payload, channel });
  console.log(`[${channel}] provider not configured yet`);
}
// Refresh statuses, then notify parent + ASHA once per child (not per dose). High priority: daily, others: every 3 days.
export async function runReminders() {
  await analyzeAll(); let created = 0;
  for await (const child of Child.find({ isActive: true }).populate('parentId')) {
    const parent = child.parentId; if (!parent?.userId) continue;
    const recs = await VaccinationRecord.find({ childId: child._id, status: { $in: ['due', 'pending', 'missed'] } }).populate('vaccineId', 'name').sort('dueDate');
    if (!recs.length) continue;
    const since = reminderCutoff(recs);
    const recent = await Notification.exists({
      childId: child._id,
      toUserId: parent.userId,
      sentAt: { $gte: since },
    });
    if (recent) continue;

    await sendNotification('in-app', {
      toUserId: parent.userId,
      childId: child._id,
      type: recs.some((record) => record.status === 'missed') ? 'missed' : 'reminder',
      message: parentMessage(child.name, parent.language, recs),
    });
    const names = recs.map((record) => record.vaccineId.name).join(', ');
    await sendNotification('in-app', { toUserId: child.ashaId, childId: child._id, type: 'followup', message: `Follow up needed: ${child.name} (parent ${parent.name}, ${parent.phone}) – ${names}` });
    created += 2;
  }
  return created;
}
