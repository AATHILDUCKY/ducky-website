const base = 'https://aathilducky.com';
let failed = false;
const checks = [
  ['/api/health', 200],
  ['/api/desk/session', 200],
  ['/api/desk/threads', 401],
  ['/api/chat/session', 200],
  ['/chat', 200],
];
for (const [path, expected] of checks) {
  try {
    const response = await fetch(base + path, {
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
      headers: { 'Cache-Control': 'no-cache' },
    });
    let ok = response.status === expected;
    if (path === '/api/desk/session' && ok) {
      const value = await response.json();
      ok =
        value.application === 'ducky-desk' &&
        value.apiVersion === 1 &&
        value.authentication === 'website-admin';
    } else await response.body?.cancel();
    if (!ok) failed = true;
    console.log(
      `${ok ? 'PASS' : 'NOT READY'} ${path}: HTTP ${response.status} (expected ${expected})`,
    );
  } catch {
    failed = true;
    console.log(`NOT READY ${path}: unable to verify HTTPS endpoint`);
  }
}
if (failed) {
  console.log(
    'Deploy the updated website to production, then run this check again. No credentials were sent.',
  );
  process.exitCode = 1;
}
