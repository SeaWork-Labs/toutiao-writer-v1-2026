// run_inject.js - 注入内容到头条微头条编辑器
const { spawnSync } = require('child_process');
const xbPath = 'E:\\\\龙虾AI\\\\QClaw\\\\resources\\\\openclaw\\\\config\\\\skills\\\\xbrowser\\\\scripts\\\\xb.cjs';
const content = process.argv[2]; // 通过命令行参数传入内容

// 注意：const变量在eval中持久存在，每次执行需换变量名
const code = '
(function(){
  const editorEl3 = document.querySelector('#post-content textarea, .ProseMirror, [contenteditable=true], .ql-editor');
  if(!editorEl3) return JSON.stringify({error:'\''editor not found'\''});
  editorEl3.focus();
  const html = ' + JSON.stringify(content) + ';
  if(editorEl3.tagName === '\''TEXTAREA'\''){
    editorEl3.value = html;
  } else {
    editorEl3.innerHTML = html;
  }
  editorEl3.dispatchEvent(new Event('\''input'\'', {bubbles:true}));
  editorEl3.dispatchEvent(new Event('\''change'\'', {bubbles:true}));
  return JSON.stringify({ok:'\''set'\'', length: html.length});
})()
';

const result = spawnSync('C:\\\\Program Files\\\\nodejs\\\\node.exe', [
  xbPath, '\''run'\'', '\''--browser'\'', '\''default'\'', '\''eval'\'', code
], { shell: false, encoding: '\''utf-8'\'' });

console.log(result.stdout);
if(result.stderr) console.error(result.stderr);
