import { readFileSync, existsSync, mkdirSync, writeFileSync, renameSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
function readJson(file) {
  return JSON.parse(readFileSync(file, 'utf8'));
}
export function inspectBuildDependencies(root, { ignoreMarker = false } = {}) {
  const file = join(root, 'package-lock.json');
  if (!existsSync(file))
    throw new Error('package-lock.json is missing. Restore it before building.');
  const lockText = readFileSync(file, 'utf8'),
    lock = JSON.parse(lockText),
    manifest = readJson(join(root, 'package.json'));
  if (!lock.packages?.[''])
    throw new Error('Use the committed npm lockfile (lockfile version 2 or newer).');
  for (const section of ['dependencies', 'devDependencies']) {
    if (
      JSON.stringify(Object.entries(manifest[section] || {}).sort()) !==
      JSON.stringify(Object.entries(lock.packages[''][section] || {}).sort())
    )
      throw new Error(
        'package.json and package-lock.json disagree. Run npm install and commit the updated lockfile.',
      );
  }
  const hash = createHash('sha256')
    .update(lockText)
    .update(process.platform + process.arch + process.versions.modules)
    .digest('hex');
  const marker = join(root, '.runtime', 'build-dependencies.sha256');
  if (!ignoreMarker && existsSync(marker) && readFileSync(marker, 'utf8').trim() !== hash)
    return { install: true, reason: 'The dependency lockfile or Node runtime changed.', hash };
  for (const [location, entry] of Object.entries(lock.packages)) {
    if (!location.startsWith('node_modules/') || entry.optional) continue;
    if (entry.os && !entry.os.includes(process.platform)) continue;
    if (entry.cpu && !entry.cpu.includes(process.arch)) continue;
    try {
      if (readJson(join(root, location, 'package.json')).version !== entry.version)
        return { install: true, reason: `An installed dependency is outdated: ${location}.`, hash };
    } catch {
      return {
        install: true,
        reason: `A required build dependency is missing: ${location}.`,
        hash,
      };
    }
  }
  for (const binary of ['next', 'tsc'])
    if (
      manifest.dependencies?.[binary] ||
      manifest.devDependencies?.[binary === 'tsc' ? 'typescript' : binary]
    ) {
      if (!existsSync(join(root, 'node_modules', '.bin', binary)))
        return { install: true, reason: `The ${binary} build executable is missing.`, hash };
    }
  return { install: false, reason: 'Installed dependencies match the lockfile.', hash };
}
export function markBuildDependencies(root, hash) {
  const folder = join(root, '.runtime');
  mkdirSync(folder, { recursive: true });
  const file = join(folder, 'build-dependencies.sha256');
  writeFileSync(file + '.tmp', hash + '\n');
  renameSync(file + '.tmp', file);
}
