const express = require("express");
const router = express.Router();
const { handleUpload } = require("../controllers/uploadcontroller");

// POST /api/upload
router.post("/", handleUpload);

module.exports = router;
