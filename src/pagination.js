/**
 * Cursor-based pagination helper
 * @param {object} pool - pg Pool instance
 * @param {string} table - table name
 * @param {object} opts  - { cursor, limit }
 */
async function paginate(pool, table, { cursor, limit = 50 } = {}) {
  const safeLimit = Math.min(Number(limit) || 50, 200);
  let query, params;
  if (cursor) {
    const decodedCursor = Buffer.from(cursor, 'base64').toString('utf8');
    query = `SELECT * FROM ${table} WHERE id > $1 ORDER BY id ASC LIMIT $2`;
    params = [decodedCursor, safeLimit];
  } else {
    query = `SELECT * FROM ${table} ORDER BY id ASC LIMIT $1`;
    params = [safeLimit];
  }
  const { rows } = await pool.query(query, params);
  const nextCursor = rows.length === safeLimit
    ? Buffer.from(String(rows[rows.length - 1].id)).toString('base64')
    : null;
  return { data: rows, next_cursor: nextCursor, count: rows.length };
}

module.exports = { paginate };
