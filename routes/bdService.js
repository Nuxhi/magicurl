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

function urlSearchPattern(search) {
    return `%${search.replace(/[\\%_]/g, '\\$&')}%`;
}

exports.getLinksByUser = function(userId, limit, offset, search, callback) {
    const query = search
        ? `SELECT id, url, short_code, clicks, created_at
           FROM links WHERE user_id = ? AND url LIKE ? ESCAPE '\\'
           ORDER BY id DESC LIMIT ? OFFSET ?`
        : `SELECT id, url, short_code, clicks, created_at
           FROM links WHERE user_id = ? ORDER BY id DESC LIMIT ? OFFSET ?`;
    const params = search
        ? [userId, urlSearchPattern(search), limit, offset]
        : [userId, limit, offset];
    db.all(query, params, callback);
};

exports.countLinksByUser = function(userId, search, callback) {
    const query = search
        ? "SELECT COUNT(*) AS total FROM links WHERE user_id = ? AND url LIKE ? ESCAPE '\\'"
        : "SELECT COUNT(*) AS total FROM links WHERE user_id = ?";
    const params = search ? [userId, urlSearchPattern(search)] : [userId];
    db.get(query, params, callback);
};

exports.getAllLinks = function(limit, offset, search, callback) {
    const query = search
        ? `SELECT l.id, l.url, l.short_code, l.clicks, l.created_at, u.email
           FROM links l LEFT JOIN users u ON u.id = l.user_id
           WHERE l.url LIKE ? ESCAPE '\\'
           ORDER BY l.id DESC LIMIT ? OFFSET ?`
        : `SELECT l.id, l.url, l.short_code, l.clicks, l.created_at, u.email
           FROM links l LEFT JOIN users u ON u.id = l.user_id
           ORDER BY l.id DESC LIMIT ? OFFSET ?`;
    const params = search
        ? [urlSearchPattern(search), limit, offset]
        : [limit, offset];
    db.all(query, params, callback);
};

exports.countAllLinks = function(search, callback) {
    const query = search
        ? "SELECT COUNT(*) AS total FROM links WHERE url LIKE ? ESCAPE '\\'"
        : "SELECT COUNT(*) AS total FROM links";
    const params = search ? [urlSearchPattern(search)] : [];
    db.get(query, params, callback);
};
