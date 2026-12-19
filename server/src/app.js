import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import routes from './routes/index.js';
import errorHandler from './middleware/errorHandler.js';
import { protectPasswordChange } from './middleware/auth.js';
import { changePassword } from './controllers/auth.controller.js';
const app = express();
app.set('trust proxy', 1);
app.use(helmet()); app.use(cors({ origin: process.env.CLIENT_URL })); app.use(express.json()); app.use(morgan('dev'));
// Only failed logins count: 10 wrong attempts per 15 minutes per IP, then blocked
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, skipSuccessfulRequests: true, standardHeaders: true, legacyHeaders: false,
  message: { success: false, message: 'Too many failed logins. Please try again in 15 minutes.' } });
app.get('/api/health', (req, res) => res.json({ success: true, message: 'OK' }));
app.use('/api/auth/login', loginLimiter);
app.put('/api/auth/change-password', protectPasswordChange, changePassword);
app.use('/api', routes); app.use(errorHandler);
export default app;
