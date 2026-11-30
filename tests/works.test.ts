import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { searchWorks } from '../lib/works-search';
import { workSchema, parseByteRange, videoMime } from '../lib/works-validation';
import { workSlug } from '../lib/work-slugs';
test('work URLs are readable, lowercase, hyphenated, and bounded', () => {
  assert.equal(workSlug('Client Security Dashboard'), 'client-security-dashboard');
  assert.equal(workSlug('Résumé & AI / Video'), 'resume-and-ai-video');
  assert.equal(workSlug('***'), 'project');
  assert.ok(workSlug('A'.repeat(200)).length <= 80);
});
const work = () => ({
  id: randomUUID(),
  title: 'Client dashboard',
  category: 'Web development',
  description: 'A dashboard built for a client workflow.',
  outcome: 'Clear reporting.',
  skills: ['React', 'PostgreSQL'],
  links: [{ label: 'Live demo', url: 'https://example.com' }],
  status: 'published',
  position: 0,
  assets: [],
  revision: new Date().toISOString(),
});
test('project validation allows drafts and custom categories but requires context to publish', () => {
  assert.equal(workSchema.safeParse(work()).success, true);
  assert.equal(
    workSchema.safeParse({ ...work(), category: 'Motion design', status: 'draft', description: '' })
      .success,
    true,
  );
  assert.equal(workSchema.safeParse({ ...work(), description: '' }).success, false);
  assert.equal(workSchema.safeParse({ ...work(), title: 'Untitled project' }).success, false);
  for (const url of [
    'javascript:alert(1)',
    '//evil.example',
    '/shop',
    'https://user:secret@example.com',
    'data:text/html,x',
  ])
    assert.equal(
      workSchema.safeParse({ ...work(), links: [{ label: 'Demo', url }] }).success,
      false,
      url,
    );
  assert.equal(
    workSchema.safeParse({
      ...work(),
      assets: Array.from({ length: 13 }, () => ({ id: randomUUID(), alt: '' })),
    }).success,
    false,
  );
});
test('instant search combines category and all query words across title, skills, and descriptions', () => {
  const works = [
    work(),
    {
      ...work(),
      title: 'Résumé video',
      category: 'Video editing',
      skills: ['Captions'],
      description: 'A short story for a creative studio.',
    },
  ];
  const before = structuredClone(works);
  assert.equal(searchWorks(works, 'DASHBOARD react', 'Web development').length, 1);
  assert.equal(searchWorks(works, 'react', 'Video editing').length, 0);
  assert.equal(searchWorks(works, 'resume captions', '').length, 1);
  assert.equal(searchWorks(works, '   ', '').length, 2);
  assert.equal(searchWorks(works, 'unknown', '').length, 0);
  assert.deepEqual(works, before);
});
test('video seeking accepts bounded, open, and suffix ranges while rejecting invalid requests', () => {
  assert.deepEqual(parseByteRange('bytes=0-99', 1000), { start: 0, end: 99 });
  assert.deepEqual(parseByteRange('bytes=100-', 1000), { start: 100, end: 999 });
  assert.deepEqual(parseByteRange('bytes=-100', 1000), { start: 900, end: 999 });
  assert.deepEqual(parseByteRange('bytes=900-2000', 1000), { start: 900, end: 999 });
  for (const range of [
    'bytes=1000-',
    'bytes=99-1',
    'bytes=-0',
    'bytes=0-2,4-8',
    'bytes=-',
    'other=1-2',
  ])
    assert.equal(parseByteRange(range, 1000), 'invalid');
  assert.equal(parseByteRange(null, 1000), null);
});
test('video uploads recognize MP4 and WebM container signatures rather than trusting filenames', () => {
  const mp4 = Buffer.alloc(24);
  mp4.writeUInt32BE(24, 0);
  mp4.write('ftypisom', 4);
  assert.equal(videoMime(mp4), 'video/mp4');
  const webm = Buffer.concat([
    Buffer.from([0x1a, 0x45, 0xdf, 0xa3]),
    Buffer.from('doctype:webm.....'),
  ]);
  assert.equal(videoMime(webm), 'video/webm');
  const avi = Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('AVI ')]);
  assert.equal(videoMime(avi), 'video/x-msvideo');
  assert.equal(videoMime(Buffer.from('<script>fake video.mp4</script>')), null);
  assert.equal(videoMime(Buffer.alloc(0)), null);
});
