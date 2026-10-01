import cron from 'node-cron';
import { runReminders } from '../services/reminder.service.js';
// Every day at 08:00 India time
export const startDailyJob = () => cron.schedule('0 8 * * *', async () => {
  try { console.log('Daily reminders created:', await runReminders()); } catch (e) { console.error('Daily job failed:', e.message); }
}, { timezone: 'Asia/Kolkata' });
