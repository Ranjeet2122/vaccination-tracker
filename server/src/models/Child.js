import mongoose from 'mongoose';
import VaccineSchedule from './VaccineSchedule.js';
import VaccinationRecord from './VaccinationRecord.js';
const id = (ref) => ({ type: mongoose.Schema.Types.ObjectId, ref });
const s = new mongoose.Schema({
  name: { type: String, required: true }, dob: { type: Date, required: true }, gender: String, birthWeight: Number,
  parentId: id('Parent'), areaId: { ...id('Area'), index: true }, ashaId: id('User'), aadhaarOrMotherChildId: String,
  isActive: { type: Boolean, default: true },
}, { timestamps: true });
// Auto-create one dose record per vaccine when a child is registered
s.post('save', async function (doc) {
  if (await VaccinationRecord.exists({ childId: doc._id })) return;
  const vaccines = await VaccineSchedule.find().sort('order');
  await VaccinationRecord.insertMany(vaccines.map((v) => ({
    childId: doc._id, vaccineId: v._id, dueDate: new Date(doc.dob.getTime() + v.ageDueDays * 86400000),
  })));
});
export default mongoose.model('Child', s);
