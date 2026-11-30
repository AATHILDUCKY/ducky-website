/** @param {string} value */
export function normalizeLabel(value) {
  return value.normalize('NFKC').trim().replace(/\s+/gu, ' ');
}
/** @param {string} value */
export function labelKey(value) {
  return normalizeLabel(value).toLowerCase();
}
/** @param {string[]} values */
export function uniqueLabels(values) {
  const seen = new Set();
  return values.map(normalizeLabel).filter((value) => {
    const key = labelKey(value);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
/** @param {string[]} values @param {string} query @param {string[]} selected @param {number} limit */
export function suggestLabels(values, query, selected = [], limit = 8) {
  const wanted = labelKey(query);
  const excluded = new Set(selected.map(labelKey));
  return uniqueLabels(values)
    .filter((value) => !excluded.has(labelKey(value)) && labelKey(value).includes(wanted))
    .sort(
      (a, b) =>
        Number(!labelKey(a).startsWith(wanted)) - Number(!labelKey(b).startsWith(wanted)) ||
        a.localeCompare(b),
    )
    .slice(0, limit);
}
