import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { Pool } from 'pg';

// Run explicitly with a local PostgreSQL role that can create temporary test databases:
// node --env-file=.env --import tsx --test tests/setup-db.integration.ts
test('setup removes retired forum data and preserves authored blog content across builds', async () => {
  const admin = new Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
  const name = 'ducky_setup_test_' + randomUUID().replaceAll('-', '');
  let fixture: Pool | undefined;
  let created = false;
  try {
    await admin.query(`CREATE DATABASE "${name}"`);
    created = true;
    const connection = new URL(process.env.DATABASE_URL!);
    connection.pathname = '/' + name;
    fixture = new Pool({ connectionString: connection.href, max: 1 });
    const setup = () =>
      promisify(execFile)(process.execPath, ['scripts/setup-db.mjs'], {
        env: { ...process.env, DATABASE_URL: connection.href },
      });
    await setup();
    assert.equal(
      (await fixture.query('SELECT count(*)::int AS count FROM posts')).rows[0].count,
      0,
    );
    await fixture.query(
      "INSERT INTO posts(slug,title,excerpt,content,category,tags) VALUES('authored-test','Authored article','Excerpt','Real content','Custom legacy category',ARRAY['Legacy reusable tag','legacy reusable tag'])",
    );
    const importedWorks = (await fixture.query('SELECT id,title FROM portfolio_works ORDER BY id'))
      .rows;
    assert.equal(importedWorks.length, 3);
    const legacyAsset = (
      await fixture.query(
        "INSERT INTO portfolio_assets(work_id,filename,mime,data,ready) VALUES($1,'legacy.webp','image/webp',decode('00','hex'),true) RETURNING id",
        [importedWorks[0].id],
      )
    ).rows[0].id;
    await fixture.query('ALTER TABLE portfolio_assets DROP COLUMN ready');
    const contactId = (
      await fixture.query(
        "INSERT INTO contact_requests(submission_id,name,email,subject,message) VALUES($1,'Legacy client','legacy@example.com','A project enquiry','A detailed project request.') RETURNING id",
        [randomUUID()],
      )
    ).rows[0].id;
    const retiredTables = [
      'forum_posts',
      'forum_replies',
      'forum_likes',
      'forum_reply_limits',
      'forum_like_limits',
      'forum_feed_snapshots',
    ];
    const retiredFunctions = [
      'forum_reply_counter',
      'forum_like_counter',
      'forum_post_slug_default',
      'forum_reply_thread',
    ];
    for (const table of retiredTables) {
      await fixture.query(`CREATE TABLE ${table}(id integer PRIMARY KEY)`);
      await fixture.query(`INSERT INTO ${table} VALUES(1)`);
    }
    await fixture.query(
      'ALTER TABLE forum_replies ADD COLUMN post_id integer REFERENCES forum_posts(id)',
    );
    for (const fn of retiredFunctions) {
      await fixture.query(
        `CREATE FUNCTION ${fn}() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RETURN NEW; END $$`,
      );
    }
    await fixture.query(
      'CREATE TRIGGER forum_reply_counter_trigger AFTER INSERT ON forum_replies FOR EACH ROW EXECUTE FUNCTION forum_reply_counter()',
    );
    const before = (await fixture.query('SELECT * FROM posts')).rows;
    await setup();
    assert.deepEqual((await fixture.query('SELECT * FROM posts')).rows, before);
    assert.equal(
      (await fixture.query('SELECT ready FROM portfolio_assets WHERE id=$1', [legacyAsset])).rows[0]
        .ready,
      true,
    );
    assert.equal(
      (
        await fixture.query(
          "INSERT INTO portfolio_assets(work_id,filename,mime,data) VALUES($1,'new.webp','image/webp',decode('00','hex')) RETURNING ready",
          [importedWorks[0].id],
        )
      ).rows[0].ready,
      false,
    );

    assert.deepEqual(
      (
        await fixture.query(
          "SELECT tablename FROM pg_tables WHERE schemaname='public' AND starts_with(tablename,'forum_')",
        )
      ).rows,
      [],
    );
    assert.deepEqual(
      (
        await fixture.query(
          "SELECT proname FROM pg_proc WHERE pronamespace='public'::regnamespace AND starts_with(proname,'forum_')",
        )
      ).rows,
      [],
    );
    assert.deepEqual(
      (await fixture.query('SELECT id,title FROM portfolio_works ORDER BY id')).rows,
      importedWorks,
    );
    const importedThread = (
      await fixture.query('SELECT id FROM client_threads WHERE contact_id=$1', [contactId])
    ).rows[0];
    assert.ok(importedThread);
    assert.equal(
      (
        await fixture.query(
          'SELECT count(*)::int AS count FROM client_messages WHERE thread_id=$1',
          [importedThread.id],
        )
      ).rows[0].count,
      1,
    );
    await setup();
    assert.equal(
      (
        await fixture.query(
          'SELECT count(*)::int AS count FROM client_threads WHERE contact_id=$1',
          [contactId],
        )
      ).rows[0].count,
      1,
    );
    assert.equal(
      (
        await fixture.query(
          'SELECT count(*)::int AS count FROM client_messages WHERE thread_id=$1',
          [importedThread.id],
        )
      ).rows[0].count,
      1,
    );
    await fixture.query('DELETE FROM portfolio_works');
    await fixture.query('DELETE FROM posts');
    await setup();
    assert.equal(
      (
        await fixture.query(
          "SELECT count(*)::int AS count FROM admin_labels WHERE kind='tag' AND key='legacy reusable tag'",
        )
      ).rows[0].count,
      1,
    );
    assert.equal(
      (
        await fixture.query(
          "SELECT label FROM admin_labels WHERE kind='category' AND key='custom legacy category'",
        )
      ).rows[0].label,
      'Custom legacy category',
    );
    assert.equal(
      (await fixture.query('SELECT count(*)::int AS count FROM portfolio_works')).rows[0].count,
      0,
    );
    assert.equal(
      (await fixture.query('SELECT count(*)::int AS count FROM posts')).rows[0].count,
      0,
    );
  } finally {
    await fixture?.end();
    if (created) await admin.query(`DROP DATABASE "${name}"`);
    await admin.end();
  }
});
