const path = require("path");
const { getSecureMode } = require("../mode");
const multer = require("multer");
const { v4: uuidv4 } = require("uuid");

const unsafeStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, "../uploads")); // public folder
    },
    filename: (req, file, cb) => {
        
        cb(null, file.originalname);
    }
});

exports.uploadUnsafe = multer({ storage: unsafeStorage }).single("file");

const safeStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, "../uploads_safe")); // non-public
    },
    filename: (req, file, cb) => {
        
        const ext = path.extname(file.originalname);
        const newName = uuidv4() + ext;
        cb(null, newName);
    }
});


function fileFilter(req, file, cb) {
    const allowed = ["image/jpeg", "image/png", "image/webp"];

    if (allowed.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Only image files allowed"), false);
    }
}

exports.uploadSafe = multer({
    storage: safeStorage,
    fileFilter,
}).single("file");

exports.handleUpload = (req, res) => {

    if (!getSecureMode()) {
    
        return exports.uploadUnsafe(req, res, () => {
            if (!req.file) {
                return res.json({ error: "File upload failed (unsafe)" });
            }

            return res.json({
                mode: "unsafe",
                message: "File uploaded UNSAFELY!",
                fileUrl: `/uploads/${req.file.originalname}`
            });
        });
    }

    
    exports.uploadSafe(req, res, (err) => {
        if (err) {
            return res.json({ mode: "safe", error: err.message });
        }

        if (!req.file) {
            return res.json({ error: "No file uploaded" });
        }

        return res.json({
            mode: "safe",
            message: "File uploaded SAFELY!",
            filename: req.file.filename
        });
    });
};
