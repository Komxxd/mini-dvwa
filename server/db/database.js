const sqlite3 = require('sqlite3').verbose();
const fs = require("fs");
const path = require("path");
const { DB_PATH } = require('../config');

const db = new sqlite3.Database(path.resolve(__dirname, '../db/db.sqlite'), (err) => {
    if (err) {
        console.error("Database Error:", err);
    } else {
        console.log("SQLite connected!");
    }
});


const initSql = fs.readFileSync(path.resolve(__dirname, "init.sql"), "utf-8");
db.exec(initSql, (err) => {
    if (err) console.error("SQL Init Error:", err);
});

module.exports = db;
