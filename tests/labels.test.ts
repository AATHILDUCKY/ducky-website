import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeLabel, labelKey, uniqueLabels, suggestLabels } from '../lib/labels.mjs';
import { labelSchema, labelListSchema } from '../lib/label-validation';
test('labels reuse existing spelling and deduplicate case, whitespace, and Unicode variants', () => {
  assert.equal(normalizeLabel('  AI   video editing  '), 'AI video editing');
  assert.equal(labelKey('ＳＥＯ'), 'seo');
  assert.deepEqual(uniqueLabels(['SEO', ' seo ', 'CMS', 'cms', 'AI video editing']), [
    'SEO',
    'CMS',
    'AI video editing',
  ]);
});
test('instant suggestions match parts of a label and exclude already selected tags', () => {
  const values = ['SEO', 'CMS', 'AI video editing', 'Technical SEO', 'seo'];
  assert.deepEqual(suggestLabels(values, 'seo', []), ['SEO', 'Technical SEO']);
  assert.deepEqual(suggestLabels(values, 'seo', [' seo ']), ['Technical SEO']);
  assert.deepEqual(suggestLabels(values, 'video', []), ['AI video editing']);
  assert.equal(suggestLabels(values, '', [], 2).length, 2);
});
test('tag validation enforces limits after normalization and counts unique tags', () => {
  assert.deepEqual(labelListSchema(40, 12).parse(Array(20).fill('SEO')), ['SEO']);
  assert.equal(
    labelListSchema(40, 12).safeParse(Array.from({ length: 13 }, (_, i) => 'Tag ' + i)).success,
    false,
  );
  assert.equal(labelSchema(40).safeParse('ﬁ'.repeat(21)).success, false);
  assert.equal(labelSchema(100).safeParse('   ').success, false);
  assert.deepEqual(labelListSchema(80, 16).parse([' CMS ', 'cms', 'AI  video editing']), [
    'CMS',
    'AI video editing',
  ]);
});
