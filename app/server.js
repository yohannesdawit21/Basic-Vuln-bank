const crypto = require('crypto');
const express = require('express');
const expressLayouts = require('express-ejs-layouts');
const path = require('path');
const session = require('express-session');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = Number(process.env.PORT || 3000);
const DB_PATH = path.join(__dirname, 'lab.db');
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const USE_SECURE_COOKIES = process.env.COOKIE_SECURE === 'true';
const SEARCH_TEACHING_FLAG = 'CTF{query_treated_as_data}';
const COMMENTS_TEACHING_FLAG = 'CTF{stored_markup_rendered_safe}';
const ADMIN_TEACHING_FLAG = 'CTF{admin_access_enforced}';
const db = new sqlite3.Database(DB_PATH);

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const derivedKey = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derivedKey}`;
}

function verifyPassword(password, storedHash = '') {
  const [salt, expectedHash] = storedHash.split(':');

  if (!salt || !expectedHash) {
    return false;
  }

  const candidateHash = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(candidateHash, 'hex'), Buffer.from(expectedHash, 'hex'));
}

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function onRun(err) {
      if (err) {
        reject(err);
        return;
      }

      resolve(this);
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) {
        reject(err);
        return;
      }

      resolve(row);
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) {
        reject(err);
        return;
      }

      resolve(rows);
    });
  });
}

async function ensureColumn(tableName, columnName, definition) {
  const columns = await all(`PRAGMA table_info(${tableName})`);
  const hasColumn = columns.some((column) => column.name === columnName);

  if (!hasColumn) {
    await run(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${definition}`);
  }
}

async function bootstrapDatabase() {
  await run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT,
      role TEXT NOT NULL DEFAULT 'user'
    )
  `);
  await ensureColumn('users', 'password_hash', 'TEXT');
  await ensureColumn('users', 'role', "TEXT NOT NULL DEFAULT 'user'");

  await run(`
    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY,
      comment TEXT NOT NULL
    )
  `);

  const seededUsers = [
    { username: 'admin', password: 'Admin123', role: 'admin' },
    { username: 'user', password: 'user123', role: 'user' }
  ];

  for (const user of seededUsers) {
    const existingUser = await get('SELECT id, password_hash FROM users WHERE username = ?', [user.username]);
    const passwordHash = existingUser && existingUser.password_hash ? existingUser.password_hash : hashPassword(user.password);

    if (existingUser) {
      await run('UPDATE users SET password_hash = ?, role = ? WHERE id = ?', [passwordHash, user.role, existingUser.id]);
    } else {
      await run(
        'INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)',
        [user.username, passwordHash, user.role]
      );
    }
  }

  await run('DELETE FROM comments WHERE comment LIKE ?', ['%<script%']);
  const commentCount = await get('SELECT COUNT(*) AS count FROM comments');

  if (!commentCount || commentCount.count === 0) {
    await run('INSERT INTO comments (comment) VALUES (?)', ['Welcome to the secured comments board.']);
    await run('INSERT INTO comments (comment) VALUES (?)', ['Input is escaped before it is displayed.']);
  }
}

function requireLogin(req, res, next) {
  if (!req.session.user) {
    return res.status(401).render('login', { error: 'Please log in to continue.' });
  }

  return next();
}

function requireAdmin(req, res, next) {
  if (!req.session.user) {
    return res.status(401).render('login', { error: 'Please log in with an admin account.' });
  }

  if (req.session.user.role !== 'admin') {
    return res.status(403).render('admin', { users: [], comments: [], error: 'You do not have access to the admin panel.' });
  }

  return next();
}

app.disable('x-powered-by');
app.set('env', process.env.NODE_ENV || 'production');
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layout');
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public'), { index: false }));
app.use('/public', express.static(path.join(__dirname, 'public')));
app.use(
  session({
    name: 'vulnreport.sid',
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: USE_SECURE_COOKIES,
      maxAge: 1000 * 60 * 60
    }
  })
);
app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  next();
});

app.get('/', (req, res) => {
  res.render('home');
});

app.get('/labs', (req, res) => {
  res.render('labs');
});

app.get('/labs/:id', (req, res) => {
  const labId = req.params.id;
  const allowedLabs = new Set(['1', '2', '3', '4']);

  if (!allowedLabs.has(labId)) {
    return res.status(404).send('Lab not found');
  }

  return res.render(`labs${labId}`, { labId });
});

app.get('/login', (req, res) => {
  if (req.session.user) {
    return res.redirect(req.session.user.role === 'admin' ? '/admin' : '/labs');
  }

  return res.render('login', { error: null });
});

app.post('/login', async (req, res) => {
  const username = String(req.body.username || '').trim();
  const password = String(req.body.password || '');

  if (!username || !password) {
    return res.status(400).render('login', { error: 'Username and password are required.' });
  }

  try {
    const user = await get('SELECT id, username, password_hash, role FROM users WHERE username = ?', [username]);

    if (!user || !verifyPassword(password, user.password_hash)) {
      return res.status(401).render('login', { error: 'Invalid credentials.' });
    }

    req.session.regenerate((sessionErr) => {
      if (sessionErr) {
        res.status(500).render('login', { error: 'Unable to start a session right now.' });
        return;
      }

      req.session.user = {
        id: user.id,
        username: user.username,
        role: user.role || 'user'
      };

      res.redirect(user.role === 'admin' ? '/admin' : '/labs');
    });
  } catch (err) {
    res.status(500).render('login', { error: 'Authentication failed due to a server error.' });
  }
});

app.post('/logout', requireLogin, (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
});

app.get('/search', async (req, res) => {
  const rawQuery = String(req.query.q || '').trim();
  const query = rawQuery.slice(0, 64);
  const looksLikeClassicSqli = /'\s*or\s*'1'\s*=\s*'1/i.test(query);
  const flagAttempt = String(req.query.flag || '').trim();
  const flagSolved = looksLikeClassicSqli && flagAttempt === SEARCH_TEACHING_FLAG;

  try {
    const results = query
      ? await all('SELECT username FROM users WHERE username LIKE ? ESCAPE \'\\\' ORDER BY username', [`%${query.replace(/[%_\\]/g, '\\$&')}%`])
      : [];

    res.render('search', {
      query,
      results,
      looksLikeClassicSqli,
      flagAttempt,
      flagSolved,
      teachingFlag: SEARCH_TEACHING_FLAG
    });
  } catch (err) {
    res.status(500).render('search', {
      query,
      results: [],
      error: 'Search is temporarily unavailable.',
      looksLikeClassicSqli,
      flagAttempt,
      flagSolved,
      teachingFlag: SEARCH_TEACHING_FLAG
    });
  }
});

app.get('/comments', async (req, res) => {
  const challengeUnlocked = req.query.challenge === 'xss';
  const flagAttempt = String(req.query.flag || '').trim();
  const flagSolved = challengeUnlocked && flagAttempt === COMMENTS_TEACHING_FLAG;

  try {
    const comments = await all('SELECT id, comment FROM comments ORDER BY id DESC');
    res.render('comments', {
      comments,
      error: null,
      challengeUnlocked,
      flagAttempt,
      flagSolved,
      teachingFlag: COMMENTS_TEACHING_FLAG
    });
  } catch (err) {
    res.status(500).render('comments', {
      comments: [],
      error: 'Unable to load comments right now.',
      challengeUnlocked,
      flagAttempt,
      flagSolved,
      teachingFlag: COMMENTS_TEACHING_FLAG
    });
  }
});

app.post('/comments', async (req, res) => {
  const rawComment = String(req.body.comment || '').trim();
  const looksLikeScriptPayload = /<script|javascript:|onerror=|onload=/i.test(rawComment);

  if (!rawComment) {
    const comments = await all('SELECT id, comment FROM comments ORDER BY id DESC');
    return res.status(400).render('comments', {
      comments,
      error: 'Please enter a comment before submitting.',
      challengeUnlocked: false,
      flagAttempt: '',
      flagSolved: false,
      teachingFlag: COMMENTS_TEACHING_FLAG
    });
  }

  const sanitizedComment = escapeHtml(rawComment).slice(0, 500);

  try {
    await run('INSERT INTO comments (comment) VALUES (?)', [sanitizedComment]);
    res.redirect(looksLikeScriptPayload ? '/comments?challenge=xss#flag-challenge' : '/comments#comments-board');
  } catch (err) {
    const comments = await all('SELECT id, comment FROM comments ORDER BY id DESC');
    res.status(500).render('comments', {
      comments,
      error: 'Unable to save your comment right now.',
      challengeUnlocked: looksLikeScriptPayload,
      flagAttempt: '',
      flagSolved: false,
      teachingFlag: COMMENTS_TEACHING_FLAG
    });
  }
});

app.get('/admin', requireAdmin, async (req, res) => {
  const flagAttempt = String(req.query.flag || '').trim();
  const flagSolved = flagAttempt === ADMIN_TEACHING_FLAG;

  try {
    const users = await all('SELECT username, role FROM users ORDER BY username');
    const comments = await all('SELECT id, comment FROM comments ORDER BY id DESC');
    res.render('admin', {
      users,
      comments,
      error: null,
      challengeUnlocked: true,
      flagAttempt,
      flagSolved,
      teachingFlag: ADMIN_TEACHING_FLAG
    });
  } catch (err) {
    res.status(500).render('admin', {
      users: [],
      comments: [],
      error: 'Unable to load the admin dashboard.',
      challengeUnlocked: true,
      flagAttempt,
      flagSolved,
      teachingFlag: ADMIN_TEACHING_FLAG
    });
  }
});

app.get('/config', requireAdmin, (req, res) => {
  res.render('config', {
    config: {
      nodeEnv: app.get('env'),
      sessionCookie: 'httpOnly, sameSite=lax, secure in production',
      dataStore: 'SQLite (local lab database)',
      secretsExposed: false
    }
  });
});

app.get('/about', (req, res) => {
  res.render('home');
});

let server;

async function start() {
  await bootstrapDatabase();

  return new Promise((resolve, reject) => {
    server = app.listen(PORT, () => {
      console.log(`Secure dashboard app running at http://localhost:${PORT}`);
      resolve(server);
    });

    server.on('error', reject);
  });
}

if (require.main === module) {
  start().catch((err) => {
    console.error('Failed to initialize the application database.', err);
    process.exit(1);
  });
}

module.exports = { app, start };
