import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve('out');
const security = JSON.parse(fs.readFileSync('deploy/security-headers.json', 'utf8'));
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};
http
  .createServer((req, res) => {
    let p;
    try {
      p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    } catch {
      res.writeHead(400);
      res.end();
      return;
    }
    let f = path.resolve(root, '.' + p);
    if (!f.startsWith(root + path.sep) && f !== root) {
      res.writeHead(403);
      res.end();
      return;
    }
    f = [f, f + '.html', path.join(f, 'index.html')].find(
      (x) => fs.existsSync(x) && fs.statSync(x).isFile(),
    );
    if (!f) {
      res.writeHead(404, { 'Content-Type': 'text/html' });
      res.end(
        fs.existsSync(root + '/404.html') ? fs.readFileSync(root + '/404.html') : 'Not found',
      );
      return;
    }
    res.writeHead(200, {
      ...security,
      'Content-Type':
        types[path.extname(f)] ||
        (f.includes('/media/') ? 'image/webp' : 'application/octet-stream'),
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    });
    fs.createReadStream(f).pipe(res);
  })
  .listen(Number(process.env.PORT || 3000), '127.0.0.1', () =>
    console.log('Static site: http://127.0.0.1:' + (process.env.PORT || 3000)),
  );
