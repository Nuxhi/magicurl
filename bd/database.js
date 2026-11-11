const sqlite3 = require('sqlite3').verbose();
const path = require('path');


// DB_PATH permet d'utiliser une base isolée (ex: ':memory:' pour les tests)
const dbPath = process.env.DB_PATH || path.resolve(__dirname, 'magicurl.sqlite');
const db = new sqlite3.Database(dbPath);

//Création de la bd, si vous rajoutez des tables utilisé serelize pour que les tables soient créées dans le bon ordre

db.run(`
  CREATE TABLE IF NOT EXISTS links (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    url TEXT NOT NULL,
    short_code TEXT NOT NULL UNIQUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);


db.run(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Migration : ajoute user_id et clicks à links si absents (anciennes bases)
db.serialize(() => {
  db.all("PRAGMA table_info(links)", (err, cols) => {
    if (err) return console.error(err);
    const names = cols.map(c => c.name);
    if (!names.includes('user_id')) db.run("ALTER TABLE links ADD COLUMN user_id INTEGER REFERENCES users(id)");
    if (!names.includes('clicks')) db.run("ALTER TABLE links ADD COLUMN clicks INTEGER NOT NULL DEFAULT 0");
  });
});

//db.close();
module.exports = db;



