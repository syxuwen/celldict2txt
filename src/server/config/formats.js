// 支持的词库格式映射
const SUPPORTED_FORMATS = {
    '.scel': 'scel',      // 搜狗细胞词库
    '.qpyd': 'qpyd',      // QQ分类词库
    '.qcel': 'qcel',      // QQ分类词库新格式
    '.bdict': 'bdict',    // 百度分类词库
    '.bcd': 'bcd',        // 百度手机词库
    '.bin': 'bdpybin',    // 百度拼音备份词库(默认)
    '.uwl': 'uwl',        // 紫光拼音词库
    '.ld2': 'ld2',        // 灵格斯词典
    '.mb': 'jdmb',        // 极点五笔
    '.plist': 'plist',    // Mac简体拼音
    '.txt': 'sgpy'        // 搜狗拼音txt(默认)
};

module.exports = {
    SUPPORTED_FORMATS
};