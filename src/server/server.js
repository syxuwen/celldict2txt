const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const { SUPPORTED_FORMATS } = require('./config/formats');
const apiRoutes = require('./routes/api');
const healthRoutes = require('./routes/health');

const app = express();
const PORT = process.env.PORT || 3002;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../client')));

// 路由
app.use('/api', apiRoutes);
app.use('/api', healthRoutes);

// 错误处理中间件
app.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                success: false,
                message: '文件大小超过限制（最大50MB）'
            });
        }
    }

    console.error('服务器错误:', error);
    res.status(500).json({
        success: false,
        message: error.message || '服务器内部错误'
    });
});

// 启动服务器
app.listen(PORT, () => {
    console.log(`服务器运行在 http://localhost:${PORT}`);
    console.log('支持的功能:');
    console.log('- POST /api/convert - 上传并转换词库文件');
    console.log('- GET /api/health - 健康检查');

    console.log('支持的词库格式:');
    Object.entries(SUPPORTED_FORMATS).forEach(([ext, format]) => {
        console.log(`  ${ext} -> ${format}`);
    });

    // 检查转换器
    const converterPath = path.join(__dirname, '../../lib/imewlconverter/ImeWlConverterCmd');
    if (fs.existsSync(converterPath)) {
        console.log('✓ .NET转换器已找到');

        // 检查执行权限
        try {
            fs.accessSync(converterPath, fs.constants.X_OK);
            console.log('✓ .NET转换器有执行权限');
        } catch (error) {
            console.log('⚠ .NET转换器没有执行权限，尝试添加权限...');
            try {
                fs.chmodSync(converterPath, '755');
                console.log('✓ 已添加执行权限');
            } catch (chmodError) {
                console.error('✗ 添加执行权限失败:', chmodError.message);
            }
        }
    } else {
        console.log('✗ .NET转换器未找到，请确保文件存在:', converterPath);
    }
});

module.exports = app;