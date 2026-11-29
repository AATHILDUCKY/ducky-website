import { pool } from '@/lib/db';
import { apiRun, apiJson, requireDesk } from '@/lib/client-api';
export async function GET(request: Request) {
  return apiRun(async () => {
    await requireDesk(request);
    const url = new URL(request.url),
      q = (url.searchParams.get('q') || '').slice(0, 200),
      offset = Math.min(
        10000,
        Math.max(0, Math.trunc(Number(url.searchParams.get('offset')) || 0)),
      );
    const view = url.searchParams.get('view') || '';
    const state = ['inbox', 'queued', 'active', 'completed', 'archived'].includes(view) ? view : '';
    const source = view === 'chats' ? 'chat' : view === 'projects' ? 'contact' : '';
    const [threads, counts, alerts] = await Promise.all([
      pool.query(
        `SELECT t.id,t.name,t.email,t.subject,t.source,t.state,t.note,t.updated_at,t.contact_id,c.project_type,c.budget,c.timeline,
 (SELECT content FROM client_messages m WHERE m.thread_id=t.id ORDER BY id DESC LIMIT 1) AS preview,
 (SELECT count(*)::int FROM client_alerts a WHERE a.thread_id=t.id AND acknowledged_at IS NULL) AS unread,
 (SELECT coalesce(max(id),0)::text FROM client_alerts a WHERE a.thread_id=t.id AND acknowledged_at IS NULL) AS alert_id
 FROM client_threads t LEFT JOIN contact_requests c ON c.id=t.contact_id WHERE ($3='' OR t.state=$3) AND ($4='' OR t.source=$4) AND ($1='' OR t.name ILIKE '%'||$1||'%' OR t.email ILIKE '%'||$1||'%' OR t.subject ILIKE '%'||$1||'%') ORDER BY t.updated_at DESC,t.id DESC LIMIT 100 OFFSET $2`,
        [q, offset, state, source],
      ),
      pool.query('SELECT state,count(*)::int AS count FROM client_threads GROUP BY state'),
      pool.query(
        'SELECT a.thread_id,count(*)::int AS count,max(a.id)::text AS id FROM client_alerts a WHERE acknowledged_at IS NULL GROUP BY thread_id ORDER BY max(a.id) DESC LIMIT 100',
      ),
    ]);
    return apiJson({
      threads: threads.rows,
      counts: counts.rows,
      alerts: alerts.rows,
      hasMore: threads.rows.length === 100,
      offset,
    });
  });
}
