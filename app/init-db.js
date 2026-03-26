const crypto = require('crypto');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database(path.join(__dirname, 'lab.db'));

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const derivedKey = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derivedKey}`;
}

db.serialize(() => {
  db.run('DROP TABLE IF EXISTS users');
  db.run('DROP TABLE IF EXISTS comments');

  db.run(`
    CREATE TABLE users (
      id INTEGER PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE comments (
      id INTEGER PRIMARY KEY,
      comment TEXT NOT NULL
    )
  `);

  const insertUser = db.prepare('INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)');
  insertUser.run('admin', hashPassword('Admin123'), 'admin');
  insertUser.run('user', hashPassword('user123'), 'user');
  insertUser.finalize();

  const insertComment = db.prepare('INSERT INTO comments (comment) VALUES (?)');
  insertComment.run('Welcome to the secured comments board.');
  insertComment.run('Comments are stored safely and rendered as text.');
  insertComment.finalize();
});

db.close();
console.log('Database initialized with secure defaults.');
