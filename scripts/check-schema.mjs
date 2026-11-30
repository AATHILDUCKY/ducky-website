/** Check new feature tables before a deployment is allowed to report success. */
export async function verifyApplicationSchema(db) {
  const expected = {
    admin_labels: ['kind', 'key', 'label'],
    contact_requests: ['project_type', 'budget', 'timeline', 'reference_url'],
    portfolio_works: ['id', 'status', 'links'],
    portfolio_assets: ['work_id', 'ready', 'data'],
    chat_visitors: ['token_hash', 'expires_at'],
    client_threads: ['visitor_id', 'contact_id', 'state', 'note', 'admin_seen_message_id'],
    client_messages: ['thread_id', 'submission_id', 'sender'],
    client_alerts: ['thread_id', 'acknowledged_at'],
    client_rate_limits: ['attempts', 'window_start'],
    desk_sessions: ['token_hash', 'credential_version', 'expires_at'],
  };
  const rows = (
    await db.query(
      'SELECT table_name,column_name FROM information_schema.columns WHERE table_schema=current_schema() AND table_name=ANY($1::text[])',
      [Object.keys(expected)],
    )
  ).rows;
  const available = new Set(rows.map((row) => row.table_name + '.' + row.column_name));
  const missing = Object.entries(expected).flatMap(([table, columns]) =>
    columns
      .filter((column) => !available.has(table + '.' + column))
      .map((column) => table + '.' + column),
  );
  if (missing.length) throw new Error('Database upgrade incomplete: ' + missing.join(', '));
}
