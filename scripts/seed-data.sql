-- Users
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE,
  password TEXT
);
INSERT OR IGNORE INTO users (username, password) VALUES ('admin', 'Admin123');
INSERT OR IGNORE INTO users (username, password) VALUES ('user', 'user123');

-- Comments
CREATE TABLE IF NOT EXISTS comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  comment TEXT
);
INSERT INTO comments (comment) VALUES ('<script>alert("XSS")</script>');
INSERT INTO comments (comment) VALUES ('Nice lab!');

-- Labs
CREATE TABLE IF NOT EXISTS labs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  description TEXT,
  progress INTEGER DEFAULT 0
);
INSERT OR IGNORE INTO labs (name, description) VALUES ('SQL Injection', 'Practice SQLi attacks');
INSERT OR IGNORE INTO labs (name, description) VALUES ('XSS', 'Practice XSS attacks');
INSERT OR IGNORE INTO labs (name, description) VALUES ('Broken Authentication', 'Practice auth bypass');
INSERT OR IGNORE INTO labs (name, description) VALUES ('Sensitive Data Exposure', 'Find exposed secrets');
