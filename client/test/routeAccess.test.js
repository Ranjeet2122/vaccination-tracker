import test from 'node:test';
import assert from 'node:assert/strict';
import { redirectFor } from '../src/components/routeAccess.js';

test('missing or unsupported identities return to login', () => {
  for (const user of [null, {}, { role: 'unknown' }]) {
    assert.equal(redirectFor(user, 'parent'), '/login');
  }
});

test('temporary password takes precedence over dashboard selection', () => {
  assert.equal(redirectFor({ role: 'asha', mustChangePassword: true }, 'admin'), '/change-password');
});

const roles = ['admin', 'asha', 'parent'];
for (const role of roles) {
  test(role + ' opens only its own dashboard', () => {
    for (const target of roles) {
      assert.equal(redirectFor({ role }, target), role === target ? null : '/' + role);
    }
  });
}
