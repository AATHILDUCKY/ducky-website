import test from 'node:test';
import assert from 'node:assert/strict';
import { adminCredentialsMatch, adminCredentialVersion } from '../lib/admin-credentials';
const config = {
  ADMIN_USERNAME: 'test-owner',
  ADMIN_PASSWORD: 'example-password-for-unit-test',
  SESSION_SECRET: 'test-secret-at-least-thirty-two-characters',
};
test('website and desktop use runtime admin credentials with exact matching', () => {
  assert.equal(adminCredentialsMatch('test-owner', config.ADMIN_PASSWORD, config), true);
  assert.equal(adminCredentialsMatch('test-owner', 'incorrect', config), false);
  assert.equal(adminCredentialsMatch('TEST-OWNER', config.ADMIN_PASSWORD, config), false);
  assert.equal(adminCredentialsMatch('test-owner', config.ADMIN_PASSWORD, {}), false);
  assert.equal(adminCredentialsMatch('test-owner', 'x'.repeat(501), config), false);
  assert.notEqual(
    adminCredentialVersion(config),
    adminCredentialVersion({ ...config, ADMIN_PASSWORD: 'changed' }),
  );
});
