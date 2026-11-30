# Reusable admin categories and tags

Project and post editors share a persistent label library. Categories stay single-select for the public category filters; projects can have up to 16 skill/tool tags and posts up to 12 tags.

Type to filter suggestions immediately. Select a suggestion, or press Enter/comma to create a tag. Paste comma-separated tags, remove chips with their × button, and use arrow keys/Enter to select suggestions. Saving also includes a tag still being typed, including Ctrl+S in the post editor. New categories and tags are remembered after a successful save. Removing a chip only removes its association with that item.

New labels are saved in the same database transaction as the project/post. Normalized case and whitespace prevent duplicate entries such as `SEO` and `seo`; existing spelling is reused. Labels remain available after the original item is deleted. Suggestions load once with the authenticated editor and filter locally without a request per keystroke.

`npm run build` creates `admin_labels` and imports categories and tags from existing posts/projects idempotently. Suggested starter tags include `webdevelopment`, `SEO`, `CMS`, and `AI video editing`. The normal schema verifier checks the new table before the build reports success. Deploy the updated website and restart its service to activate the controls.
