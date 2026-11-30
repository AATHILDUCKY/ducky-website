# Work URLs and media

Work detail URLs now use a stable slug derived from the project title, for example
`/works/client-security-dashboard`. Slugs are lowercase, use hyphens, are unique with a
numeric suffix when needed, and are generated only the first time a project is saved so a title
edit does not silently break an existing link. Old UUID URLs still redirect to the canonical slug.

This follows Google Search Central's guidance to use descriptive words and hyphens instead of
long IDs or underscores: <https://developers.google.com/search/docs/crawling-indexing/url-structure>.

Project media accepts validated image uploads (converted to WebP) and recognized video
containers, including MP4, WebM, QuickTime, 3GP, AVI, Ogg, and MPEG, up to 20 MB per video.
The server checks container signatures and never trusts a filename or browser MIME header. A
browser may still lack a codec for a particular file; MP4 and WebM are the safest choices for
cross-browser playback, as documented by MDN:
<https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Containers>.

Published media is served with byte-range support for seeking. The detail page presents all
attachments in one keyboard-accessible carousel with previous/next controls, position status,
dot navigation, alt text, and an image expand link.
