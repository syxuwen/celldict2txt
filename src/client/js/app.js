class ScelConverterApp {
    constructor() {
        this.currentResult = null;
        this.initializeEventListeners();
        this.checkServerHealth();
    }

    async checkServerHealth() {
        try {
            const response = await fetch('/api/health');
            const health = await response.json();
            
            if (!health.success || !health.converter.exists) {
                console.warn('服务器健康检查失败:', health);
                this.showServerError();
            } else {
                console.log('服务器状态正常');
            }
        } catch (error) {
            console.error('无法连接到服务器:', error);
            this.showServerError();
        }
    }

    showServerError() {
        const uploadArea = document.getElementById('uploadArea');
        uploadArea.innerHTML = `
            <div class="upload-content">
                <div class="upload-icon">⚠️</div>
                <p style="color: #e74c3c;">服务器连接失败</p>
                <p style="color: #666; font-size: 0.9rem;">请确保后端服务正在运行</p>
                <button class="upload-btn" onclick="location.reload()" style="background: #e74c3c;">
                    重新加载
                </button>
            </div>
        `;
    }

    initializeEventListeners() {
        const uploadArea = document.getElementById('uploadArea');
        const fileInput = document.getElementById('fileInput');
        const downloadBtn = document.getElementById('downloadBtn');
        const copyBtn = document.getElementById('copyBtn');

        // 文件拖拽事件
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });

        uploadArea.addEventListener('dragleave', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            const supportedExtensions = ['.scel', '.qpyd', '.qcel', '.bdict', '.bcd', '.bin', '.uwl', '.ld2', '.mb', '.plist', '.txt'];
            const files = Array.from(e.dataTransfer.files).filter(file => {
                const ext = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
                return supportedExtensions.includes(ext);
            });
            if (files.length > 0) {
                this.processFiles(files);
            } else {
                this.showError('请选择支持的词库格式文件 (.scel, .qpyd, .qcel, .bdict, .bcd, .bin, .uwl, .ld2, .mb, .plist, .txt)');
            }
        });

        // 文件选择事件
        fileInput.addEventListener('change', (e) => {
            const files = Array.from(e.target.files);
            if (files.length > 0) {
                this.processFiles(files);
            }
        });

        // 下载按钮
        downloadBtn.addEventListener('click', () => {
            this.downloadResult();
        });

        // 复制按钮
        copyBtn.addEventListener('click', () => {
            this.copyToClipboard();
        });
    }

    async processFiles(files) {
        this.showProgress();
        
        try {
            this.updateProgress(10, '准备上传文件...');

            // 创建FormData对象
            const formData = new FormData();
            files.forEach(file => {
                formData.append('files', file);
            });

            this.updateProgress(30, '正在上传并转换文件...');

            // 发送到后端API
            const response = await fetch('/api/convert', {
                method: 'POST',
                body: formData
            });

            this.updateProgress(80, '处理转换结果...');

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || '服务器错误');
            }

            const result = await response.json();

            if (!result.success) {
                throw new Error(result.message || '转换失败');
            }

            this.updateProgress(100, '转换完成！');

            // 设置结果数据
            this.currentResult = {
                words: result.data.words,
                totalFiles: result.data.totalFiles,
                successFiles: result.data.successFiles,
                totalWords: result.data.uniqueWords,
                originalWords: result.data.totalWords,
                results: result.results
            };

            setTimeout(() => {
                this.showResult();
            }, 500);
            
        } catch (error) {
            console.error('处理文件时出错:', error);
            this.showError(`处理失败: ${error.message}`);
        }
    }

    readFileAsArrayBuffer(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = (e) => reject(new Error('文件读取失败'));
            reader.readAsArrayBuffer(file);
        });
    }

    removeDuplicates(words) {
        const seen = new Set();
        return words.filter(item => {
            const key = item.word;
            if (seen.has(key)) {
                return false;
            }
            seen.add(key);
            return true;
        });
    }

    showProgress() {
        document.getElementById('uploadArea').style.display = 'none';
        document.getElementById('progressArea').style.display = 'block';
        document.getElementById('resultArea').style.display = 'none';
    }

    updateProgress(percent, text) {
        document.getElementById('progressFill').style.width = `${percent}%`;
        document.getElementById('progressText').textContent = text;
    }

    showResult() {
        if (!this.currentResult) return;

        const resultArea = document.getElementById('resultArea');
        const resultStats = document.getElementById('resultStats');
        const resultText = document.getElementById('resultText');

        // 构建详细的统计信息
        let statsHtml = `<strong>转换完成！</strong><br>`;
        statsHtml += `处理文件数: ${this.currentResult.totalFiles}<br>`;
        statsHtml += `成功文件数: ${this.currentResult.successFiles || this.currentResult.totalFiles}<br>`;
        statsHtml += `提取词条数: ${this.currentResult.originalWords}<br>`;
        statsHtml += `去重后词条数: ${this.currentResult.totalWords}`;

        // 如果有详细的文件处理结果，显示它们
        if (this.currentResult.results && this.currentResult.results.length > 0) {
            statsHtml += `<br><br><strong>文件处理详情:</strong><br>`;
            this.currentResult.results.forEach((result, index) => {
                const status = result.success ? '✓' : '✗';
                const color = result.success ? '#28a745' : '#dc3545';
                statsHtml += `<span style="color: ${color}">${status} ${result.filename}</span>`;
                if (result.success) {
                    statsHtml += ` (${result.wordCount} 词条)`;
                } else {
                    statsHtml += ` (${result.message})`;
                }
                statsHtml += '<br>';
            });
        }

        resultStats.innerHTML = statsHtml;

        // 显示结果文本
        const textOutput = this.currentResult.words.map(item => item.word).join('\n');
        resultText.value = textOutput;

        // 显示结果区域
        document.getElementById('progressArea').style.display = 'none';
        resultArea.style.display = 'block';

        // 重置文件输入
        document.getElementById('fileInput').value = '';
        document.getElementById('uploadArea').style.display = 'block';
    }

    showError(message) {
        alert(message);
        
        // 重置界面
        document.getElementById('progressArea').style.display = 'none';
        document.getElementById('uploadArea').style.display = 'block';
        document.getElementById('fileInput').value = '';
    }

    downloadResult() {
        if (!this.currentResult) return;

        const textOutput = this.currentResult.words.map(item => item.word).join('\n');
        const blob = new Blob([textOutput], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `词库转换结果_${new Date().toISOString().slice(0, 10)}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        
        URL.revokeObjectURL(url);
    }

    async copyToClipboard() {
        if (!this.currentResult) return;

        const textOutput = this.currentResult.words.map(item => item.word).join('\n');
        
        try {
            await navigator.clipboard.writeText(textOutput);
            
            // 临时改变按钮文本
            const copyBtn = document.getElementById('copyBtn');
            const originalText = copyBtn.textContent;
            copyBtn.textContent = '已复制！';
            copyBtn.style.background = '#28a745';
            
            setTimeout(() => {
                copyBtn.textContent = originalText;
                copyBtn.style.background = '#6c757d';
            }, 2000);
            
        } catch (err) {
            console.error('复制失败:', err);
            alert('复制失败，请手动选择文本复制');
        }
    }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    new ScelConverterApp();
});