import mongoose from 'mongoose';
const id = (ref) => ({ type: mongoose.Schema.Types.ObjectId, ref });
const s = new mongoose.Schema({
  childId: id('Child'), vaccineId: id('VaccineSchedule'), dueDate: Date, givenDate: Date,
  status: { type: String, enum: ['upcoming', 'due', 'pending', 'missed', 'completed'], default: 'upcoming' },
  priority: { type: String, enum: ['high', 'medium', 'normal'], default: 'normal' },
  batchNo: String, givenBy: id('User'), remarks: String,
}, { timestamps: true });
s.index({ childId: 1, status: 1 }); s.index({ dueDate: 1 });
export default mongoose.model('VaccinationRecord', s);
