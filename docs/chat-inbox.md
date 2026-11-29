# Guest chat and project inbox

The website keeps its existing theme. Public pages have a floating chat link; `/chat` asks for name/email and restores conversations with a 30-day HttpOnly cookie. The cookie is opaque, its hash is stored in PostgreSQL, and knowing an email does not grant access. Chat responses are `private, no-store`; an optional bounded transcript/draft cache lives only in the browser session storage. Ending a session revokes the cookie and clears that browser cache.

`/contact` accepts optional service, budget, timeline, and reference URL fields. Submission creates the contact request, initial message, conversation, and notification event in one transaction. The confirmation links to the same private conversation for replies. Existing contacts are imported into the inbox once per contact without duplicate messages.

## Public endpoints

- `GET /api/chat/session`: restore the current browser visitor and their conversations.
- `POST /api/chat/session`: validate name/email, apply global and per-email creation limits, and issue the guest cookie.
- `DELETE /api/chat/session`: revoke browser access.
- `GET /api/chat/threads/:id/messages?after=...&before=...`: guest-owned messages only. Initial reads load the latest 100 messages; older history and incremental reads use indexed numeric cursors.
- `POST /api/chat/threads/:id/messages`: an idempotent message with a UUID submission ID. Guest ownership is checked inside a transaction. Same-origin writes, bounded JSON, validation, and per-visitor/global send limits apply.

## Owner endpoints

- `POST /api/desk/session`: admin username/password authentication with throttling; returns an opaque persistent desktop token, revoked on logout or admin credential changes.
- `DELETE /api/desk/session`: revoke that token.
- `GET /api/desk/threads?q=&view=&offset=`: at most 100 summaries, queue totals, and pending alert metadata. All private endpoints require a bearer token, independently of website cookies.
- `GET /api/desk/threads/:id?after=&before=`: private brief, management fields, and message history.
- `PATCH /api/desk/threads/:id`: project stage and internal notes with a revision check; contact status is updated transactionally.
- `POST /api/desk/threads/:id/messages`: owner reply.
- `POST /api/desk/threads/:id/read`: acknowledge only through the supplied alert/message watermark. Events arriving later remain pending.

Desktop tokens are hashed at rest and bound to the current admin credential version. Guest APIs never return private notes or owner authentication material. Message retries do not create duplicate messages or alerts. Polling is incremental, pauses in hidden browser tabs, and backs off after errors. Native reminders are driven by unacknowledged events and continue until the relevant item is opened.

The separate Ubuntu Electron app lives in `desktop-local/`. The folder is explicitly ignored by Git and excluded from website type checks and formatting; it is local-only and is not part of the website deployment. See its private README for launching and Ubuntu integration.

Desktop owners can archive conversations without losing history, or permanently delete one after confirmation. `DELETE /api/desk/threads/[id]` requires an authenticated desktop session and the reviewed revision. Concurrent changes return 409. Deletion is transactional: messages and alerts cascade, and any linked contact request is removed so database setup cannot reimport it. Visitor identity and other conversations remain intact. Deploy the updated website before using Delete from Ducky Desk 1.0.2.
