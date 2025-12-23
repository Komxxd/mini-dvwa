const express = require("express");
const router = express.Router();
const { runCommand } = require("../controllers/commandcontroller");

// POST /api/cmd
router.post("/", runCommand);

module.exports = router;
