import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { once } from 'node:events';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Notification from '../src/models/Notification.js';

test('password rotation and notification ownership persist across logins', async (t) => {
  // Never reuse the application database or credentials.
  const dbName = 'shotsure_test_' + randomUUID().replaceAll('-', '');
  await mongoose.connect('mongodb://127.0.0.1:27017/' + dbName);
  const server = app.listen(0, '127.0.0.1');
  t.after(async () => {
    server.close();
    try {
      if (mongoose.connection.name === dbName) await mongoose.connection.dropDatabase();
    } finally {
      await mongoose.disconnect();
    }
  });
  await once(server, 'listening');
  process.env.JWT_SECRET = randomBytes(32).toString('hex');
  process.env.JWT_EXPIRES_IN = '5m';
  const origin = 'http://127.0.0.1:' + server.address().port + '/api';
  const currentPassword = randomBytes(16).toString('hex');
  const newPassword = randomBytes(16).toString('hex');
  const user = await User.create({
    loginId: 'synthetic-parent',
    name: 'Test Parent',
    role: 'parent',
    mustChangePassword: true,
    passwordHash: await bcrypt.hash(currentPassword, 4),
  });
  const [own, other] = await Notification.create([
    { toUserId: user._id, message: 'My reminder' },
    { toUserId: new mongoose.Types.ObjectId(), message: 'Another reminder' },
  ]);

  function login(password) {
    return fetch(origin + '/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ loginId: user.loginId, password }),
    });
  }

  const first = await login(currentPassword);
  assert.equal(first.status, 200);
  const temporary = (await first.json()).data.token;
  const headers = { Authorization: 'Bearer ' + temporary, 'Content-Type': 'application/json' };
  assert.equal((await fetch(origin + '/notifications', { headers })).status, 403);
  const change = await fetch(origin + '/auth/change-password', {
    method: 'PUT', headers, body: JSON.stringify({ currentPassword, newPassword }),
  });
  assert.equal(change.status, 200);
  assert.equal((await login(currentPassword)).status, 401);
  const second = await login(newPassword);
  assert.equal(second.status, 200);
  const { data } = await second.json();
  assert.equal(data.user.mustChangePassword, false);
  headers.Authorization = 'Bearer ' + data.token;
  const inbox = await fetch(origin + '/notifications', { headers });
  assert.equal(inbox.status, 200);
  assert.deepEqual((await inbox.json()).data.map((item) => item._id), [own.id]);
  const read = await fetch(origin + '/notifications/read', { method: 'PUT', headers });
  assert.equal(read.status, 200);
  assert.equal((await Notification.findById(own.id)).isRead, true);
  assert.equal((await Notification.findById(other.id)).isRead, false);
});
