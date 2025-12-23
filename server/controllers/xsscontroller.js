const db = require("../db/database");
const { getSecureMode } = require("../mode");
const sanitizeHtml = require("sanitize-html");

exports.reflected = (req, res) => {
    const input = req.query.input || "";

    if (!getSecureMode()) {
        
        return res.json({
            mode: "unsafe",
            reflected: input
        });
    }

    
    const safeOutput = sanitizeHtml(input);

    return res.json({
        mode: "safe",
        reflected: safeOutput
    });
};



exports.getComments = (req, res) => {
    db.all("SELECT * FROM comments", (err, rows) => {
        if (err) return res.json({ error: err.message });

        if (!getSecureMode()) {
            
            return res.json({
                mode: "unsafe",
                comments: rows
            });
        }

        
        const safeComments = rows.map((c) => ({
            ...c,
            text: sanitizeHtml(c.text)
        }));

        return res.json({
            mode: "safe",
            comments: safeComments
        });
    });
};


exports.addComment = (req, res) => {
    let { text } = req.body;

    if (!text) return res.json({ error: "Text required" });

    if (getSecureMode()) {
        
        text = sanitizeHtml(text);
    }

    db.run(
        "INSERT INTO comments (text) VALUES (?)",
        [text],
        function (err) {
            if (err) return res.json({ error: err.message });

            res.json({
                success: true,
                id: this.lastID,
                mode: getSecureMode() ? "safe" : "unsafe"
            });
        }
    );
};
