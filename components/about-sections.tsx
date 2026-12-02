import { ArrowUpRight, ShieldCheck, Fingerprint, SquareTerminal, Code2 } from 'lucide-react';
import { profile } from '@/lib/content';

const focus = [
  {
    title: 'Application security',
    Icon: ShieldCheck,
    description:
      'Penetration testing, web and API assessment, vulnerability validation, and remediation support.',
    tags: ['Burp Suite', 'Web & API testing', 'Code review'],
  },
  {
    title: 'Identity & access',
    Icon: Fingerprint,
    description:
      'Authentication, authorization, and access-control review across IAM and IAG platforms.',
    tags: ['IAM / IAG', 'Access control', 'Privilege boundaries'],
  },
  {
    title: 'Security engineering',
    Icon: SquareTerminal,
    description:
      'Go and Python tooling for reconnaissance, exposed-secret discovery, and repeatable investigation workflows.',
    tags: ['Go', 'Python', 'Linux', 'Git'],
  },
];

export function AboutSections() {
  return (
    <>
      <section className="section container page-about" id="about" aria-labelledby="about-heading">
        <nav aria-label="Breadcrumb" className="breadcrumbs">
          <a href="/">Home</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">About</span>
        </nav>
        <div className="about-grid">
          <div>
            <p className="section-index">ABOUT / AATHIL AHAMED</p>
            <h1 className="page-title" id="about-heading">
              <span className="about-title-line">Security engineer.</span>
              <span className="about-title-line">Always curious.</span>
            </h1>
            <div className="about-links">
              <a className="text-link" href="#experience">
                Experience <ArrowUpRight size={17} aria-hidden="true" />
              </a>
              <a
                className="text-link"
                href={profile.github}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub <ArrowUpRight size={17} aria-hidden="true" />
              </a>
              <a
                className="text-link"
                href={profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            </div>
          </div>
          <div className="about-description">
            <p>
              I’m <strong>Aathil Ahamed</strong>, known online as <strong>Aathil Ducky</strong>. I’m
              a <strong>Security Engineer at Welford Systems</strong> and a cybersecurity enthusiast
              based in Sri Lanka.
            </p>
            <p>
              My focus is{' '}
              <strong>web and API security, penetration testing, and identity systems</strong>. I
              investigate how applications behave, validate security weaknesses, and work with
              engineers on practical remediation.
            </p>
            <p>
              Outside my day-to-day work, I build security tools, practice in labs, and document
              what I learn. The question that keeps me interested is simple: what happens when a
              system is used in a way its designers did not expect?
            </p>
            <p>
              My development background helps me follow a problem from the request to the
              implementation. It supports my security work, from reading source code to discussing
              fixes.
            </p>
            <p className="startup-intro">
              I also founded{' '}
              <a className="startup-inline-link" href={profile.startup.url}>
                {profile.startup.name}
              </a>
              , my cybersecurity startup.
            </p>
          </div>
        </div>
        <div className="expertise-grid grid gap-8 md:grid-cols-3">
          {focus.map(({ title, Icon, description, tags }) => (
            <article className="expertise-item" key={title}>
              <div className="expertise-icon">
                <Icon className="icon" aria-hidden="true" />
              </div>
              <h2>{title}</h2>
              <p>{description}</p>
              <ul className="security-project-tags" aria-label={`${title} skills`}>
                {tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
      <section
        className="section container section-bordered"
        id="experience"
        aria-labelledby="experience-heading"
      >
        <div className="experience-layout">
          <div>
            <p className="section-index">EXPERIENCE & QUALIFICATIONS</p>
            <h2 className="section-title" id="experience-heading">
              <span className="about-title-line">Security in practice.</span>
              <span className="about-title-line">Learning in depth.</span>
            </h2>
            <div className="education-note">
              <strong>Certified Welford IAG Engineer</strong>
              <br />
              Welford Systems · 2025
              <br />
              <br />
              <strong>Computer Science</strong>
              <br />
              Eastern University, Sri Lanka
              <br />
              Research: Sensitive Information Finder in Client-Side Code
            </div>
          </div>
          <div>
            <article className="experience-row">
              <p className="experience-date">JUL 2025 — PRESENT</p>
              <div>
                <h3>Security Engineer</h3>
                <p className="experience-company">Welford Systems</p>
                <p>
                  Vulnerability research, application security testing, and security reviews across
                  enterprise platforms. Assessing authentication, authorization, and backend APIs,
                  and collaborating with engineers to validate and remediate findings.
                </p>
              </div>
            </article>
            <details className="supporting-experience">
              <summary>Supporting development experience</summary>
              <article className="experience-row">
                <p className="experience-date">2022 — PRESENT</p>
                <div>
                  <h3>Freelance Developer</h3>
                  <p className="experience-company">Independent · Part-time</p>
                  <p>
                    Frontend and backend systems, API integrations, and desktop applications. This
                    work provides the implementation context I bring to application security.
                  </p>
                </div>
              </article>
              <article className="experience-row">
                <p className="experience-date">OCT 2022 — DEC 2024</p>
                <div>
                  <h3>Web Developer</h3>
                  <p className="experience-company">CBS Solution (Pvt) Ltd</p>
                  <p>
                    Built and maintained WordPress and Django applications, custom features, and
                    plugins, with backend development, production support, and vulnerability
                    remediation.
                  </p>
                </div>
              </article>
            </details>
          </div>
        </div>
        <div className="supporting-skills">
          <Code2 size={24} aria-hidden="true" />
          <div>
            <h2>Development is part of my toolkit.</h2>
            <p>
              React, Next.js, Django, FastAPI, Node.js, SQL, and API integrations help me understand
              the systems I assess. My main focus remains security.
            </p>
          </div>
        </div>
      </section>
      <section className="container next-step" aria-labelledby="about-next-heading">
        <div>
          <p className="section-index">KEEP EXPLORING</p>
          <h2 id="about-next-heading">See the work behind the words.</h2>
          <p>Explore my security tools, research questions, and documented lab practice.</p>
        </div>
        <a className="button button-primary" href="/research">
          Explore security research <ArrowUpRight size={17} aria-hidden="true" />
        </a>
      </section>
    </>
  );
}
