import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { profile, posts, pages, postContent } from '@/lib/content';
import { ContactSections } from '@/components/contact-sections';
import { ToolsSections } from '@/components/tools-sections';
import { ResearchSections } from '@/components/research-sections';
import { AboutSections } from '@/components/about-sections';
import { HomeSections } from '@/components/home-sections';
import { Markdown } from '@/components/markdown';
import { BlogCatalog } from '@/components/blog-catalog';
import { SecurityProjects } from '@/components/security-projects';
import { ProjectDetails } from '@/components/project-details';
import tools from '@/content/tools.json';
export const dynamicParams = false;
export function generateStaticParams() {
  return pages
    .map((p) => ({ path: p.path === '/' ? [] : p.path.split('/').filter(Boolean) }))
    .concat(posts.map((p) => ({ path: ['blog', p.slug] })));
}
type Props = { params: Promise<{ path?: string[] }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const route = '/' + ((await params).path || []).join('/');
  const item = posts.find((p) => p.path === route) || pages.find((p) => p.path === route);
  return {
    title:
      route === '/'
        ? { absolute: 'Aathil Ducky — Security Engineer & Cybersecurity Enthusiast' }
        : item?.title,
    description: route === '/' ? profile.description : item?.description,
    alternates: { canonical: route },
    openGraph: { title: item?.title, description: item?.description, url: route },
  };
}
export default async function Page({ params }: Props) {
  const route = '/' + ((await params).path || []).join('/');
  const post = posts.find((p) => p.path === route);
  const page = pages.find((p) => p.path === route);
  const project = route.startsWith('/works/')
    ? tools.items.find((item) => route === `/works/${item.id}`)
    : undefined;
  if (!post && !page) notFound();
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': profile.url + '/#person',
    name: profile.fullName,
    alternateName: profile.name,
    url: profile.url,
    jobTitle: profile.role,
    worksFor: { '@type': 'Organization', name: profile.company },
    affiliation: {
      '@type': 'Organization',
      '@id': profile.startup.url + '#organization',
      name: profile.startup.name,
      url: profile.startup.url,
      founder: { '@type': 'Person', '@id': profile.url + '/#person' },
    },
    description: profile.description,
    sameAs: [profile.github, profile.linkedin, profile.youtube],
    knowsAbout: profile.focus,
  };
  const schema = post
    ? {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: post.title,
        datePublished: post.date,
        dateModified: post.modified,
        description: post.description,
        url: post.url,
        author: person,
        mainEntityOfPage: post.url,
      }
    : project
      ? {
          '@context': 'https://schema.org',
          '@type': 'SoftwareSourceCode',
          name: project.title,
          description: project.description,
          codeRepository: project.source,
          programmingLanguage: project.tags[0],
          url: profile.url + route,
          author: person,
        }
      : person;
  return (
    <main
      id="main"
      data-page={route === '/' ? 'home' : route === '/blog' ? 'blog' : post ? 'post' : 'page'}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
      />
      {route === '/' ? (
        <HomeSections />
      ) : route === '/contact' ? (
        <ContactSections />
      ) : route === '/tools' ? (
        <ToolsSections />
      ) : route === '/research' ? (
        <ResearchSections />
      ) : route === '/about' ? (
        <AboutSections />
      ) : route === '/works' ? (
        <div className="container security-works-page section">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <a href="/">Home</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Security projects</span>
          </nav>
          <p className="section-index">SELECTED SECURITY PROJECTS</p>
          <h1>
            Security work.
            <br />
            <span className="accent">Open to inspection.</span>
          </h1>
          <p>
            Tools for reconnaissance, identity, and application security, with source code and
            practical project notes.
          </p>
          <SecurityProjects context="works" ids={tools.items.map((item) => item.id)} />
        </div>
      ) : project ? (
        <ProjectDetails project={project} />
      ) : post ? (
        <article className="article">
          <a className="eyebrow" href="/blog">
            WRITEUPS / FIELD NOTES
          </a>
          <h1>{post.title}</h1>
          <p className="intro">{post.description}</p>
          <p className="article-category">
            {post.category} · {post.readTime} min read
          </p>
          <div className="byline">
            <img src="/portrait.webp" width="44" height="44" alt="Aathil Ahamed" />
            <div>
              <strong>Aathil Ducky</strong>
              <br />
              Security Engineer at Welford Systems · {post.date?.slice(0, 10)}
            </div>
          </div>
          <Markdown content={postContent(post.slug).replace(/^# [^\n]+\n+/, '')} />
          <aside className="author-note">
            Written by Aathil Ducky, cybersecurity researcher and enthusiast, currently working as a
            Security Engineer at Welford Systems.
          </aside>
          <div className="article-related-links">
            <a href="/blog">All security writeups</a>
            <a href="/research">Security research</a>
            <a href={'/markdown/' + post.slug + '.md'}>Read as Markdown</a>
          </div>
        </article>
      ) : route === '/blog' ? (
        <div className="container app-theme supplemental-page">
          <div className="page-heading">
            <span className="eyebrow">WRITEUPS / RESEARCH, PROJECTS & NOTES</span>
            <h1>
              Learning
              <br />
              out loud<span className="accent">.</span>
            </h1>
            <p>
              Security engineering notes, lab walkthroughs, and lessons from investigating how
              systems behave.
            </p>
          </div>
          <BlogCatalog posts={posts} />
        </div>
      ) : (
        <section className="article">
          <p className="eyebrow">AATHIL DUCKY / {route.split('/')[1].toUpperCase()}</p>
          <div className="role-note">
            Cybersecurity researcher & enthusiast · Currently Security Engineer at Welford Systems
          </div>
          <Markdown content={page!.content} />
        </section>
      )}
      {route !== '/' &&
        route !== '/blog' &&
        route !== '/about' &&
        route !== '/research' &&
        route !== '/tools' &&
        route !== '/contact' && (
          <section className="contact-banner">
            <p className="eyebrow">LET’S CONNECT</p>
            <h2>
              Better security starts
              <br />
              <span className="outline">with a conversation.</span>
            </h2>
            <a className="button" href={'mailto:' + profile.email}>
              {profile.email}
            </a>
          </section>
        )}
    </main>
  );
}
