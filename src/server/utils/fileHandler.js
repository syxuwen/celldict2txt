const fs = require('fs');
const path = require('path');

function cleanupFile(filePath) {
    try {
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
    } catch (error) {
        console.warn(`清理文件失败: ${filePath}`, error);
    }
}

function ensureDirectoryExists(dirPath) {
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
    }
}

function generateSafeFilename(originalName, timestamp = Date.now()) {
    const ext = path.extname(originalName);
    return `file_${timestamp}${ext}`;
}

function decodeFilename(filename) {
    return Buffer.from(filename, 'latin1').toString('utf8');
}

module.exports = {
    cleanupFile,
    ensureDirectoryExists,
    generateSafeFilename,
    decodeFilename
};