// app.js
// Vulnerable web app for cybersecurity training
// FOR EDUCATIONAL USE ONLY

const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const app = express();
const PORT = 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

const db = new sqlite3.Database(path.join(__dirname, 'lab.db'));

// Shared layout variables
const layoutVars = {
  appName: 'VulnLab',
  menu: [
    { name: 'Home', href: '/' },
    { name: 'Login', href: '/login' },
    { name: 'Search', href: '/search' },
    { name: 'Comments', href: '/comments' },
    { name: 'Admin', href: '/admin' }
  ]
};

// Home Page
app.get('/', (req, res) => {
  res.render('home', { ...layoutVars });
});

// Labs Page (CTF Modules)
app.get('/labs', (req, res) => {
  res.render('labs', { ...layoutVars });
});

// Individual Lab Modules
app.get('/labs/:id', (req, res) => {
  const labId = req.params.id;
  const allowedLabs = new Set(['1', '2', '3', '4']);
  if (!allowedLabs.has(labId)) {
    return res.status(404).send('Lab not found');
  }
  return res.render(`labs${labId}`, { ...layoutVars, labId });
});

// Login Page (Broken Auth)
app.get('/login', (req, res) => {
  res.render('login', { ...layoutVars, error: null });
});
app.post('/login', (req, res) => {
  // Vulnerability: Plain text password check, no hashing or session
  const { username, password } = req.body;
  db.get('SELECT * FROM users WHERE username = ? AND password = ?', [username, password], (err, user) => {
    if (user) {
      res.render('dashboard', { ...layoutVars, username: user.username });
    } else {
      res.render('login', { ...layoutVars, error: 'Invalid credentials' });
    }
  });
});

// Search Page (SQL Injection)
app.get('/search', (req, res) => {
  // Vulnerability: User input directly in SQL query (no sanitization)
  const q = req.query.q || '';
  db.all(`SELECT username FROM users WHERE username LIKE '%${q}%'`, (err, rows) => {
    res.render('search', { ...layoutVars, query: q, results: rows });
  });
});

// Comments Page (Stored XSS)
app.get('/comments', (req, res) => {
  db.all('SELECT * FROM comments', (err, rows) => {
    res.render('comments', { ...layoutVars, comments: rows });
  });
});
app.post('/comments', (req, res) => {
  // Vulnerability: No sanitization, stores raw input (XSS possible)
  const comment = req.body.comment;
  db.run('INSERT INTO comments(comment) VALUES (?)', [comment], () => {
    res.redirect('/comments');
  });
});

// Admin Dashboard (Broken Access Control)
app.get('/admin', (req, res) => {
  // Vulnerability: No authentication check, anyone can access admin panel
  db.all('SELECT username FROM users', (err, users) => {
    db.all('SELECT * FROM comments', (err, comments) => {
      res.render('admin', { ...layoutVars, users, comments });
    });
  });
});

// Config Page (Sensitive Data Exposure)
app.get('/config', (req, res) => {
  // Vulnerability: Exposes sensitive data
  res.render('config', { ...layoutVars, apiKey: '12345SECRET', dbPassword: 'notsecure', debug: true });
});

app.listen(PORT, () => {
  console.log(`VulnLab running at http://localhost:${PORT}`);
});
