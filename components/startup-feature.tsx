import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import profile from '@/content/site.json';
/** Public founder attribution; ordinary anchors remain crawlable in the static HTML. */
export function StartupFeature() {
  const startup = profile.startup;
  return (
    <section className="container startup-feature" aria-labelledby="startup-feature-heading">
      <div className="startup-feature-symbol" aria-hidden="true">
        <ShieldCheck size={32} strokeWidth={1.4} />
        <span>BV</span>
      </div>
      <div className="startup-feature-copy">
        <p className="startup-feature-eyebrow">{startup.eyebrow}</p>
        <h2 id="startup-feature-heading">{startup.heading}</h2>
        <p>{startup.description}</p>
        <span className="startup-feature-founder">Founded by {profile.name}</span>
      </div>
      <a className="startup-feature-link" href={startup.url}>
        {startup.linkLabel}
        <ArrowUpRight size={19} aria-hidden="true" />
      </a>
    </section>
  );
}
