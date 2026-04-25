const express = require('express');
const { Pool } = require('pg');
const app = express();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// FIXED: Use parameterized query to prevent SQL injection
app.get('/users', async (req, res) => {
  const { id } = req.query;
  if (id) {
    const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
    return res.json(rows);
  }
  const { rows } = await pool.query('SELECT * FROM users');
  res.json(rows);
});

app.listen(3000);
