/** Portfolio entries are documented personal projects, not client endorsements. */
export const defaultWorks = {
  enabled: true,
  eyebrow: 'SELECTED PROJECTS',
  heading: 'My works.',
  description:
    'A few things I’ve built. Practical software, thoughtful interfaces, and security tools you can explore for yourself.',
  items: [
    {
      id: 'work-portfolio',
      title: 'A home for ideas & expertise',
      category: 'WEB DEVELOPMENT',
      description:
        'This portfolio brings together a personal brand, published writing, and a private content studio.',
      outcome: 'A complete publishing workflow, from writing a draft to sharing it on the web.',
      stack: ['Next.js', 'React', 'PostgreSQL'],
      image: '',
      imageAlt: '',
      href: '/about',
      linkLabel: 'Meet the developer',
      kind: 'web',
    },
    {
      id: 'work-jwt',
      title: 'JWT Token Analyzer',
      category: 'SECURITY TOOLING',
      description:
        'A browser-based tool for inspecting token headers, payloads, and signatures during authentication research.',
      outcome: 'Makes token inspection easier to understand and use in a testing workflow.',
      stack: ['Authentication', 'JWT', 'Web security'],
      image: '',
      imageAlt: '',
      href: '/tools/#jwt-token-analyzer',
      linkLabel: 'Explore the tool',
      kind: 'security',
    },
    {
      id: 'work-secrets',
      title: 'Client Site Secret Finder',
      category: 'SECURITY RESEARCH',
      description:
        'A practical utility for finding exposed secrets and sensitive patterns in client-side website code.',
      outcome: 'Helps bring potentially exposed information into view for further investigation.',
      stack: ['Secret scanning', 'JavaScript', 'App security'],
      image: '',
      imageAlt: '',
      href: '/tools/#client-site-secret-finder',
      linkLabel: 'Explore the tool',
      kind: 'tooling',
    },
  ],
};
export const defaultServices = {
  enabled: true,
  eyebrow: 'HOW I CAN HELP',
  heading: 'Your next idea.\nBuilt with care.',
  description:
    'Web experiences, useful AI agents, stronger security, and videos that tell your story. A focused set of services, tailored to your project.',
  items: [
    {
      id: 'service-web',
      title: 'Websites & web apps',
      description:
        'A clear, responsive website or a custom application built around what your business needs.',
      deliverables: 'Business websites · React & Next.js · WordPress',
      icon: 'globe',
    },
    {
      id: 'service-ai',
      title: 'AI agents & automation',
      description:
        'Bring AI into your workflow with purpose-built agents, connected tools, and automation for repetitive tasks.',
      deliverables: 'Custom AI agents · Tool integrations · Workflow automation',
      icon: 'command',
    },
    {
      id: 'service-security',
      title: 'Web & API security',
      description:
        'Understand weaknesses in your application and get practical guidance on how to address them.',
      deliverables: 'Authorized testing · Code review · Remediation guidance',
      icon: 'shield',
    },
    {
      id: 'service-video',
      title: 'Video editing',
      description:
        'Turn your footage and ideas into clear, engaging content with my custom video editing workflow.',
      deliverables: 'Shorts & reels · Explainer videos · Custom editing workflow',
      icon: 'book',
    },
  ],
};
export const freelanceOrder = [
  'hero',
  'highlights',
  'services',
  'works',
  'experience',
  'tools',
  'about',
  'writeups',
  'contact',
];
export function upgradeFreelance(data) {
  data.version = 4;
  data.services ??= structuredClone(defaultServices);
  data.works ??= structuredClone(defaultWorks);
  const knownOrders = [
    ['hero', 'highlights', 'about', 'experience', 'tools', 'writeups', 'contact'],
    ['hero', 'writeups', 'tools', 'about', 'highlights', 'experience', 'contact'],
    ['hero', 'tools', 'about', 'highlights', 'experience', 'writeups', 'contact'],
    ['hero', 'highlights', 'tools', 'about', 'experience', 'writeups', 'contact'],
    ['hero', 'highlights', 'experience', 'tools', 'about', 'writeups', 'contact'],
  ];
  if (knownOrders.some((order) => JSON.stringify(order) === JSON.stringify(data.order))) {
    data.order = [...freelanceOrder];
  } else {
    if (!data.order.includes('services'))
      data.order.splice(Math.max(0, data.order.indexOf('hero') + 1), 0, 'services');
    if (!data.order.includes('works'))
      data.order.splice(data.order.indexOf('services') + 1, 0, 'works');
  }
  const hero = data.hero;
  const defaultHeadings = ['Learning in public.', 'Breaking things.'];
  // Refresh the earlier templates, retaining introductions written by the owner.
  if (
    defaultHeadings.includes(hero.heading) ||
    hero.heading.startsWith('I’m ') ||
    (hero.heading === '' && hero.eyebrow === 'A PERSONAL LEARNING JOURNAL')
  ) {
    Object.assign(hero, {
      eyebrow: 'FREELANCE DEVELOPER & SECURITY ENGINEER',
      heading: 'Good ideas deserve',
      accentHeading: 'great execution.',
      description:
        'I’m **Aathil**. I build websites and AI agents, help strengthen application security, and edit videos with my own custom workflow. Tell me what you’re working on. Let’s make it useful.',
      learningLabel: '',
      learningText: '',
      note: 'Development with a security mindset.',
      buttons: [
        {
          id: 'hero-project',
          label: 'Let’s talk about your project',
          href: '/contact',
          style: 'primary',
          icon: 'mail',
        },
        {
          id: 'hero-work',
          label: 'Explore my works',
          href: '/works',
          style: 'secondary',
          icon: 'code',
        },
      ],
    });
  }
  if (hero.portrait.tags.includes('Full-Stack Developer'))
    hero.portrait.tags = ['Web Development', 'AI Agents', 'Security', 'Video Editing'];
  const originalNavigation = data.navigation.items.every((item) =>
    ['/', '/about', '/tools', '/blog'].includes(item.href),
  );
  if (originalNavigation)
    data.navigation.items = [
      { id: 'nav-services', label: 'Services', href: '/#services' },
      { id: 'nav-works', label: 'My works', href: '/works' },
      { id: 'nav-about', label: 'About', href: '/about' },
      { id: 'nav-writing', label: 'Insights', href: '/blog' },
    ];
  if (["Let's talk", 'Let’s talk'].includes(data.navigation.contact.label))
    data.navigation.contact.label = 'Start a project';
  if (['05 / GET IN TOUCH', '05 / LET’S CONNECT'].includes(data.contact.eyebrow)) {
    Object.assign(data.contact, {
      eyebrow: 'LET’S WORK TOGETHER',
      heading: 'Have something',
      accentHeading: 'in mind?',
      description:
        'Tell me about your business, the problem you want to solve, and your timeline. We can work out the right next step together.',
      link: { id: 'contact-link', label: 'Start a project', href: '/contact' },
    });
  }
  // Keep actual experience and metrics; only simplify the template headings.
  if (/^\d|THE JOURNEY/.test(data.experience.eyebrow)) data.experience.eyebrow = 'EXPERIENCE';
  if (
    [
      'Built on experience.\nDriven by curiosity.',
      'An engineering foundation.\nA focus on security.',
    ].includes(data.experience.heading)
  )
    data.experience.heading = 'Experience behind\nthe execution.';
  if (/^\d/.test(data.about.eyebrow)) data.about.eyebrow = 'THE PERSON BEHIND THE WORK';
  if (
    [
      'The work behind\nthe words.',
      'Security Engineer\n& Developer.',
      'A curious mind.\nA hands-on approach.',
    ].includes(data.about.heading)
  )
    data.about.heading = 'A developer’s craft.\nA security mindset.';
  if (/^\d/.test(data.tools.eyebrow)) data.tools.eyebrow = 'BUILT TO BE USEFUL';
  if (/^\d/.test(data.writeups.eyebrow)) data.writeups.eyebrow = 'NOTES & INSIGHTS';
  return data;
}
