# 词库转换工具

一个基于Web的多格式词库转换工具，支持将各种输入法词库文件转换为文本格式。
![演示截图](./demo.png)

## 功能特性

- 🚀 支持批量转换多种词库格式文件
- 📱 响应式Web界面，支持拖拽上传
- 🔄 自动去重处理
- 📊 详细的转换统计信息
- 💾 支持下载转换结果或复制到剪贴板
- 🛠️ 基于官方.NET转换器，转换准确率高
- 🎯 自动识别文件格式，无需手动选择

## todo
1.windows平台适配

## 技术架构

- **前端**: HTML5 + CSS3 + JavaScript (原生)
- **后端**: Node.js + Express (模块化架构)
- **转换器**: .NET 8.0 命令行工具 (ImeWlConverterCmd)
- **架构特点**: 前后端分离，模块化设计，易于维护和扩展

## 安装和运行

### 前置要求
1. **Node.js** (版本 >= 14.0.0)
2. **.NET 8.0 Runtime** (用于运行转换器)
   - macOS: `brew install dotnet`
   - 或从 [Microsoft官网](https://dotnet.microsoft.com/download) 下载

### 安装步骤

1. 克隆或下载项目文件

2. 安装Node.js依赖:
   ```bash
   npm install
   ```

3. 确保.NET转换器有执行权限:
   ```bash
   chmod +x lib/imewlconverter/ImeWlConverterCmd
   ```

4. 启动服务器:
   ```bash
   npm start
   ```

5. 打开浏览器访问: `http://localhost:3002`

### 开发模式

使用nodemon自动重启服务器:
```bash
npm run dev
```

## 使用方法

1. **上传文件**: 
   - 拖拽词库文件到上传区域
   - 或点击"选择文件"按钮选择文件
   - 支持同时选择多个不同格式的文件

2. **转换处理**: 
   - 系统会自动识别文件格式并转换
   - 显示实时转换进度和详细信息

3. **查看结果**: 
   - 查看转换统计信息和每个文件的处理结果
   - 预览转换后的词条
   - 下载文本文件或复制到剪贴板

## API接口

### POST /api/convert
上传并转换SCEL文件

**请求**:
- Content-Type: multipart/form-data
- 字段: files (支持多文件)

**响应**:
```json
{
  "success": true,
  "message": "转换完成",
  "results": [
    {
      "filename": "词库.scel",
      "success": true,
      "wordCount": 1234,
      "message": "转换成功"
    }
  ],
  "data": {
    "totalFiles": 1,
    "successFiles": 1,
    "totalWords": 1234,
    "uniqueWords": 1200,
    "words": [
      {"word": "词条", "pinyin": ""}
    ]
  }
}
```

### GET /api/health
健康检查接口

**响应**:
```json
{
  "success": true,
  "message": "Server is running",
  "converter": {
    "path": "/path/to/converter",
    "exists": true,
    "executable": true
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## 文件结构

```
celldict2txt/
├── src/                   # 源代码目录
│   ├── server/           # 后端代码(模块化)
│   │   ├── server.js     # 主服务器文件
│   │   ├── config/       # 配置模块
│   │   │   └── formats.js    # 支持的词库格式配置
│   │   ├── routes/       # 路由模块
│   │   │   ├── api.js        # API路由
│   │   │   └── health.js     # 健康检查路由
│   │   ├── middleware/   # 中间件
│   │   │   └── upload.js     # 文件上传中间件
│   │   ├── services/     # 业务逻辑
│   │   │   └── converter.js  # 转换服务
│   │   └── utils/        # 工具函数
│   │       └── fileHandler.js # 文件处理工具
│   └── client/           # 前端代码
│       ├── index.html        # 主页面
│       ├── css/
│       │   └── style.css     # 样式文件
│       └── js/
│           └── app.js        # 前端JavaScript
├── lib/                  # 外部依赖
│   └── imewlconverter/   # .NET转换器
│       ├── ImeWlConverterCmd # 主转换程序
│       ├── *.dll             # 依赖库文件
│       └── Readme.txt        # 转换器说明
├── uploads/              # 临时文件目录(自动创建)
├── test/                 # 测试文件
├── package.json          # Node.js依赖配置
├── README.md            # 项目说明
└── CLAUDE.md           # Claude Code 配置
```

## 故障排除

### 1. 转换器无法执行
#### 兼容性
lib/imewlconverter MACOS x64可运行，ARM版本请移步 https://github.com/studyzy/imewlconverter/releases 覆盖即可

```bash
# 检查文件权限
ls -la lib/imewlconverter/ImeWlConverterCmd

# 添加执行权限
chmod +x lib/imewlconverter/ImeWlConverterCmd
```


### 2. .NET运行时缺失
- 安装.NET 8.0 Runtime
- 检查安装: `dotnet --version`

### 3. 端口被占用
- 修改src/server/server.js中的PORT变量
- 或设置环境变量: `PORT=3001 npm start`

### 4. 文件上传失败
- 检查文件大小(限制50MB)
- 确认文件格式被支持(参见支持的词库格式列表)
- 检查磁盘空间

## 支持的词库格式

- ✅ 搜狗细胞词库(.scel)
- ✅ QQ分类词库(.qpyd, .qcel)
- ✅ 百度分类词库(.bdict)
- ✅ 百度手机词库(.bcd)
- ✅ 百度拼音备份词库(.bin)
- ✅ 紫光拼音词库(.uwl)
- ✅ 灵格斯词典(.ld2)
- ✅ 极点五笔(.mb)
- ✅ Mac简体拼音(.plist)
- ✅ 搜狗拼音文本(.txt)
- ✅ 批量处理多个不同格式文件
- ✅ 自动格式识别
- ✅ 自动去重处理

## 开发说明

### 项目架构优势
- **模块化设计**: 后端代码按功能分离为配置、路由、中间件、服务等模块
- **前后端分离**: 前端和后端代码完全分离，便于独立开发和部署
- **易于维护**: 清晰的目录结构和代码组织，便于定位和修改功能
- **可扩展性强**: 新功能可以轻松添加到对应的模块中

### 添加新的转换格式
1. 修改`src/server/config/formats.js`中的SUPPORTED_FORMATS配置
2. 在`src/server/middleware/upload.js`中更新文件过滤器
3. 测试新格式的转换功能

### 自定义界面
- 修改`src/client/css/style.css`调整样式
- 更新`src/client/index.html`修改布局
- 编辑`src/client/js/app.js`添加新功能

### 扩展后端功能
- 在`src/server/routes/`中添加新的路由模块
- 在`src/server/services/`中实现新的业务逻辑
- 在`src/server/utils/`中添加通用工具函数

## 许可证
GPL-3.0 license

## 贡献

欢迎提交Issue和Pull Request来改进这个项目。

## 致谢

- 感谢[深蓝](https://github.com/studyzy/imewlconverter)提供的.NET转换器
- 基于ImeWlConverter项目开发