import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Area from '../models/Area.js';
import Parent from '../models/Parent.js';
import Child from '../models/Child.js';
import VaccinationRecord from '../models/VaccinationRecord.js';
import Notification from '../models/Notification.js';
// Removes only the data created by seedDemo.js (areas named "Demo Ward ...")
await mongoose.connect(process.env.MONGO_URI);
const areaIds = (await Area.find({ name: /^Demo Ward/ })).map((a) => a._id);
const kids = (await Child.find({ areaId: { $in: areaIds } })).map((c) => c._id);
const parents = await Parent.find({ areaId: { $in: areaIds } });
await VaccinationRecord.deleteMany({ childId: { $in: kids } }); await Notification.deleteMany({ childId: { $in: kids } });
await Child.deleteMany({ _id: { $in: kids } });
await User.deleteMany({ $or: [{ _id: { $in: parents.map((p) => p.userId) } }, { role: 'asha', areaId: { $in: areaIds } }] });
await Parent.deleteMany({ areaId: { $in: areaIds } }); await Area.deleteMany({ _id: { $in: areaIds } });
console.log('Demo data removed');
process.exit(0);
