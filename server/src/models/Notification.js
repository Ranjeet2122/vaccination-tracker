import mongoose from 'mongoose';
export default mongoose.model('Notification', new mongoose.Schema({
  toUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, childId: { type: mongoose.Schema.Types.ObjectId, ref: 'Child' },
  type: { type: String, enum: ['reminder', 'missed', 'followup'] }, message: String,
  channel: { type: String, default: 'in-app' }, isRead: { type: Boolean, default: false }, sentAt: { type: Date, default: Date.now },
}));
