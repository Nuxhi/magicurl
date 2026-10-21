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

exports.addUrl = function(url, short_code, callback) {
    const query = "INSERT INTO links (url, short_code) VALUES (?, ?)";

    db.run(query, [url, short_code], function(err) {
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
