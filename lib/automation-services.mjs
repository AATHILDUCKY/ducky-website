export const automationHeroDescription =
  'I’m **Aathil**. I build **websites, custom AI agents, and automation scripts**, and create **agentic skills** that turn repeatable tasks into reusable workflows. I also help secure applications and edit videos with my own custom workflow.';
export const automationServicesDescription =
  'Web development, practical AI automation, security reviews, and video editing. Tell me what takes time in your day; I’ll help turn it into a workflow you can use.';
export const automationContactDescription =
  'Tell me what you want to build or automate, the tools you use, and your timeline. Whether it’s an agent, a script, a reusable skill, or another project, we can work out the next step.';
export const automationOfferings = [
  {
    id: 'service-ai',
    title: 'Custom AI agents',
    description:
      'Connect your documents, APIs, and tools to an agent that can research, prepare reports, and work through multi-step tasks, with your review where it matters.',
    deliverables: 'Research assistants · Document workflows · API-connected agents',
    icon: 'command',
  },
  {
    id: 'service-automation',
    title: 'Automation scripts & workflows',
    description:
      'Spend less time on repetitive work. I build scripts to process files, clean data, connect tools, and generate scheduled reports around your existing workflow.',
    deliverables: 'Python scripts · API integrations · Scheduled tasks',
    icon: 'code',
  },
  {
    id: 'service-agent-skills',
    title: 'Custom agentic skills',
    description:
      'Turn your process into reusable instructions, scripts, and reference material for compatible AI tools, from research and coding to content preparation.',
    deliverables: 'Reusable skill packs · Custom scripts · Setup & handover',
    icon: 'cube',
  },
];

/** One-time copy upgrade. Keep owner edits, layout, and visibility intact. */
export function upgradeAutomationServices(data) {
  const replace = (target, key, before, after) => {
    if (target[key] === before) target[key] = after;
  };
  replace(
    data.hero,
    'description',
    'I’m **Aathil**. I build websites and AI agents, help strengthen application security, and edit videos with my own custom workflow. Tell me what you’re working on. Let’s make it useful.',
    automationHeroDescription,
  );
  replace(
    data.hero,
    'eyebrow',
    'FREELANCE DEVELOPER & SECURITY ENGINEER',
    'FREELANCE DEVELOPER · AI & AUTOMATION',
  );
  if (
    JSON.stringify(data.hero.portrait.tags) ===
    JSON.stringify(['Web Development', 'AI Agents', 'Security', 'Video Editing'])
  )
    data.hero.portrait.tags = [
      'Web Development',
      'AI Agents',
      'Automation',
      'Agentic Skills',
      'Security',
      'Video Editing',
    ];
  replace(
    data.services,
    'heading',
    'Your next idea.\nBuilt with care.',
    'Build your idea.\nAutomate the busywork.',
  );
  replace(
    data.services,
    'description',
    'Web experiences, useful AI agents, stronger security, and videos that tell your story. A focused set of services, tailored to your project.',
    automationServicesDescription,
  );
  const ai = data.services.items.find((item) => item.id === 'service-ai');
  if (ai) {
    replace(ai, 'title', 'AI agents & automation', automationOfferings[0].title);
    replace(
      ai,
      'description',
      'Bring AI into your workflow with purpose-built agents, connected tools, and automation for repetitive tasks.',
      automationOfferings[0].description,
    );
    replace(
      ai,
      'deliverables',
      'Custom AI agents · Tool integrations · Workflow automation',
      automationOfferings[0].deliverables,
    );
  }
  for (const offering of automationOfferings.slice(1)) {
    if (
      data.services.items.length >= 8 ||
      data.services.items.some((item) => item.id === offering.id || item.title === offering.title)
    )
      continue;
    const previous = offering.id === 'service-automation' ? 'service-ai' : 'service-automation';
    const index = data.services.items.findIndex((item) => item.id === previous);
    data.services.items.splice(
      index < 0 ? data.services.items.length : index + 1,
      0,
      structuredClone(offering),
    );
  }
  replace(
    data.contact,
    'description',
    'Tell me about your business, the problem you want to solve, and your timeline. We can work out the right next step together.',
    automationContactDescription,
  );
  data.version = 5;
  return data;
}
