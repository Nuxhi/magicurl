const sqlite3 = require('sqlite3').verbose();
const path = require('path');


const dbPath = path.resolve(__dirname, '../../magicurl.db');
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


//db.close();
module.exports = db;



