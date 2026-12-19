import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';
import User from '../src/models/User.js';

process.env.JWT_SECRET = randomBytes(32).toString('hex');
process.env.JWT_EXPIRES_IN = '5m';
let server;
let origin;

before(async () => {
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  origin = 'http://127.0.0.1:' + server.address().port + '/api';
});

after(() => server.close());

function request(path, { method = 'GET', body, token } = {}) {
  return fetch(origin + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: 'Bearer ' + token }),
    },
    body: JSON.stringify(body),
  });
}

function session(t, fields = {}) {
  const user = { _id: 'test-user', isActive: true, role: 'parent', ...fields };
  t.mock.method(User, 'findById', () => user);
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '5m' });
}

test('health endpoint responds without a database', async () => {
  const response = await request('/health');
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { success: true, message: 'OK' });
});

test('login rejects incomplete input before database access', async () => {
  const response = await request('/auth/login', { method: 'POST', body: { loginId: 'demo' } });
  assert.equal(response.status, 400);
});

test('login verifies the password and never returns the stored hash', async (t) => {
  const password = randomBytes(16).toString('hex');
  const account = {
    _id: 'demo', isActive: true, role: 'parent',
    passwordHash: await bcrypt.hash(password, 4),
  };
  t.mock.method(User, 'findOne', () => ({ select: async () => account }));
  const login = (value) => request('/auth/login', {
    method: 'POST', body: { loginId: 'demo', password: value },
  });
  assert.equal((await login('wrong')).status, 401);
  const response = await login(password);
  assert.equal(response.status, 200);
  const { data } = await response.json();
  assert.equal(jwt.verify(data.token, process.env.JWT_SECRET).id, account._id);
  assert.equal('passwordHash' in data.user, false);
});

test('missing and expired credentials return 401', async () => {
  const expired = jwt.sign({ id: 'demo' }, process.env.JWT_SECRET, { expiresIn: -1 });
  for (const token of [undefined, expired]) {
    assert.equal((await request('/admin/stats', { token })).status, 401);
  }
});

test('inactive accounts cannot access dashboards', async (t) => {
  const token = session(t, { isActive: false });
  assert.equal((await request('/admin/stats', { token })).status, 401);
});

test('parents cannot open admin reports', async (t) => {
  assert.equal((await request('/admin/stats', { token: session(t) })).status, 403);
});

test('temporary accounts can reach password validation only', async (t) => {
  const token = session(t, { role: 'admin', mustChangePassword: true });
  assert.equal((await request('/admin/stats', { token })).status, 403);
  const response = await request('/auth/change-password', { method: 'PUT', token, body: {} });
  assert.equal(response.status, 400);
  assert.match((await response.json()).message, /current password/i);
});
