const express = require("express");
const router = express.Router();
const { getUser } = require("../controllers/sqlicontroller");

// Example: /api/sqli?userId=1
router.get("/", getUser);

module.exports = router;
