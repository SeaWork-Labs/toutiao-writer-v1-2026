// pre-publish-check.js - 发布前自动检查脚本
// 用法：node pre-publish-check.js <content-file> <title>

const fs = require('fs');
const path = require('path');

function checkContent(filePath, title) {
  const errors = [];
  const warnings = [];
  
  // 读取内容
  let content = '';
  try {
    content = fs.readFileSync(filePath, 'utf-8');
  } catch (e) {
    errors.push(`❌ 无法读取文件：${filePath}`);
    return { errors, warnings, passed: false };
  }
  
  // 1. 字数检查
  const textOnly = content.replace(/#\w+/g, '').replace(/\s+/g, ' ').trim();
  const wordCount = textOnly.length;
  
  if (wordCount < 500) {
    errors.push(`❌ 字数不足：当前 ${wordCount} 字，最低要求 500 字`);
  } else if (wordCount > 2500) {
    warnings.push(`⚠️ 字数偏多：当前 ${wordCount} 字，建议控制在 2500 字内`);
  } else {
    console.log(`✅ 字数达标：${wordCount} 字`);
  }
  
  // 2. 标题检查
  if (!title) {
    warnings.push(`⚠️ 未提供标题，无法检查`);
  } else {
    if (title.length < 20) {
      errors.push(`❌ 标题过短：${title.length} 字，建议 20-50 字`);
    } else if (title.length > 50) {
      warnings.push(`⚠️ 标题过长：${title.length} 字，建议 20-50 字`);
    } else {
      console.log(`✅ 标题长度合适：${title.length} 字`);
    }
    
    // 检查是否包含数字/悬念/情绪词
    const hasNumber = /\d/.test(title);
    const hasEmotion = /[！!？?~～]/.test(title);
    const hasSuspense = /竟然|没想到|突发|刚刚|重磅|揭秘/.test(title);
    
    if (!hasNumber && !hasEmotion && !hasSuspense) {
      warnings.push(`⚠️ 标题缺少吸引力（建议包含数字/悬念/情绪词）`);
    } else {
      console.log(`✅ 标题有吸引力`);
    }
  }
  
  // 3. 原创度检查
  const hasOpinion = /我认为|我觉得|在我看来|我的看法|说实话/.test(content);
  if (!hasOpinion) {
    errors.push(`❌ 缺少个人观点：未找到"我认为/我觉得"等表述`);
  } else {
    console.log(`✅ 包含个人观点`);
  }
  
  // 4. Markdown 语法检查
  const hasMarkdown = /##\s|#{1,6}\s|\*\*.+?\*\*|`.+?`/.test(content);
  if (hasMarkdown) {
    warnings.push(`⚠️ 检测到 Markdown 语法，今日头条编辑器不支持，建议转换`);
  } else {
    console.log(`✅ 无 Markdown 语法`);
  }
  
  // 5. 话题标签检查
  const hashtags = content.match(/#\w+/g) || [];
  if (hashtags.length < 2) {
    warnings.push(`⚠️ 话题标签偏少：当前 ${hashtags.length} 个，建议 2-4 个`);
  } else if (hashtags.length > 4) {
    warnings.push(`⚠️ 话题标签偏多：当前 ${hashtags.length} 个，建议 2-4 个`);
  } else {
    console.log(`✅ 话题标签数量合适：${hashtags.length} 个`);
  }
  
  // 6. 互动引导检查
  const hasInteraction = /你怎么看|欢迎评论|你觉得|说说你的看法/.test(content);
  if (!hasInteraction) {
    warnings.push(`⚠️ 缺少互动引导：建议结尾加"你怎么看？欢迎评论区聊聊~"`);
  } else {
    console.log(`✅ 包含互动引导`);
  }
  
  return {
    errors,
    warnings,
    passed: errors.length === 0,
    wordCount
  };
}

// 主程序
function main() {
  const args = process.argv.slice(2);
  const contentFile = args[0];
  const title = args[1];
  
  if (!contentFile) {
    console.log('用法：node pre-publish-check.js <content-file> [title]');
    console.log('示例：node pre-publish-check.js article.txt "AI行业迎来大变局"');
    process.exit(1);
  }
  
  console.log('📊 开始发布前检查...\n');
  
  const result = checkContent(contentFile, title);
  
  console.log('\n---\n');
  
  if (result.errors.length > 0) {
    console.log('❌ 错误：');
    result.errors.forEach(err => console.log(`  ${err}`));
  }
  
  if (result.warnings.length > 0) {
    console.log('⚠️  警告：');
    result.warnings.forEach(warn => console.log(`  ${warn}`));
  }
  
  console.log('\n---\n');
  
  if (result.passed) {
    console.log('✅ 检查通过！可以发布。');
    process.exit(0);
  } else {
    console.log('❌ 检查未通过！请修正后重新检查。');
    process.exit(1);
  }
}

main();
