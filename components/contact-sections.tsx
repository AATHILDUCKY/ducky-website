import {
  Mail,
  Github,
  Linkedin,
  Youtube,
  ShieldCheck,
  BookOpen,
  Terminal,
  MapPin,
} from 'lucide-react';
import profile from '@/content/site.json';
import contact from '@/content/contact.json';
import { EmailActions } from './email-actions';
const icons = { shield: ShieldCheck, research: BookOpen, tools: Terminal };
export function ContactSections() {
  return (
    <>
      <section className="container page-contact" id="contact" aria-labelledby="contact-heading">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <a href="/">Home</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Contact</span>
        </nav>
        <div className="contact-panel">
          <div>
            <p className="section-index">{contact.eyebrow}</p>
            <h1 className="page-title" id="contact-heading">
              {contact.heading}
              <br />
              <span>{contact.accentHeading}</span>
            </h1>
            <p>{contact.description}</p>
            <div className="contact-identity">
              <strong>{profile.name}</strong>
              <span>
                Currently {profile.role} at {profile.company}
              </span>
              <span>
                Founder of{' '}
                <a className="startup-inline-link" href={profile.startup.url}>
                  {profile.startup.name}
                </a>
                , my cybersecurity startup
              </span>
              <span className="contact-location">
                <MapPin size={16} aria-hidden="true" />
                {profile.location}
              </span>
            </div>
          </div>
          <div className="contact-links">
            <span className="section-index contact-email-label">SEND ME AN EMAIL</span>
            <a className="contact-email" href={'mailto:' + profile.email}>
              <Mail className="icon" aria-hidden="true" />
              <span>{profile.email}</span>
            </a>
            <EmailActions email={profile.email} />
            <nav className="social-links" aria-label="Contact social profiles">
              {[
                { label: 'GitHub', href: profile.github, Icon: Github },
                { label: 'LinkedIn', href: profile.linkedin, Icon: Linkedin },
                { label: 'YouTube', href: profile.youtube, Icon: Youtube },
              ].map(({ label, href, Icon }) => (
                <a href={href} key={label} target="_blank" rel="noopener noreferrer">
                  <Icon className="icon" aria-hidden="true" />
                  {label}
                </a>
              ))}
            </nav>
          </div>
        </div>
      </section>
      <section
        className="section container contact-conversations"
        aria-labelledby="conversation-heading"
      >
        <div className="section-header">
          <div>
            <p className="section-index">LET’S CONNECT</p>
            <h2 className="section-title" id="conversation-heading">
              {contact.topicsHeading}
            </h2>
          </div>
          <p className="section-description">{contact.topicsDescription}</p>
        </div>
        <div className="contact-topics">
          {contact.topics.map((topic) => {
            const Icon = icons[topic.icon as keyof typeof icons];
            return (
              <article key={topic.title}>
                <span className="expertise-icon">
                  <Icon className="icon" aria-hidden="true" />
                </span>
                <h3>{topic.title}</h3>
                <p>{topic.description}</p>
              </article>
            );
          })}
        </div>
        <aside className="page-note contact-message-note" aria-labelledby="contact-message-heading">
          <span className="expertise-icon">
            <Mail className="icon" aria-hidden="true" />
          </span>
          <div>
            <h2 id="contact-message-heading">{contact.emailNoteLabel}</h2>
            <p>{contact.emailNote}</p>
            <a className="text-link" href={'mailto:' + profile.email}>
              Write an email
            </a>
          </div>
        </aside>
      </section>
    </>
  );
}
