const express = require('express');
const fs = require('fs');
const path = require('path');
const { SUPPORTED_FORMATS } = require('../config/formats');

const router = express.Router();

router.get('/health', (req, res) => {
    const converterPath = path.join(__dirname, '../../../lib/imewlconverter/ImeWlConverterCmd');
    const converterExists = fs.existsSync(converterPath);

    res.json({
        success: true,
        message: 'Server is running',
        converter: {
            path: converterPath,
            exists: converterExists,
            executable: converterExists ? fs.statSync(converterPath).mode & parseInt('111', 8) : false
        },
        supportedFormats: Object.keys(SUPPORTED_FORMATS),
        timestamp: new Date().toISOString()
    });
});

module.exports = router;