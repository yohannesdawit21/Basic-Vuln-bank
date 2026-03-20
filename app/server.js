// server.js
// Vulnerable web app for educational purposes only
// FOR EDUCATIONAL USE ONLY — DO NOT USE IN PRODUCTION


const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const expressLayouts = require('express-ejs-layouts');
const app = express();
const PORT = 3000;

// Debug mode enabled (security misconfiguration)
app.set('env', 'development');


app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layout');
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public'), { index: false }));
app.use('/public', express.static(path.join(__dirname, 'public')));

// SQLite DB setup
const db = new sqlite3.Database(path.join(__dirname, 'lab.db'));

// --- Insecure Authentication ---
// Plain text password check, no hashing
app.get('/login', (req, res) => {
  res.render('login', { error: null });
});

app.post('/login', (req, res) => {
  // Vulnerability: Passwords checked in plain text, no hashing or session
  const { username, password } = req.body;
  db.get('SELECT * FROM users WHERE username = ? AND password = ?', [username, password], (err, user) => {
    if (user) {
      res.render('dashboard', { username: user.username });
    } else {
      res.render('login', { error: 'Login failed' });
    }
  });
});

// --- SQL Injection Vulnerability ---
app.get('/search', (req, res) => {
  // Vulnerability: User input directly in SQL query (no sanitization)
  const q = req.query.q || '';
  db.all(`SELECT username FROM users WHERE username LIKE '%${q}%'`, (err, rows) => {
    res.render('search', { query: q, results: rows });
  });
});

// --- Stored XSS Vulnerability ---
app.get('/comments', (req, res) => {
  // Vulnerability: Comments rendered without sanitization (stored XSS)
  db.all('SELECT * FROM comments', (err, rows) => {
    res.render('comments', { comments: rows });
  });
});

app.post('/comments', (req, res) => {
  // Vulnerability: No input sanitization, stores raw user input (XSS possible)
  const comment = req.body.comment;
  db.run('INSERT INTO comments(comment) VALUES (?)', [comment], () => {
    res.redirect('/comments');
  });
});

// --- Broken Access Control ---
app.get('/admin', (req, res) => {
  // Vulnerability: No authentication check, anyone can access admin panel
  db.all('SELECT username FROM users', (err, users) => {
    db.all('SELECT * FROM comments', (err, comments) => {
      res.render('admin', { users, comments });
    });
  });
});

// --- Sensitive Data Exposure ---
app.get('/config', (req, res) => {
  // Vulnerability: Exposes sensitive data (API keys, debug info)
  res.render('config', { apiKey: '12345SECRET', dbPassword: 'notsecure', debug: true });
});

// Home page
app.get('/', (req, res) => {
  res.render('home');
});

// Labs index
app.get('/labs', (req, res) => {
  res.render('labs');
});

// Individual lab modules
app.get('/labs/:id', (req, res) => {
  const labId = req.params.id;
  const allowedLabs = new Set(['1', '2', '3', '4']);
  if (!allowedLabs.has(labId)) {
    return res.status(404).send('Lab not found');
  }
  return res.render(`labs${labId}`, { labId });
});

app.listen(PORT, () => {
  console.log(`Vulnerable dashboard app running at http://localhost:${PORT}`);
});
