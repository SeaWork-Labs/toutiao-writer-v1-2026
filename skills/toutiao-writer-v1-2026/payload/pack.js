// pack.js - 技能打包脚本（纯Node.js实现，无外部依赖）
// 用法：node pack.js [version]
// 示例：node pack.js v2.1

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const SKILL_DIR = __dirname;
const SKILL_NAME = 'toutiao-writer';
const OUTPUT_DIR = 'F:\\Skills';  // 技能包输出目录（以后都放这里）
const version = process.argv[2] || 'latest';

// 输出文件名
const outputName = version === 'latest' 
  ? `${SKILL_NAME}-latest.zip` 
  : `${SKILL_NAME}-${version}.zip`;

const outputPath = path.join(OUTPUT_DIR, outputName);
const tempDir = path.join(SKILL_DIR, '_temp_pack');

// 要打包的文件列表
const FILES_TO_PACK = [
  'SKILL.md',
  'CHANGELOG.md',
  'pack.js',
  'md2text.js',
  'run_inject.js',
  'pre-publish-check.js'
];

// 要打包的目录
const DIRS_TO_PACK = [
  'references',
  'assets',
  'scripts'
];

function log(msg) {
  console.log(msg);
}

function error(msg) {
  console.error('❌ ' + msg);
  process.exit(1);
}

function warn(msg) {
  console.warn('⚠️  ' + msg);
}

function success(msg) {
  console.log('✅ ' + msg);
}

// 清理临时目录
function cleanTemp() {
  if (fs.existsSync(tempDir)) {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

function packSkill() {
  log(`🚀 开始打包今日头条写作技能 ${version}...`);
  
  // 1. 创建临时目录
  cleanTemp();
  const skillTempDir = path.join(tempDir, SKILL_NAME);
  fs.mkdirSync(skillTempDir, { recursive: true });
  log(`📁 创建临时目录：${tempDir}`);
  
  // 2. 复制文件
  let fileCount = 0;
  FILES_TO_PACK.forEach(file => {
    const srcPath = path.join(SKILL_DIR, file);
    const destPath = path.join(skillTempDir, file);
    
    if (fs.existsSync(srcPath)) {
      fs.copyFileSync(srcPath, destPath);
      success(`已添加：${file}`);
      fileCount++;
    } else {
      warn(`跳过（不存在）：${file}`);
    }
  });
  
  // 3. 复制目录
  let dirCount = 0;
  DIRS_TO_PACK.forEach(dir => {
    const srcPath = path.join(SKILL_DIR, dir);
    const destPath = path.join(skillTempDir, dir);
    
    if (fs.existsSync(srcPath)) {
      fs.cpSync(srcPath, destPath, { recursive: true });
      success(`已添加目录：${dir}/`);
      dirCount++;
    } else {
      warn(`跳过目录（不存在）：${dir}/`);
    }
  });
  
  log(`\n📊 统计：文件 ${fileCount} 个，目录 ${dirCount} 个`);
  
  // 4. 打包为 zip（使用 PowerShell Compress-Archive）
  log(`\n📦 开始打包...`);
  
  // 删除旧文件
  if (fs.existsSync(outputPath)) {
    fs.unlinkSync(outputPath);
    warn(`删除旧文件：${outputName}`);
  }
  
  try {
    // 使用 PowerShell Compress-Archive
    const psCommand = `Compress-Archive -Path "${skillTempDir}\\*" -DestinationPath "${outputPath}" -Force`;
    execSync(`powershell -Command "${psCommand}"`, { stdio: 'inherit' });
    
    // 5. 显示结果
    const stats = fs.statSync(outputPath);
    const fileSize = (stats.size / 1024).toFixed(2);
    
    log('\n' + '='.repeat(50));
    success(`技能打包完成！`);
    log(`📦 文件：${outputPath}`);
    log(`📊 大小：${fileSize} KB`);
    log('='.repeat(50) + '\n');
    
  } catch (e) {
    error(`打包失败：${e.message}`);
  } finally {
    // 6. 清理临时目录
    cleanTemp();
    log(`🧹 清理临时文件完成`);
  }
}

// 主程序
function main() {
  // 检查是否在技能目录中
  if (!fs.existsSync(path.join(SKILL_DIR, 'SKILL.md'))) {
    error('未找到 SKILL.md，请在技能目录中运行此脚本');
  }
  
  log(`\n========== 今日头条写作技能打包器 ==========`);
  log(`技能目录：${SKILL_DIR}`);
  log(`输出文件：${outputName}`);
  log(`============================================\n`);
  
  packSkill();
}

main();
