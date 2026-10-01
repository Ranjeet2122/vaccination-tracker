import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import User from '../models/User.js';
await mongoose.connect(process.env.MONGO_URI);
const { ADMIN_LOGIN_ID: loginId, ADMIN_PASSWORD: pw } = process.env;
if (await User.findOne({ loginId })) console.log('Admin already exists');
else { await User.create({ name: 'System Admin', loginId, role: 'admin', passwordHash: await bcrypt.hash(pw, 10) }); console.log('Admin created:', loginId); }
process.exit(0);
