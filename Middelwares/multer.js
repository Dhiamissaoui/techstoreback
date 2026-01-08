const multer = require("multer");
const path = require("path");

// where to save the files
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        cb(null, "product-" + Date.now() + ext);
    },
});

// only allow images
const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
        cb(null, true);
    } else {
        cb(new Error("Only images allowed!"), false);
    }
};

const upload = multer({ storage, fileFilter });

module.exports = upload;
