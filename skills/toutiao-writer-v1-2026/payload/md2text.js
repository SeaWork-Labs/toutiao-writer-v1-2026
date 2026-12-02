// md2text.js - Markdown 转纯文本工具
// 用法：const { md2text } = require('./md2text.js');
//       const plainText = md2text(markdownContent);

function md2text(md) {
  if (!md || typeof md !== 'string') {
    return '';
  }
  
  return md
    // 去除标题（## ##）
    .replace(/^#{1,6}\s+/gm, '')
    // 去除加粗 **xx**
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    // 去除斜体 *xx*
    .replace(/\*([^*]+)\*/g, '$1')
    // 去除行内代码 `xx`
    .replace(/`([^`]+)`/g, '$1')
    // 去除代码块 ```xx```
    .replace(/```[\s\S]*?```/g, '')
    // 去除图片 ![xx](xx)
    .replace(/!\[.*?\]\(.*?\)/g, '')
    // 去除链接 [xx](xx)
    .replace(/\[([^\]]+)\]\(.*?\)/g, '$1')
    // 去除水平线 --- ***
    .replace(/^[-*_]{3,}\s*$/gm, '')
    // 列表项转 •
    .replace(/^[-*+]\s+/gm, '• ')
    // 数字列表
    .replace(/^\d+\.\s+/gm, '')
    // 去除引用 >
    .replace(/^>\s?/gm, '')
    // 去除HTML标签
    .replace(/<[^>]+>/g, '')
    // 去除多余空行
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// 命令行用法
if (require.main === module) {
  const fs = require('fs');
  const filePath = process.argv[2];
  
  if (!filePath) {
    console.error('用法：node md2text.js <markdown-file>');
    process.exit(1);
  }
  
  const mdContent = fs.readFileSync(filePath, 'utf-8');
  const plainText = md2text(mdContent);
  
  console.log(plainText);
}

module.exports = { md2text };
