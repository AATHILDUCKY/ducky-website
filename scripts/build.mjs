// Uses only Node built-ins so `npm run build` also works after a pull adds dependencies.
import { spawn } from 'node:child_process';
import { inspectBuildDependencies, markBuildDependencies } from './build-dependencies.mjs';
const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 9)) {
  console.error('Build requires Node.js 22.9 or newer.');
  process.exit(1);
}
let child;
for (const signal of ['SIGINT', 'SIGTERM'])
  process.on(signal, () =>
    child ? child.kill(signal) : process.exit(signal === 'SIGINT' ? 130 : 143),
  );
async function run(command, args) {
  const code = await new Promise((resolve, reject) => {
    child = spawn(command, args, { stdio: 'inherit', env: process.env });
    child.once('error', reject);
    child.once('exit', (code, signal) => resolve(code ?? (signal === 'SIGINT' ? 130 : 143)));
  });
  child = undefined;
  if (code !== 0) process.exit(code);
}
try {
  const root = process.cwd(),
    state = inspectBuildDependencies(root);
  if (state.install) {
    console.log(state.reason + ' Installing locked build dependencies…');
    await run('npm', ['ci', '--include=dev', '--no-audit', '--no-fund']);
    const checked = inspectBuildDependenciesAfterInstall(root);
    markBuildDependencies(root, checked.hash);
  } else {
    markBuildDependencies(root, state.hash);
    console.log('Build dependencies ready.');
  }
  await run(process.execPath, ['scripts/application.mjs', 'build', ...process.argv.slice(2)]);
} catch (error) {
  console.error('Build preparation failed:', error.message);
  process.exit(1);
}
function inspectBuildDependenciesAfterInstall(root) {
  // The old marker is intentionally ignored during validation of the newly installed lockfile.
  const state = inspectBuildDependencies(root, { ignoreMarker: true });
  if (state.install) throw new Error('Dependency installation did not complete: ' + state.reason);
  return state;
}
