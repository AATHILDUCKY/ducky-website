import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { join, delimiter } from 'node:path';
import { tmpdir } from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { inspectBuildDependencies, markBuildDependencies } from '../scripts/build-dependencies.mjs';
function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'ducky-build-'));
  const manifest = {
    dependencies: { example: '1.0.0' },
    devDependencies: { 'build-tool': '2.0.0' },
  };
  writeFileSync(join(root, 'package.json'), JSON.stringify(manifest));
  writeFileSync(
    join(root, 'package-lock.json'),
    JSON.stringify({
      lockfileVersion: 3,
      packages: {
        '': manifest,
        'node_modules/example': { version: '1.0.0' },
        'node_modules/build-tool': { version: '2.0.0', dev: true },
        'node_modules/optional-platform': { version: '1.0.0', optional: true },
      },
    }),
  );
  return root;
}
function installed(root: string, name: string, version: string) {
  const folder = join(root, 'node_modules', name);
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, 'package.json'), JSON.stringify({ version }));
}
test('build detects missing and outdated dependencies including pruned development tools', () => {
  const root = fixture();
  try {
    assert.equal(inspectBuildDependencies(root).install, true);
    installed(root, 'example', '1.0.0');
    installed(root, 'build-tool', '2.0.0');
    assert.equal(inspectBuildDependencies(root).install, false);
    installed(root, 'example', '0.9.0');
    assert.equal(inspectBuildDependencies(root).install, true);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
test('lock changes trigger installation but post-install verification checks the actual packages', () => {
  const root = fixture();
  try {
    installed(root, 'example', '1.0.0');
    installed(root, 'build-tool', '2.0.0');
    markBuildDependencies(root, 'old-lock');
    assert.equal(inspectBuildDependencies(root).install, true);
    assert.equal(inspectBuildDependencies(root, { ignoreMarker: true }).install, false);
    rmSync(join(root, 'node_modules', 'build-tool'), { recursive: true });
    assert.equal(inspectBuildDependencies(root, { ignoreMarker: true }).install, true);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
test('npm build bootstrap installs locked dependencies before running the application build', async () => {
  const root = fixture();
  try {
    const savedEnv = 'ADMIN_USERNAME=existing-owner\nADMIN_PASSWORD=existing-test-password\n';
    writeFileSync(join(root, '.env'), savedEnv);
    const bin = join(root, 'bin');
    mkdirSync(bin);
    mkdirSync(join(root, 'scripts'));
    writeFileSync(
      join(bin, 'npm'),
      `#!/usr/bin/env node\nconst fs=require('node:fs');fs.writeFileSync('install-args.json',JSON.stringify(process.argv.slice(2)));for(const [name,version]of [['example','1.0.0'],['build-tool','2.0.0']]){fs.mkdirSync('node_modules/'+name,{recursive:true});fs.writeFileSync('node_modules/'+name+'/package.json',JSON.stringify({version}));}\n`,
      { mode: 0o755 },
    );
    writeFileSync(
      join(root, 'scripts', 'application.mjs'),
      "import {writeFileSync} from 'node:fs';writeFileSync('built.json',JSON.stringify(process.argv.slice(2)));\n",
    );
    await promisify(execFile)(process.execPath, [join(process.cwd(), 'scripts', 'build.mjs')], {
      cwd: root,
      env: { ...process.env, PATH: bin + delimiter + process.env.PATH },
    });
    assert.deepEqual(JSON.parse(readFileSync(join(root, 'install-args.json'), 'utf8')), [
      'ci',
      '--include=dev',
      '--no-audit',
      '--no-fund',
    ]);
    assert.deepEqual(JSON.parse(readFileSync(join(root, 'built.json'), 'utf8')), ['build']);
    assert.equal(inspectBuildDependencies(root).install, false);
    assert.equal(readFileSync(join(root, '.env'), 'utf8'), savedEnv);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
