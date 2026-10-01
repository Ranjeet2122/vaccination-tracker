import mongoose from 'mongoose';
const s = new mongoose.Schema({
  name: { type: String, required: true }, loginId: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['admin', 'asha', 'parent'], required: true },
  phone: String, areaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Area' },
  parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Parent' },
  mustChangePassword: { type: Boolean, default: false }, isActive: { type: Boolean, default: true },
}, { timestamps: true });
export default mongoose.model('User', s);
