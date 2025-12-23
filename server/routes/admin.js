const express = require("express");
const router = express.Router();
const { getMode, toggleMode, getDatabase, resetDatabase } = require("../controllers/admincontroller");

// GET /api/admin   -> get current mode
router.get("/", getMode);

// POST /api/admin  -> toggle safe/unsafe mode
router.post("/", toggleMode);

// GET /api/admin/database  -> get database contents
router.get("/database", getDatabase);

// POST /api/admin/reset-database  -> reset database
router.post("/reset-database", resetDatabase);

module.exports = router;
