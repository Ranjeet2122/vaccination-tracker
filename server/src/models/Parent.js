import mongoose from 'mongoose';
const id = (ref) => ({ type: mongoose.Schema.Types.ObjectId, ref });
export default mongoose.model('Parent', new mongoose.Schema({
  name: { type: String, required: true }, phone: { type: String, required: true }, alternatePhone: String, address: String,
  areaId: id('Area'), ashaId: id('User'), userId: id('User'), language: { type: String, enum: ['mr', 'hi', 'en'], default: 'en' },
}, { timestamps: true }));
