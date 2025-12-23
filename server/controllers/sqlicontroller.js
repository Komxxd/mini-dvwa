const db = require("../db/database");
const { getSecureMode } = require("../mode");


exports.getUser = (req, res) => {
    const userId = req.query.userId;

    if (!userId) {
        return res.json({ error: "Please provide userId" });
    }

    if (!getSecureMode()) {
        
        const query = `SELECT * FROM users WHERE id = ${userId}`;
        console.log("UNSAFE QUERY:", query);

        db.all(query, (err, rows) => {
            if (err) return res.json({ error: err.message });
            res.json({ mode: "unsafe", result: rows });
        });

    } else {
        
        const query = `SELECT * FROM users WHERE id = ?`;

        db.all(query, [userId], (err, rows) => {
            if (err) return res.json({ error: err.message });
            res.json({ mode: "safe", result: rows });
        });
    }
};
