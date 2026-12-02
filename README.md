# Aathil Ducky — static security research website

Next.js static export for Aathil Ducky, cybersecurity researcher and enthusiast, currently working as a Security Engineer at Welford Systems.

```bash
npm ci
npm run dev
npm run build
npm start
```

`npm run build` creates the deployable `out/` directory. `npm start` serves that directory locally on port 3000. No database, credentials, admin server, or desktop app is required. Deploy only `out/`, never the project directory or its private environment files.

## Editing content

- `content/site.json`: public profile, current role, social links, navigation.
- `content/posts.json`: article metadata, dates, canonical URLs, and exact original slugs.
- `content/posts/*.md`: full article bodies in Markdown; rendered with HTML disabled.
- `content/pages.json`: page content and metadata.
- `content/imported-pages.json`: unmodified source page content before the security positioning update.
- `content/import-report.json`: source URLs and discovered media inventory.

The published site focuses on security: six selected GitHub projects, security research, CTF practice, and security engineering notes. Unrelated article and portfolio metadata is preserved in `content/archive/`; original Markdown and imported content remain in the repository. Archived content is excluded from public routes, feeds, and generated Markdown. Replace the previous deployment with the new `out/` export so stale archived pages are removed. Tool links use the actual GitHub repositories rather than assuming separately hosted demos are available. Email and social links provide contact.

Add a post by adding its Markdown file and matching metadata in `content/posts.json`, then rebuild. JSON is the source of truth for metadata. Imported media keeps its original `/media/<id>` or `/work-media/<id>` URL.

## AI and search discovery

Builds generate `/data/site.json`, `/data/posts.json`, `/data/pages.json`, `/data/tools.json`, `/markdown/<slug>.md`, `/llms.txt`, `/llms-full.txt`, `/sitemap.xml`, `/robots.txt`, and `/feed.xml`. Semantic HTML, canonical links, Person and BlogPosting structured data identify the author and current employer. These public resources help crawlers and agents read and cite the site; inclusion in GPT, Gemini, or search results is not guaranteed.

## Hosting and security

Use HTTPS. Cloudflare Pages supports the generated `out/_headers` file. For Nginx, include the generated `deploy/nginx-headers.conf` in the server block and serve `out` with:

```nginx
root /path/to/out;
location / { try_files $uri $uri.html $uri/index.html =404; }
include /path/to/deploy/nginx-headers.conf;
```

The build generates script hashes for the Content Security Policy. Regenerate and deploy headers together with each export. Other hosts must apply the equivalent generated headers from `deploy/security-headers.json`. Headers in Next.js config do not run on a static host. Separately hosted tools may need their own CSP if deployed later.

The former app source was backed up outside this checkout at `/tmp/ducky-static-migration-backup` before conversion. That temporary backup is local and is not deployed. Existing ignored database backups and environment files are not part of the static site.

## Original theme and widths

`public/theme/live.css` is the original theme downloaded from aathilducky.com, including its responsive container widths, fonts, and gutters. `components/theme-frame.tsx` follows the original header and footer markup. The adapted homepage sections live in `content/home-layout.json`; they were imported from the public site with scripts, forms, embedded frames, and event handler attributes removed. `app/globals.css` contains only small static-renderer adjustments. Keep the original theme file when editing content to retain the live site's proportions.

The About page renders from `components/about-sections.tsx` using the original stylesheet in `public/theme/about.css`, with security experience first and development background in an expandable section. `content/about-layout.json` remains an import reference.

Research page copy, focus areas, and featured writeup slugs are editable in `content/research.json`. The page uses the original Research theme stylesheet at `public/theme/research.css`, retains the shared public widths, and renders links to existing published posts. Public page data is updated in `content/pages.json` for crawler and agent access.

The Writeups directory uses the live blog’s exact heading and dedicated styles in `public/theme/blog.css`, with the published security posts, working category filters, and search. The Tools directory uses the shared original theme; edit its entries in `content/tools.json`. Tool search, category filtering, result counts, empty states, and reset controls run in the browser. Each project includes its format, output, limitations, repository, and an implementation link. Project notes live under `/works/<project-id>`.

The Contact page uses the original contact-panel and topic-card theme. Edit its copy in `content/contact.json` and its email/social destinations in `content/site.json`. Visitors can open their email app, copy the email address, or visit social profiles. Clipboard failures show a clear fallback message. The page requires no form service or database.

BlackVectr startup attribution is configured in `content/site.json` under `startup`. The shared founder feature and footer link render as standard anchors in every exported page, with additional contextual links on Home, About, Research, and Contact. The JSON profile, structured data, and `llms.txt` identify the startup separately from the Welford Systems employer role. Links have no `nofollow`, `sponsored`, or `ugc` attributes; ranking or third-party authority scores are not guaranteed.

## Security project curation

`content/tools.json` is the single source for the tool directory, selected project cards, project detail pages, and the public tool data. Home and Research highlight the three substantial reconnaissance projects; the directory contains all six selected security tools. The review rationale and publishing changes are recorded in [docs/security-content-review.md](docs/security-content-review.md).
