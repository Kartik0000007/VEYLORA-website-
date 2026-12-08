require('dotenv').config();
const { Client } = require('pg');

(async () => {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  await client.query('SET search_path TO public');
  const before = await client.query("SELECT current_setting('search_path') AS sp");
  console.log('BEFORE', before.rows[0].sp);

  const term = await client.query(
    'SELECT pg_terminate_backend(pid) AS terminated FROM pg_stat_activity WHERE datname = current_database() AND pid <> pg_backend_pid()'
  );
  console.log('TERMINATED', term.rows.filter((r) => r.terminated).length);
  await client.end();

  const check = new Client({ connectionString: process.env.DATABASE_URL });
  await check.connect();
  const after = await check.query("SELECT current_setting('search_path') AS sp, current_schema() AS sch");
  console.log('AFTER', JSON.stringify(after.rows[0]));
  const tables = await check.query(
    "SELECT table_schema, table_name FROM information_schema.tables WHERE table_name IN ('products','categories','settings','newsletter_subscribers','admins') ORDER BY 1,2"
  );
  console.log('TABLES', JSON.stringify(tables.rows));
  await check.end();
})().catch((err) => {
  console.error('FAIL', err.message);
  process.exit(1);
});
