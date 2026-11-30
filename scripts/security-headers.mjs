import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const hashes = new Set();
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (p.endsWith('.html')) {
      const html = fs.readFileSync(p, 'utf8');
      for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
        if (!/\bsrc=/.test(m[1]))
          hashes.add(`'sha256-${crypto.createHash('sha256').update(m[2]).digest('base64')}'`);
      }
    }
  }
}
walk('out');
const csp = `default-src 'self'; script-src 'self' ${[...hashes].join(' ')}; style-src 'self' 'unsafe-inline'; img-src 'self' https: data:; font-src 'self'; connect-src 'self'; media-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'none'; upgrade-insecure-requests`;
const headers = {
  'Content-Security-Policy': csp,
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};
fs.writeFileSync(
  'out/_headers',
  '/*\n' +
    Object.entries(headers)
      .map(([k, v]) => `  ${k}: ${v}`)
      .join('\n') +
    '\n',
);
fs.mkdirSync('deploy', { recursive: true });
fs.writeFileSync('deploy/security-headers.json', JSON.stringify(headers, null, 2));
fs.writeFileSync(
  'deploy/nginx-headers.conf',
  Object.entries(headers)
    .map(([k, v]) => `add_header ${k} "${v}" always;`)
    .join('\n') + '\n',
);
