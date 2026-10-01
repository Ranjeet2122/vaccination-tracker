import 'dotenv/config';
import mongoose from 'mongoose';
import { runReminders } from '../services/reminder.service.js';
await mongoose.connect(process.env.MONGO_URI);
console.log('Notifications created:', await runReminders());
process.exit(0);
