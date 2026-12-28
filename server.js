const express = require('express');
const {Pool} = require('pg');

const app = express();
const hostname = process.env.APP_HOST ?? '127.0.0.1';
const port = 3001;
const lastVisitByIp = new Map();
const pool = new Pool({
    host: process.env.PGHOST ?? '127.0.0.1',
    port: Number(process.env.PGPORT ?? 5433),
    database: process.env.POSTGRES_DB,
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
});
pool.on('error', (error) => {
    console.error('PostgreSQL connection error:', error.message);
});

function renderPage(message, value = '') {
    return `
  <!doctype html>
  <html lang="mk">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Дигитална евиденција на посети</title>
      <style>
        body {
          margin: 0;
          min-height: 100vh;
          display: grid;
          place-items: center;
          background: #f0f4f2;
          color: #16352b;
          font-family: system-ui, sans-serif;
        }

        main {
          width: min(28rem, calc(100% - 2rem));
          text-align: center;
        }

        .counter {
          padding: 1.75rem;
          border-radius: 1rem;
          background: #16352b;
          color: white;
        }

        .counter strong {
          display: block;
          font-size: 4rem;
          line-height: 1.2;
        }
      </style>
    </head>
    <body>
      <main>
        <h1>Дигитална евиденција на посети</h1>
        <p class="counter">
          ${message}
          ${value === '' ? '' : `<strong>${value}</strong>`}
        </p>
      </main>
    </body>
  </html>
`;
}

app.get('/', async (req, res) => {
    const now = Date.now();

    if (now - (lastVisitByIp.get(req.ip) ?? 0) < 1000) {
        return res.status(429).type('html').send(renderPage('Почекај една секунда и пробај повторно.'));
    }

    lastVisitByIp.set(req.ip, now);

    const {rows} = await pool.query(`
        UPDATE visit_counter
        SET total = total + 1
        WHERE id = 1 RETURNING total
    `);

    res.type('html').send(renderPage('Вкупно посети', rows[0].total));
});

app.get('/health', async (req, res) => {
    try {
        await pool.query('SELECT 1');
        res.sendStatus(200);
    } catch {
        res.sendStatus(503);
    }
});

app.listen(port, hostname, () => {
    console.log(`Server is running on http://${hostname}:${port}`);
});
