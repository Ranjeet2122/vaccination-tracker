import mongoose from 'mongoose';
export default mongoose.model('VaccineSchedule', new mongoose.Schema({
  code: { type: String, unique: true }, name: String, ageDueDays: Number, graceDays: { type: Number, default: 30 },
  description: String, isMandatory: { type: Boolean, default: true }, order: Number,
}));
