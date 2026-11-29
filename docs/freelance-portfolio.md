# Freelance portfolio content

The existing theme, typography, colours, illustrations, and layout components are preserved. New Services and My works sections use the existing tool-card design.

## Research and content decisions

- [Upwork: How to create a freelance portfolio](https://www.upwork.com/resources/how-to-create-portfolio) recommends relevant examples and explaining the problem and contribution. Project cards include a description, useful outcome, skills, and a working link. The initial entries are documented personal projects, with no invented client names, reviews, or revenue claims.
- [Nielsen Norman Group: About Us information on websites](https://www.nngroup.com/articles/about-us-information-on-websites/) reports that clear explanations, authentic content, simple navigation, and accessible contact information support trust. The introduction names the services, leads to project enquiries, and keeps the real professional background visible.

These findings inform the content; they do not guarantee more enquiries or sales.

## Updating the portfolio

Use Admin → My works to add, search, edit, and publish projects. Each project supports a custom category, description, result, skills, up to eight links, and up to 12 uploaded images/screenshots/videos. Image uploads use the existing WebP optimizer. Videos support MP4 and WebM up to 50 MB each; playback supports byte ranges and metadata preloading. Drafts and staged uploads are private. Publication updates the works list and sitemap caches immediately.

The public `/works` page combines category selection with instant text search across project titles, descriptions, outcomes, and skills. Filtering runs locally without a network request on each keystroke. Each project opens a dedicated gallery page. Admin → Homepage retains the portfolio introduction and visibility control, linking to the separate page. Existing work entries migrate once, so future builds cannot duplicate entries or resurrect deleted projects.

Homepage version 4 upgrades earlier saved settings. Existing branding, experience, custom introductions, and hidden sections are retained. The store, checkout, payment APIs, orders workspace, and invoice code are removed. Existing sales data is preserved in older databases; no shop tables are created for new installations.
