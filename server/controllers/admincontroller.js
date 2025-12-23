const { getSecureMode, setSecureMode } = require("../mode");
const db = require("../db/database");


exports.getMode = (req, res) => {
    res.json({
        secure: getSecureMode()
    });
};


exports.toggleMode = (req, res) => {
    const { secure } = req.body;

    if (secure === true || secure === "true") {
        setSecureMode(true);
    } else {
        setSecureMode(false);
    }

    res.json({
        success: true,
        secure: getSecureMode()
    });
};


exports.getDatabase = (req, res) => {
    try {
        const tables = {};
        
        
        db.all("SELECT * FROM users", (err, users) => {
            if (err) {
                console.error("Database error (users):", err);
                return res.status(500).json({ 
                    success: false,
                    error: err.message 
                });
            }
            tables.users = users || [];
            
            
            db.all("SELECT * FROM comments", (err, comments) => {
                if (err) {
                    console.error("Database error (comments):", err);
                    return res.status(500).json({ 
                        success: false,
                        error: err.message 
                    });
                }
                tables.comments = comments || [];
                
                res.json({
                    success: true,
                    tables: tables
                });
            });
        });
    } catch (error) {
        console.error("getDatabase error:", error);
        res.status(500).json({ 
            success: false,
            error: error.message 
        });
    }
};


exports.resetDatabase = (req, res) => {
    try {
        
        db.serialize(() => {
            
            db.run("DELETE FROM comments", (err) => {
                if (err) {
                    console.error("Database error (delete comments):", err);
                    return res.status(500).json({ 
                        success: false,
                        error: err.message 
                    });
                }
                
                
                db.run("DELETE FROM users", (err) => {
                    if (err) {
                        console.error("Database error (delete users):", err);
                        return res.status(500).json({ 
                            success: false,
                            error: err.message 
                        });
                    }
                    
                    
                    const defaultUsers = [
                        ['Alice', 'alice@example.com'],
                        ['Bob', 'bob@example.com'],
                        ['Charlie', 'charlie@example.com']
                    ];
                    
                    const stmt = db.prepare("INSERT INTO users (name, email) VALUES (?, ?)");
                    
                    
                    let index = 0;
                    const insertNext = () => {
                        if (index >= defaultUsers.length) {
                            stmt.finalize((err) => {
                                if (err) {
                                    console.error("Database error (finalize):", err);
                                    return res.status(500).json({ 
                                        success: false,
                                        error: err.message 
                                    });
                                }
                                
                                res.json({
                                    success: true,
                                    message: "Database reset successfully"
                                });
                            });
                            return;
                        }
                        
                        const [name, email] = defaultUsers[index];
                        stmt.run(name, email, (err) => {
                            if (err) {
                                console.error("Database error (insert user):", err);
                                stmt.finalize();
                                return res.status(500).json({ 
                                    success: false,
                                    error: err.message 
                                });
                            }
                            
                            index++;
                            insertNext();
                        });
                    };
                    
                    insertNext();
                });
            });
        });
    } catch (error) {
        console.error("resetDatabase error:", error);
        res.status(500).json({ 
            success: false,
            error: error.message 
        });
    }
};
