import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { upgradeHomepage } from '../lib/homepage-migration.mjs';
import { homepageSchema, validHomeHref } from '../lib/homepage-schema';
import { createHomepageDefaults } from '../lib/homepage-defaults.mjs';
import { HomepageSections } from '../components/homepage-sections';
import { landingHomepage } from '../lib/homepage-art-direction';
const profile = {
  name: 'Test Person',
  handle: 'tester',
  company: 'Security Company',
  location: 'Sri Lanka',
  email: 'test@example.com',
  portrait: '/portrait.webp',
  experience: [
    {
      role: 'Engineer',
      company: 'Updated Company',
      dates: '2025 — Present',
      description: 'A description already edited by the owner.',
    },
  ],
};
const defaults = () => homepageSchema.parse(createHomepageDefaults(profile, undefined));
test('freelance content keeps the original renderer and makes services and work editable', () => {
  const saved = defaults();
  const original = structuredClone(saved);
  const refreshed = landingHomepage(saved);
  assert.equal(refreshed.hero.heading, 'Good ideas deserve');
  assert.equal(refreshed.hero.accentHeading, 'great execution.');
  assert.equal(refreshed.services.items.length, 6);
  assert.deepEqual(
    refreshed.services.items.map((item) => item.title),
    [
      'Websites & web apps',
      'Custom AI agents',
      'Automation scripts & workflows',
      'Custom agentic skills',
      'Web & API security',
      'Video editing',
    ],
  );
  assert.ok(refreshed.order.includes('works'));
  assert.equal(homepageSchema.safeParse(refreshed).success, true);
  assert.deepEqual(saved, original);
  assert.deepEqual(landingHomepage(refreshed), refreshed);
});
test('legacy homepage migration adds services and works without losing custom content', () => {
  const current = defaults();
  const { services, works, ...old } = current;
  const legacy = {
    ...old,
    version: 3,
    order: old.order.filter((key) => key !== 'services' && key !== 'works'),
    hero: { ...old.hero, heading: 'My custom introduction' },
  };
  const before = structuredClone(legacy);
  const migrated = homepageSchema.parse(upgradeHomepage(legacy));
  assert.equal(migrated.hero.heading, 'My custom introduction');
  assert.deepEqual(migrated.experience, current.experience);
  assert.deepEqual(migrated.branding, current.branding);
  assert.deepEqual(migrated.services, services);
  assert.deepEqual(migrated.works, works);
  assert.deepEqual(upgradeHomepage(migrated), migrated);
  assert.deepEqual(legacy, before);
});
test('the saved journal introduction with an empty headline receives freelance copy', () => {
  const data = defaults();
  data.hero.heading = '';
  data.hero.eyebrow = 'A PERSONAL LEARNING JOURNAL';
  data.hero.accentHeading = 'Security Engineer.';
  const migrated = homepageSchema.parse(upgradeHomepage({ ...data, version: 4 }));
  assert.equal(migrated.hero.heading, 'Good ideas deserve');
  assert.equal(migrated.hero.buttons[0].href, '/contact');
  assert.ok(migrated.hero.description.includes('AI agents'));
  assert.deepEqual(upgradeHomepage(migrated), migrated);
});
test('saved freelance pages gain automation offers once without changing their theme or custom copy', () => {
  const legacy = { ...defaults(), version: 4 };
  legacy.services.items = legacy.services.items.filter(
    (item) => !['service-automation', 'service-agent-skills'].includes(item.id),
  );
  legacy.hero.description = 'My custom introduction.';
  legacy.services.items.find((item) => item.id === 'service-ai')!.description =
    'My custom AI offer.';
  legacy.services.enabled = false;
  const before = structuredClone(legacy);
  const migrated = homepageSchema.parse(upgradeHomepage(legacy));
  assert.equal(migrated.services.items.length, 6);
  assert.equal(migrated.hero.description, legacy.hero.description);
  assert.equal(
    migrated.services.items.find((item) => item.id === 'service-ai')!.description,
    'My custom AI offer.',
  );
  assert.equal(migrated.services.enabled, false);
  assert.deepEqual(migrated.branding, legacy.branding);
  assert.deepEqual(migrated.order, legacy.order);
  assert.deepEqual(legacy, before);
  migrated.services.items = migrated.services.items.filter(
    (item) => item.id !== 'service-agent-skills',
  );
  migrated.services.description = 'An introduction edited after the update.';
  assert.deepEqual(upgradeHomepage(migrated), migrated);
});
test('automation upgrade respects the service editor capacity and retains custom offerings', () => {
  const legacy = { ...defaults(), version: 4 };
  legacy.services.items = Array.from({ length: 8 }, (_, i) => ({
    id: 'custom-service-' + i,
    title: 'My service ' + i,
    description: 'A custom offering.',
    deliverables: 'A custom deliverable.',
    icon: 'code' as const,
  }));
  const migrated = homepageSchema.parse(upgradeHomepage(legacy));
  assert.deepEqual(migrated.services.items, legacy.services.items);
});
test('landing art direction preserves custom copy, branding, links, order, and hidden sections', () => {
  const saved = defaults();
  saved.hero.heading = 'A custom introduction';
  saved.hero.description = 'My own story.';
  saved.about.enabled = false;
  saved.order.reverse();
  saved.branding.name = 'My custom brand';
  saved.contact.email = 'hello@example.com';
  const refreshed = landingHomepage(saved);
  assert.equal(refreshed.hero.heading, saved.hero.heading);
  assert.equal(refreshed.hero.description, saved.hero.description);
  assert.equal(refreshed.about.enabled, false);
  assert.deepEqual(refreshed.order, saved.order);
  assert.deepEqual(refreshed.branding, saved.branding);
  assert.deepEqual(refreshed.hero.buttons, saved.hero.buttons);
  assert.equal(refreshed.contact.email, saved.contact.email);
});
test('homepage defaults preserve profile content without retired sections or navigation', () => {
  const data = defaults();
  assert.equal(data.hero.portrait.src, profile.portrait);
  assert.equal(data.contact.email, profile.email);
  assert.equal(data.experience.items[0].description, profile.experience[0].description);
  assert.equal(data.version, 5);
  assert.equal(data.order.length, 9);
  assert.ok(!('projects' in data));
  assert.ok(!('freelance' in data));
  assert.ok(data.navigation.items.some((link) => link.href === '/blog'));
});
test('homepage links allow useful destinations and reject executable or ambiguous URLs', () => {
  for (const href of [
    '/blog/example',
    '/blog?q=security#posts',
    '#home-about',
    'https://example.com/path',
    'mailto:test@example.com',
    'tel:+94123456789',
  ])
    assert.equal(validHomeHref(href), true, href);
  for (const href of [
    '/shop',
    '/shop/checkout',
    '/admin/shop',
    '/admin/orders',
    '/forum',
    '/forum/post?view=full',
    '/admin/forum',
    '/projects',
    '/projects/example?view=full',
    '/freelance/',
    '/admin/projects',
    '/admin/freelance?edit=1',
    'javascript:alert(1)',
    'data:text/html,unsafe',
    '//example.com',
    '/\\example.com',
    'https://user:password@example.com',
    'https://example.com/\nunsafe',
    'mailto:not-an-email',
    '',
  ])
    assert.equal(validHomeHref(href), false, href);
});
test('homepage schema rejects duplicated sections, item identities, and unsupported image sources', () => {
  const duplicateSection = defaults();
  duplicateSection.order[1] = duplicateSection.order[0];
  assert.equal(homepageSchema.safeParse(duplicateSection).success, false);
  const duplicateItem = defaults();
  duplicateItem.tools.items.push(duplicateItem.tools.items[0]);
  assert.equal(homepageSchema.safeParse(duplicateItem).success, false);
  const externalImage = defaults();
  externalImage.hero.portrait.src = 'https://example.com/unoptimized.png';
  assert.equal(homepageSchema.safeParse(externalImage).success, false);
});
test('public homepage follows saved order and visibility while rendering text safely', () => {
  const data = defaults();
  data.tools.enabled = false;
  data.order = ['contact', ...data.order.filter((key) => key !== 'contact')];
  data.hero.description = '**Safe emphasis** <script>alert(1)</script>';
  const html = renderToStaticMarkup(createElement(HomepageSections, { data }));
  assert.ok(html.indexOf('data-home-section="contact"') < html.indexOf('data-home-section="hero"'));
  assert.ok(!html.includes('data-home-section="tools"'));
  assert.ok(html.includes('<strong>Safe emphasis</strong>'));
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(!html.includes('<script>'));
});

test('homepage upgrades combine the original vulnerability metrics and preserve custom edits idempotently', () => {
  const data = defaults();
  assert.equal(data.highlights.items[0].value, '100+');
  assert.equal(data.highlights.items.length, 3);
  assert.ok(data.order.includes('writeups'));
  const old = {
    ...data,
    version: 1,
    order: data.order.filter((key) => key !== 'writeups'),
    hero: { ...data.hero, heading: 'My edited introduction' },
  };
  const upgraded = upgradeHomepage(old);
  assert.equal(homepageSchema.safeParse(upgraded).success, true);
  assert.equal(upgraded.hero.heading, 'My edited introduction');
  assert.deepEqual(upgradeHomepage(upgraded), upgraded);
});

test('editor input limits and required fields follow the backend schema', async () => {
  const { homepageFieldSpec, panelForHomeField, homepageItemForField } =
    await import('../lib/homepage-editing');
  assert.deepEqual(homepageFieldSpec('hero.heading'), { maxLength: 180, required: false });
  assert.equal(homepageFieldSpec('hero.description').maxLength, 3000);
  assert.equal(homepageFieldSpec('hero.portrait.tags.0').maxLength, 80);
  assert.equal(homepageFieldSpec('navigation.items.0.href').maxLength, 500);
  assert.equal(homepageFieldSpec('hero.learningLabel').required, false);
  assert.equal(panelForHomeField('navigation.items.1.href'), 'branding');
  assert.equal(
    homepageItemForField(defaults(), 'experience.items.0.role'),
    'experience.items::experience-0',
  );
  const minimal = defaults();
  minimal.navigation.items = [];
  assert.equal(homepageSchema.safeParse(minimal).success, true);
});

test('homepage revisions merge unrelated sections and reject overlapping edits', async () => {
  const { homepageHashes, mergeHomepageChanges } = await import('../lib/homepage-revisions');
  const original = defaults();
  const expected = homepageHashes(original);
  const remote = structuredClone(original);
  remote.footer.copyright = 'Remote footer';
  const local = structuredClone(original);
  local.hero.heading = 'Local heading';
  const merged = mergeHomepageChanges(remote, local, expected);
  assert.deepEqual(merged.conflicts, []);
  assert.equal(merged.data.hero.heading, 'Local heading');
  assert.equal(merged.data.footer.copyright, 'Remote footer');
  assert.equal(original.hero.heading, 'Good ideas deserve');
  remote.hero.heading = 'A different remote heading';
  assert.deepEqual(mergeHomepageChanges(remote, local, expected).conflicts, ['hero']);
  remote.hero.heading = local.hero.heading;
  assert.deepEqual(mergeHomepageChanges(remote, local, expected).conflicts, []);
});

test('version 2 migration removes retired pages and preserves unrelated custom content and its input', () => {
  const current = defaults();
  const legacy = {
    ...current,
    version: 2,
    branding: { ...current.branding, name: 'My custom brand' },
    order: [...current.order, 'projects', 'freelance'],
    projects: { enabled: true, items: [{ title: 'Archived project' }] },
    freelance: { enabled: true, description: 'Archived services' },
    navigation: {
      ...current.navigation,
      items: [
        ...current.navigation.items,
        { id: 'old-shop', label: 'Shop', href: '/shop' },
        { id: 'old-forum', label: 'Forum', href: '/forum' },
        { id: 'old-projects', label: 'Projects', href: '/projects/' },
        { id: 'old-freelance', label: 'Freelance', href: '/freelance?view=all' },
      ],
    },
    footer: {
      ...current.footer,
      links: [
        ...current.footer.links,
        { id: 'old-discussion', label: 'Discussion', href: '/forum/old-post' },
        { id: 'old-case', label: 'Case study', href: '/projects/old-case' },
      ],
    },
    about: { ...current.about, link: { ...current.about.link, href: '/projects' } },
    hero: {
      ...current.hero,
      heading: 'My custom introduction',
      buttons: [
        ...current.hero.buttons,
        {
          id: 'old-button',
          label: 'My services',
          href: '/freelance',
          style: 'secondary',
          icon: 'arrow',
        },
      ],
    },
  };
  const before = structuredClone(legacy);
  const migrated = homepageSchema.parse(upgradeHomepage(legacy));
  assert.equal(migrated.version, 5);
  assert.equal(migrated.branding.name, 'My custom brand');
  assert.equal(migrated.hero.heading, 'My custom introduction');
  assert.deepEqual(migrated.order, current.order);
  assert.deepEqual(migrated.navigation.items, current.navigation.items);
  assert.deepEqual(migrated.footer.links, current.footer.links);
  assert.deepEqual(migrated.hero.buttons, current.hero.buttons);
  assert.equal(migrated.about.link.href, '/about');
  assert.equal('projects' in migrated, false);
  assert.equal('freelance' in migrated, false);
  assert.deepEqual(legacy, before);
  assert.deepEqual(upgradeHomepage(migrated), migrated);
  const html = renderToStaticMarkup(createElement(HomepageSections, { data: migrated }));
  assert.ok(!html.includes('data-home-section="projects"'));
  assert.ok(!html.includes('data-home-section="freelance"'));
  assert.ok(!/href="\/(projects|freelance)(\/|\?|"|#)/.test(html));
});

test('portfolio rendering retains existing theme classes and excludes retired shop links', () => {
  const data = defaults();
  const html = renderToStaticMarkup(createElement(HomepageSections, { data }));
  assert.ok(html.includes('class="hero container"'));
  assert.ok(html.includes('signature-avatar'));
  assert.ok(html.includes('home-tools-grid'));
  assert.ok(html.includes('data-home-section="works"'));
  assert.ok(html.includes('data-home-section="services"'));
  assert.ok(!html.includes('freelance-home'));
  assert.ok(!html.includes('href="/shop'));
  assert.ok(html.includes('Custom AI agents'));
  assert.ok(html.includes('Automation scripts &amp; workflows'));
  assert.ok(html.includes('Custom agentic skills'));
  assert.ok(html.includes('Video editing'));
  data.works.enabled = false;
  assert.ok(
    !renderToStaticMarkup(createElement(HomepageSections, { data })).includes(
      'data-home-section="works"',
    ),
  );
});
