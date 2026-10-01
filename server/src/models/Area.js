import mongoose from 'mongoose';
export default mongoose.model('Area', new mongoose.Schema({
  name: { type: String, required: true }, village: String, district: String, pincode: String,
  ashaId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, isActive: { type: Boolean, default: true },
}, { timestamps: true }));
