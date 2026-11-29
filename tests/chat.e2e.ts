import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import pg from 'pg';
const db = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
test.afterAll(() => db.end());
test('deleting a conversation clears the guest cache and lets the same browser start again', async ({
  browser,
  request,
  baseURL,
}) => {
  const context = await browser.newContext({ baseURL });
  const email = `deleted-chat-${randomUUID()}@example.com`;
  let token = '';
  try {
    const page = await context.newPage();
    await page.goto('/chat');
    await page.getByLabel('Your name', { exact: true }).fill('Deletion recovery QA');
    await page.getByLabel('Email address', { exact: true }).fill(email);
    await page.getByRole('button', { name: 'Start conversation', exact: true }).click();
    await expect(page.locator('.chat-session-row')).toBeVisible();
    const state = await (await context.request.get('/api/chat/session')).json();
    const id = state.threads[0].id;
    await page.getByLabel('Your message', { exact: true }).fill('Temporary project message.');
    await page.getByRole('button', { name: 'Send chat message' }).click();
    await expect(page.locator('.chat-bubble-visitor')).toContainText('Temporary project');
    const login = await request.post('/api/desk/session', {
      data: { username: process.env.ADMIN_USERNAME, password: process.env.ADMIN_PASSWORD },
    });
    expect(login.status()).toBe(200);
    token = (await login.json()).token;
    const headers = { Authorization: 'Bearer ' + token };
    const detail = await (await request.get('/api/desk/threads/' + id, { headers })).json();
    expect(
      (
        await request.delete('/api/desk/threads/' + id, {
          headers,
          data: { revision: detail.thread.revision },
        })
      ).status(),
    ).toBe(200);
    await expect(page.getByRole('button', { name: 'Start conversation', exact: true })).toBeVisible(
      { timeout: 20000 },
    );
    expect(
      await page.evaluate((threadId) => sessionStorage.getItem('ducky-chat-cache:' + threadId), id),
    ).toBeNull();
    await expect(page.getByLabel('Email address', { exact: true })).toHaveValue(email);
    await page.getByRole('button', { name: 'Start conversation', exact: true }).click();
    await expect(page.locator('.chat-session-row')).toBeVisible();
    const next = await (await context.request.get('/api/chat/session')).json();
    expect(next.threads).toHaveLength(1);
    expect(next.threads[0].id).not.toBe(id);
  } finally {
    if (token)
      await request.delete('/api/desk/session', { headers: { Authorization: 'Bearer ' + token } });
    await db.query('DELETE FROM client_threads WHERE email=$1', [email]);
    await db.query('DELETE FROM chat_visitors WHERE email=$1', [email]);
    await context.close();
  }
});
test('guest chat persists privately, desktop replies and queue work, and acknowledgement preserves newer alerts', async ({
  browser,
  request,
  baseURL,
}) => {
  const guest = await browser.newContext({ baseURL });
  const other = await browser.newContext({ baseURL });
  const unique = randomUUID();
  let threadId = '',
    contactId = '',
    token = '';
  try {
    const page = await guest.newPage();
    await page.goto('/');
    await page.getByRole('link', { name: 'Chat with Aathil', exact: true }).click();
    await page.getByLabel('Your name', { exact: true }).fill('QA Chat ' + unique);
    await page.getByLabel('Email address', { exact: true }).fill(unique + '@example.com');
    await page.getByRole('button', { name: 'Start conversation', exact: true }).click();
    await expect(page.locator('.chat-session-row')).toContainText('QA Chat');
    const state = await (await guest.request.get('/api/chat/session')).json();
    threadId = state.threads[0].id;
    await page
      .getByLabel('Your message', { exact: true })
      .fill('I need a website and an AI agent.');
    await page.getByRole('button', { name: 'Send chat message' }).click();
    await expect(page.locator('.chat-bubble-visitor')).toContainText('I need a website');
    await page.reload();
    await expect(page.locator('.chat-bubble-visitor')).toContainText('I need a website');
    expect((await other.request.get(`/api/chat/threads/${threadId}/messages`)).status()).toBe(401);
    expect((await request.get('/api/desk/threads')).status()).toBe(401);
    const login = await request.post('/api/desk/session', {
      data: { username: process.env.ADMIN_USERNAME, password: process.env.ADMIN_PASSWORD },
    });
    expect(login.status()).toBe(200);
    token = (await login.json()).token;
    const headers = { Authorization: 'Bearer ' + token };
    const detail = await (await request.get('/api/desk/threads/' + threadId, { headers })).json();
    expect(detail.messages.at(-1).content).toContain('AI agent');
    const second = { content: 'My timeline is next month.', submissionId: randomUUID() };
    const origin = new URL(baseURL!).origin;
    expect(
      (
        await guest.request.post(`/api/chat/threads/${threadId}/messages`, {
          headers: { origin },
          data: second,
        })
      ).status(),
    ).toBe(201);
    expect(
      (
        await guest.request.post(`/api/chat/threads/${threadId}/messages`, {
          headers: { origin },
          data: second,
        })
      ).status(),
    ).toBe(201);
    expect(
      (
        await request.post('/api/desk/threads/' + threadId + '/read', {
          headers,
          data: {
            throughAlertId: detail.throughAlertId,
            throughMessageId: detail.throughMessageId,
          },
        })
      ).status(),
    ).toBe(200);
    const inbox = await (await request.get('/api/desk/threads', { headers })).json();
    expect(inbox.alerts.find((a: { thread_id: string }) => a.thread_id === threadId).count).toBe(1);
    const fresh = await (await request.get('/api/desk/threads/' + threadId, { headers })).json();
    const patch = await request.patch('/api/desk/threads/' + threadId, {
      headers,
      data: { state: 'queued', note: 'Private scope note', revision: fresh.thread.revision },
    });
    expect(patch.status()).toBe(200);
    const reply = await request.post('/api/desk/threads/' + threadId + '/messages', {
      headers,
      data: { content: 'Thanks. Let’s define the scope together.', submissionId: randomUUID() },
    });
    expect(reply.status()).toBe(201);
    const publicMessages = await guest.request.get(`/api/chat/threads/${threadId}/messages`);
    const payload = await publicMessages.json();
    expect(JSON.stringify(payload)).not.toContain('Private scope note');
    expect(payload.messages.at(-1).sender).toBe('admin');
    expect(publicMessages.headers()['cache-control']).toContain('no-store');
    await expect(page.locator('.chat-bubble-admin')).toContainText('define the scope', {
      timeout: 12000,
    });
    expect(
      (
        await guest.request.post(`/api/chat/threads/${threadId}/messages`, {
          headers: { origin: 'https://evil.example' },
          data: second,
        })
      ).status(),
    ).toBe(403);
    const otherSession = await other.request.post('/api/chat/session', {
      headers: { origin },
      data: { name: 'QA Other ' + unique, email: unique + '@example.com' },
    });
    expect(otherSession.status()).toBe(201);
    expect((await other.request.get(`/api/chat/threads/${threadId}/messages`)).status()).toBe(404);
    await page.goto('/contact');
    await page.getByLabel('Your name', { exact: true }).fill('QA Project ' + unique);
    await page.getByLabel('Email address', { exact: true }).fill(unique + '@example.com');
    await page.getByLabel('Subject', { exact: true }).fill('QA project brief ' + unique);
    await page
      .getByLabel('Message', { exact: true })
      .fill('I want a secure website with clear project milestones.');
    await page.getByLabel('What do you need?', { exact: true }).selectOption('Web development');
    await page.getByLabel('Budget range', { exact: true }).fill('USD 1,000–2,000');
    await page.getByLabel('Timeline', { exact: true }).fill('Next month');
    await page.getByRole('button', { name: 'Send message', exact: true }).click();
    await expect(page.locator('.contact-feedback')).toContainText('Thank you');
    const project = (
      await db.query('SELECT id,budget FROM contact_requests WHERE subject=$1', [
        'QA project brief ' + unique,
      ])
    ).rows[0];
    contactId = project.id;
    expect(project.budget).toBe('USD 1,000–2,000');
    await page
      .getByRole('link', { name: 'Open your private conversation to receive replies' })
      .click();
    await expect(page.locator('.chat-bubble-visitor')).toContainText('clear project milestones');
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.screenshot({ path: 'artifacts/chat-mobile.png', fullPage: true });
    expect((await request.delete('/api/desk/session', { headers })).status()).toBe(200);
    token = '';
    expect((await request.get('/api/desk/threads', { headers })).status()).toBe(401);
  } finally {
    if (token)
      await request.delete('/api/desk/session', { headers: { Authorization: 'Bearer ' + token } });
    if (threadId) await db.query('DELETE FROM client_threads WHERE id=$1', [threadId]);
    if (contactId) await db.query('DELETE FROM contact_requests WHERE id=$1', [contactId]);
    await db.query('DELETE FROM client_threads WHERE email=$1', [unique + '@example.com']);
    await db.query('DELETE FROM contact_requests WHERE email=$1', [unique + '@example.com']);
    await db.query('DELETE FROM chat_visitors WHERE email=$1', [unique + '@example.com']);
    await guest.close();
    await other.close();
  }
});
