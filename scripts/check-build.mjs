import { readFile } from 'node:fs/promises';
const manifest = JSON.parse(await readFile('.next/server/app-paths-manifest.json', 'utf8'));
const required = [
  '/admin/login/page',
  '/admin/(dashboard)/works/page',
  '/admin/(dashboard)/works/[id]/page',
  '/(site)/contact/page',
  '/(site)/chat/page',
  '/(site)/works/page',
  '/api/chat/session/route',
  '/api/chat/threads/[id]/messages/route',
  '/api/desk/session/route',
  '/api/desk/threads/route',
  '/api/desk/threads/[id]/route',
  '/api/desk/threads/[id]/messages/route',
  '/api/desk/threads/[id]/read/route',
  '/api/works/upload/route',
  '/work-media/[id]/route',
];
const missing = required.filter((route) => !manifest[route]);
if (missing.length)
  throw new Error('Build is missing required application routes: ' + missing.join(', '));
console.log(
  'Build verified: contact, guest chat, portfolio, and authenticated desktop APIs are included.',
);
console.log(
  'Restart your running website service to activate this build. Your existing /admin credentials are unchanged.',
);
