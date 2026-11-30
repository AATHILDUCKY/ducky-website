export function searchWorks<
  T extends {
    title: string;
    category: string;
    categories?: string[];
    description: string;
    outcome: string;
    skills: string[];
  },
>(works: T[], query: string, category: string) {
  const normalize = (value: string) =>
    value.normalize('NFKD').replace(/\p{M}/gu, '').toLocaleLowerCase();
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
  return works.filter(
    (work) =>
      (!category || work.category === category || work.categories?.includes(category)) &&
      terms.every((term) =>
        normalize(
          [
            work.title,
            work.category,
            ...(work.categories || []),
            work.description,
            work.outcome,
            ...work.skills,
          ].join(' '),
        ).includes(term),
      ),
  );
}
