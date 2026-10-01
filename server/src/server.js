import 'dotenv/config';
import app from './app.js';
import connectDB from './config/db.js';
import { startDailyJob } from './jobs/dailyCheck.job.js';
await connectDB();
startDailyJob();
app.listen(process.env.PORT || 5000, () => console.log(`API running on port ${process.env.PORT || 5000}`));
