const express = require("express");
const router = express.Router();
const {
    reflected,
    getComments,
    addComment
} = require("../controllers/xsscontroller");

// REFLECTED XSS: /api/xss/reflected?input=hello
router.get("/reflected", reflected);

// STORED XSS: fetch comments
router.get("/comments", getComments);

// STORED XSS: add comment
router.post("/comments", addComment);

module.exports = router;
