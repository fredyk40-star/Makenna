import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { closeTiDBPool, getTiDBPool, isTiDBConfigured } from '../api/_lib/tidb-client.js';

const schemaPath = fileURLToPath(new URL('../tidb-schema.sql', import.meta.url));

const isAdditiveStatement = (statement) => {
  const normalized = statement.replace(/\s+/g, ' ').trim().toUpperCase();
  return /^CREATE DATABASE IF NOT EXISTS MAKENNA(?: CHARACTER SET UTF8MB4)?$/.test(normalized)
    || normalized === 'USE MAKENNA'
    || /^CREATE TABLE IF NOT EXISTS [A-Z0-9_]+ \(/.test(normalized)
    || /^CREATE INDEX IF NOT EXISTS [A-Z0-9_]+ ON [A-Z0-9_]+ \(/.test(normalized)
    || /^ALTER TABLE [A-Z0-9_]+ ADD COLUMN IF NOT EXISTS /.test(normalized);
};

async function applySchema() {
  if (!isTiDBConfigured()) {
    throw new Error('Set TIDB_HOST, TIDB_USER, TIDB_PASSWORD, and TIDB_DATABASE in .env first.');
  }
  if (process.env.TIDB_DATABASE.toLowerCase() !== 'makenna') {
    throw new Error('TIDB_DATABASE must be "makenna" to match tidb-schema.sql.');
  }

  // The path is fixed to the canonical schema file shipped with the project.
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  const source = await readFile(schemaPath, 'utf8');
  const statements = source
    .replace(/^\s*--.*$/gm, '')
    .split(';')
    .map(statement => statement.trim())
    .filter(Boolean);

  const unsupportedIndex = statements.findIndex(statement => !isAdditiveStatement(statement));
  if (unsupportedIndex !== -1) {
    throw new Error(
      `Refusing to run non-additive or unsupported SQL statement #${unsupportedIndex + 1}. Review it manually.`,
    );
  }

  const pool = getTiDBPool();
  if (!pool) throw new Error('Could not create the TiDB connection pool.');
  const connection = await pool.getConnection();
  try {
    for (const statement of statements) {
      await connection.query(statement);
    }
    const [tables] = await connection.query("SHOW TABLES LIKE 'push_%'");
    const tableNames = tables.map(row => Object.values(row)[0]);
    const missingTables = ['push_subscriptions', 'push_delivery_events']
      .filter(table => !tableNames.includes(table));
    if (missingTables.length) {
      throw new Error(`Schema ran but these push tables are missing: ${missingTables.join(', ')}.`);
    }
    console.info(
      `Applied ${statements.length} additive schema statements to TiDB database "makenna"; push tables verified.`,
    );
  } finally {
    connection.release();
    await closeTiDBPool();
  }
}

applySchema().catch((error) => {
  console.error(`TiDB schema application failed: ${error.message}`);
  process.exitCode = 1;
});
