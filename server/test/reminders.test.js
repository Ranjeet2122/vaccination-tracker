import test from 'node:test';
import assert from 'node:assert/strict';
import { reminderCutoff, parentMessage } from '../src/services/reminder.service.js';

const now = new Date('2026-05-12T08:00:00Z');
const item = { status: 'due', dueDate: now, vaccineId: { name: 'Demo A' } };

test('standard reminders look back three days', () => {
  assert.equal(reminderCutoff([item], now).toISOString(), '2026-05-09T08:00:00.000Z');
});

test('one high priority record shortens the entire group window', () => {
  const group = [item, { ...item, priority: 'high' }];
  assert.equal(reminderCutoff(group, now).toISOString(), '2026-05-11T08:00:00.000Z');
});

test('one message lists all names and uses the fallback language', () => {
  const group = [item, { ...item, vaccineId: { name: 'Demo B' } }];
  const message = parentMessage('Sam', 'unknown', group);
  assert.match(message, /Sam is due for Demo A, Demo B/);
  assert.equal(message, parentMessage('Sam', 'en', group));
});

test('Hindi and Marathi templates include the child and item names', () => {
  const messages = ['hi', 'mr'].map((lang) => parentMessage('Sam', lang, [item]));
  for (const message of messages) assert.match(message, /Sam.*Demo A/);
  assert.notEqual(messages[0], messages[1]);
  assert.ok(messages.every((message) => /[\u0900-\u097f]/.test(message)));
});

test('pending records select the follow-up wording', () => {
  assert.match(parentMessage('Sam', 'en', [{ ...item, status: 'pending' }]), /still pending/);
});
