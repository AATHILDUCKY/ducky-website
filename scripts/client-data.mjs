/** Carry existing contact requests into the desktop inbox without duplicating them. */
export async function installClientInbox(db) {
  const threads =
    await db.query(`INSERT INTO client_threads(contact_id,name,email,subject,source,state,note,created_at,updated_at)
 SELECT c.id,c.name,c.email,c.subject,'contact',CASE c.status WHEN 'resolved' THEN 'completed' WHEN 'archived' THEN 'archived' WHEN 'in_progress' THEN 'active' ELSE 'inbox' END,c.admin_note,c.created_at,c.updated_at FROM contact_requests c WHERE NOT EXISTS(SELECT 1 FROM client_threads t WHERE t.contact_id=c.id) ON CONFLICT(contact_id) DO NOTHING RETURNING id,contact_id,state`);
  for (const thread of threads.rows) {
    await db.query(
      "INSERT INTO client_messages(thread_id,sender,content,submission_id,created_at) SELECT $1,'visitor',message,id,created_at FROM contact_requests WHERE id=$2",
      [thread.id, thread.contact_id],
    );
    if (thread.state === 'inbox')
      await db.query("INSERT INTO client_alerts(thread_id,kind) VALUES($1,'contact')", [thread.id]);
  }
  await db.query('DELETE FROM desk_sessions WHERE expires_at<now()');
}
