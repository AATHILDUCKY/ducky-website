import test from 'node:test';
import assert from 'node:assert/strict';
import {
  guestSchema,
  messageSchema,
  cursorSchema,
  threadUpdateSchema,
  threadDeleteSchema,
} from '../lib/chat-validation';
import { contactSchema } from '../lib/contact-validation';
import { randomUUID } from 'node:crypto';
test('deleting a conversation requires the revision the owner reviewed', () => {
  assert.equal(threadDeleteSchema.safeParse({}).success, false);
  assert.equal(threadDeleteSchema.safeParse({ revision: 'invalid' }).success, false);
  assert.equal(
    threadDeleteSchema.safeParse({ revision: '2026-11-30 01:00:00.123456+00' }).success,
    true,
  );
});
test('guest chat normalizes identity and bounds messages and cursors', () => {
  assert.equal(
    guestSchema.parse({ name: ' Test Person ', email: 'TEST@example.com' }).email,
    'test@example.com',
  );
  assert.equal(guestSchema.safeParse({ name: 'a', email: 'wrong' }).success, false);
  assert.equal(
    messageSchema.safeParse({ content: 'Hello', submissionId: randomUUID() }).success,
    true,
  );
  for (const content of ['', ' ', 'x'.repeat(5001)])
    assert.equal(messageSchema.safeParse({ content, submissionId: randomUUID() }).success, false);
  assert.equal(cursorSchema.safeParse('9223372036854775808').success, false);
  assert.equal(cursorSchema.safeParse('-1').success, false);
  assert.equal(cursorSchema.safeParse('invalid').success, false);
  assert.equal(
    threadUpdateSchema.safeParse({
      state: 'queued',
      note: 'Discuss scope',
      revision: '2026-11-30 00:00:00+00',
    }).success,
    true,
  );
  assert.equal(
    threadUpdateSchema.safeParse({ state: 'deleted', note: '', revision: 'x' }).success,
    false,
  );
});
test('project enquiries preserve optional brief fields and reject unsafe reference links', () => {
  const base = {
    name: 'Client Name',
    email: 'client@example.com',
    subject: 'Website build',
    message: 'A detailed description of my project.',
  };
  const data = contactSchema.parse({
    ...base,
    project_type: 'Web development',
    budget: 'USD 1,000–2,000',
    timeline: 'Next month',
    reference_url: 'https://example.com/brief',
  });
  assert.equal(data.budget, 'USD 1,000–2,000');
  assert.equal(contactSchema.parse(base).project_type, '');
  for (const reference_url of [
    'javascript:alert(1)',
    'https://user:secret@example.com',
    '//example.com',
    'https://example.com/\ninvalid',
  ])
    assert.equal(contactSchema.safeParse({ ...base, reference_url }).success, false);
});
