const express = require('express');
const fs = require('fs');
const path = require('path');
const upload = require('../middleware/upload');
const { convertDictionaryFile } = require('../services/converter');
const { cleanupFile, decodeFilename } = require('../utils/fileHandler');

const router = express.Router();

router.post('/convert', upload.array('files'), async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: '没有上传文件'
            });
        }

        console.log(`收到${req.files.length}个文件进行转换`);

        const results = [];
        const allWords = [];

        for (const file of req.files) {
            try {
                const originalName = decodeFilename(file.originalname);
                console.log(`开始转换文件: ${originalName} (${file.filename})`);

                const inputPath = file.path;
                const outputPath = path.join('uploads', `${path.parse(file.filename).name}_output.txt`);

                const convertResult = await convertDictionaryFile(inputPath, outputPath);

                if (convertResult.success && fs.existsSync(outputPath)) {
                    const content = fs.readFileSync(outputPath, 'utf-8');
                    const words = content.split('\n')
                        .map(line => line.trim())
                        .filter(line => line.length > 0)
                        .map(word => ({ word: word, pinyin: '' }));

                    allWords.push(...words);

                    results.push({
                        filename: originalName,
                        success: true,
                        wordCount: words.length,
                        message: '转换成功'
                    });

                    console.log(`文件 ${originalName} 转换成功，提取了 ${words.length} 个词条`);

                    cleanupFile(inputPath);
                    cleanupFile(outputPath);
                } else {
                    throw new Error('转换失败');
                }

            } catch (fileError) {
                const originalName = decodeFilename(file.originalname);
                console.error(`转换文件 ${originalName} 失败:`, fileError);

                results.push({
                    filename: originalName,
                    success: false,
                    wordCount: 0,
                    message: fileError.message
                });

                cleanupFile(file.path);
            }
        }

        // 去重
        const uniqueWords = [];
        const seen = new Set();

        for (const item of allWords) {
            if (!seen.has(item.word)) {
                seen.add(item.word);
                uniqueWords.push(item);
            }
        }

        const response = {
            success: true,
            message: '转换完成',
            results: results,
            data: {
                totalFiles: req.files.length,
                successFiles: results.filter(r => r.success).length,
                totalWords: allWords.length,
                uniqueWords: uniqueWords.length,
                words: uniqueWords
            }
        };

        console.log(`转换完成: ${response.data.successFiles}/${response.data.totalFiles} 个文件成功，提取了 ${response.data.uniqueWords} 个唯一词条`);

        res.json(response);

    } catch (error) {
        console.error('转换过程中出错:', error);

        if (req.files) {
            req.files.forEach(file => {
                cleanupFile(file.path);
            });
        }

        res.status(500).json({
            success: false,
            message: `转换失败: ${error.message}`
        });
    }
});

module.exports = router;