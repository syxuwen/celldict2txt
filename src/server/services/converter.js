const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { SUPPORTED_FORMATS } = require('../config/formats');

function convertDictionaryFile(inputPath, outputPath, inputFormat = null) {
    return new Promise((resolve, reject) => {
        const converterPath = path.join(__dirname, '../../../lib/imewlconverter/ImeWlConverterCmd');

        if (!fs.existsSync(converterPath)) {
            reject(new Error('转换器不存在，请确保ImeWlConverterCmd文件在lib/imewlconverter目录中'));
            return;
        }

        if (!inputFormat) {
            const ext = path.extname(inputPath).toLowerCase();
            inputFormat = SUPPORTED_FORMATS[ext];

            if (!inputFormat) {
                reject(new Error(`不支持的文件格式: ${ext}`));
                return;
            }
        }

        const absoluteInputPath = path.resolve(inputPath);
        const absoluteOutputPath = path.resolve(outputPath);
        const args = [`-i:${inputFormat}`, absoluteInputPath, '-o:word', absoluteOutputPath];

        console.log('执行转换命令:', converterPath, args.join(' '));

        const process = spawn(converterPath, args, {
            cwd: path.dirname(converterPath)
        });

        let stdout = '';
        let stderr = '';

        process.stdout.on('data', (data) => {
            stdout += data.toString();
            console.log('转换器输出:', data.toString());
        });

        process.stderr.on('data', (data) => {
            stderr += data.toString();
            console.error('转换器错误:', data.toString());
        });

        process.on('close', (code) => {
            console.log(`转换器进程退出，代码: ${code}`);
            console.log(`期望的输出文件路径: ${outputPath}`);

            if (code === 0) {
                setTimeout(() => {
                    if (fs.existsSync(outputPath)) {
                        console.log(`输出文件存在: ${outputPath}`);
                        resolve({
                            success: true,
                            outputPath: outputPath,
                            stdout: stdout,
                            stderr: stderr
                        });
                    } else {
                        console.log(`输出文件不存在，查找可能的文件...`);

                        const outputDir = path.dirname(outputPath);
                        const outputBaseName = path.basename(outputPath, '.txt');

                        try {
                            const files = fs.readdirSync(outputDir);
                            console.log(`目录中的文件: ${files.join(', ')}`);

                            const recentTxtFiles = files
                                .filter(file => file.endsWith('.txt'))
                                .map(file => ({
                                    name: file,
                                    path: path.join(outputDir, file),
                                    mtime: fs.statSync(path.join(outputDir, file)).mtime
                                }))
                                .filter(file => file.mtime > new Date(Date.now() - 10000))
                                .sort((a, b) => b.mtime - a.mtime);

                            if (recentTxtFiles.length > 0) {
                                const actualOutputPath = recentTxtFiles[0].path;
                                console.log(`找到可能的输出文件: ${actualOutputPath}`);

                                fs.renameSync(actualOutputPath, outputPath);

                                resolve({
                                    success: true,
                                    outputPath: outputPath,
                                    stdout: stdout,
                                    stderr: stderr
                                });
                                return;
                            }
                        } catch (dirError) {
                            console.error('读取输出目录失败:', dirError);
                        }

                        reject(new Error(`转换完成但输出文件不存在。stdout: ${stdout}, stderr: ${stderr}`));
                    }
                }, 1000);
            } else {
                reject(new Error(`转换失败，退出代码: ${code}, 错误信息: ${stderr}`));
            }
        });

        process.on('error', (error) => {
            console.error('启动转换器失败:', error);
            reject(new Error(`启动转换器失败: ${error.message}`));
        });
    });
}

module.exports = {
    convertDictionaryFile
};