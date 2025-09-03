const multer = require('multer');
const path = require('path');
const { SUPPORTED_FORMATS } = require('../config/formats');
const { ensureDirectoryExists, generateSafeFilename } = require('../utils/fileHandler');

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = 'uploads';
        ensureDirectoryExists(uploadDir);
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const safeName = generateSafeFilename(file.originalname);
        cb(null, safeName);
    }
});

const upload = multer({
    storage: storage,
    fileFilter: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        if (SUPPORTED_FORMATS[ext]) {
            cb(null, true);
        } else {
            const supportedExts = Object.keys(SUPPORTED_FORMATS).join(', ');
            cb(new Error(`不支持的文件格式。支持的格式: ${supportedExts}`), false);
        }
    },
    limits: {
        fileSize: 50 * 1024 * 1024 // 50MB限制
    }
});

module.exports = upload;