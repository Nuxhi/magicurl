const db = require('../bd/database');

//exports = public donc utilisable dans d'autres fichiers

exports.checkCode = (short_code, callback) => {
    db.get("SELECT short_code FROM links WHERE short_code = ?", 
        [short_code], (err, rows) => 
            {
                callback(err, !rows);
            }
        );
};

exports.addUrl = function(url, short_code, userId, callback) {
    const query = "INSERT INTO links (url, short_code, user_id) VALUES (?, ?, ?)";

    db.run(query, [url, short_code, userId], function(err) {
        callback(err, this);
    });
};


exports.getShort = function(short_code, callback) {
    db.get("SELECT url FROM links WHERE short_code = ?", 
    [short_code], (err, rows) => 
        {
            callback(err, rows);
        }
    );
};


exports.createUser = function(email, passwordHash, callback) {
    db.run("INSERT INTO users (email, password_hash) VALUES (?, ?)",
        [email, passwordHash], function(err) {
            callback(err, this && this.lastID);
        });
};

exports.getUserByEmail = function(email, callback) {
    db.get("SELECT id, email, password_hash FROM users WHERE email = ?",
        [email], callback);
};

exports.incrementClicks = function(short_code, callback) {
    db.run("UPDATE links SET clicks = clicks + 1 WHERE short_code = ?",
        [short_code], callback);
};

exports.getLinksByUser = function(userId, limit, offset, callback) {
    db.all(`SELECT id, url, short_code, clicks, created_at
            FROM links WHERE user_id = ? ORDER BY id DESC LIMIT ? OFFSET ?`,
        [userId, limit, offset], callback);
};

exports.countLinksByUser = function(userId, callback) {
    db.get("SELECT COUNT(*) AS total FROM links WHERE user_id = ?", [userId], callback);
};

exports.getAllLinks = function(limit, offset, callback) {
    db.all(`SELECT l.id, l.url, l.short_code, l.clicks, l.created_at, u.email
            FROM links l LEFT JOIN users u ON u.id = l.user_id
            ORDER BY l.id DESC LIMIT ? OFFSET ?`, [limit, offset], callback);
};

exports.countAllLinks = function(callback) {
    db.get("SELECT COUNT(*) AS total FROM links", callback);
};
