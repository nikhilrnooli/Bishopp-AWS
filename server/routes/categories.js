const express = require("express");
const router = express.Router();
const categoryController = require("../controller/categories");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const { loginCheck } = require("../middleware/auth");
const sanitizeFilename = (name) =>
  name.replace(/[^a-z0-9.-_]/gi, "_"); // simple sanitizer

// ensure upload folder exists (works both locally and on EB)
const uploadPath = path.join(__dirname, "../public/uploads/categories");
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

// Multer storage config (use absolute uploadPath)
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    const base = path.basename(file.originalname, ext);
    const safeBase = sanitizeFilename(base);
    cb(null, `${Date.now()}_${safeBase}${ext}`);
  },
});

// Accept only common image types
const fileFilter = (req, file, cb) => {
  const allowed = /^(image\/jpeg|image\/png|image\/webp|image\/gif)$/;
  if (allowed.test(file.mimetype)) cb(null, true);
  else cb(new multer.MulterError("LIMIT_UNEXPECTED_FILE", "Only image files allowed"));
};

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter,
});

// route handlers
router.get("/all-category", categoryController.getAllCategory);

// wrap multer in a small middleware to handle multer errors nicely
const uploadSingleWithErrors = (req, res, next) => {
  const handler = upload.single("cImage");
  handler(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      // Multer-specific errors (file too large, invalid file, etc.)
      return res.status(400).json({ error: err.message || "File upload error" });
    } else if (err) {
      // Unknown error
      return res.status(500).json({ error: "Server error during file upload" });
    }
    next();
  });
};

router.post(
  "/add-category",
  loginCheck,
  uploadSingleWithErrors,
  categoryController.postAddCategory
);

router.post("/edit-category", loginCheck, categoryController.postEditCategory);
router.post("/delete-category", loginCheck, categoryController.getDeleteCategory);

module.exports = router;
