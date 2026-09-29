const db = require('../bd/database');

//exports = public donc utilisable dans d'autres fichiers

exports.checkCode = (short_code, callback) => {
    db.get("SELECT 1 FROM links WHERE short_code = ?", [short_code], (err, rows) => {
        callback(err, !rows);
    });
};

exports.addUrl = function(url, short_code) {
    const stmt = db.prepare("INSERT INTO links (url, short_code) VALUES (?, ?)");
    stmt.run(url, short_code);
    stmt.finalize();
}

