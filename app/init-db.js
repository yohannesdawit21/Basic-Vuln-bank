// init-db.js
// Initializes SQLite database for the lab
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const db = new sqlite3.Database(path.join(__dirname, 'lab.db'));

db.serialize(() => {
  db.run('CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, username TEXT, password TEXT)');
  db.run('DELETE FROM users');
  db.run('INSERT INTO users(username, password) VALUES ("admin", "Admin123")');
  db.run('INSERT INTO users(username, password) VALUES ("user", "user123")');

  db.run('CREATE TABLE IF NOT EXISTS comments (id INTEGER PRIMARY KEY, comment TEXT)');
  db.run('DELETE FROM comments');
  db.run('INSERT INTO comments(comment) VALUES ("<script>alert(\'XSS!\')</script>")');
  db.run('INSERT INTO comments(comment) VALUES ("Nice app!")');
});

db.close();
console.log('Database initialized.');
