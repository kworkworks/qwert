const fs = require('fs');
const path = require('path');

function removeJSXComments(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Заменяем JSX комментарии {/* */} на пустую строку
  const commentRegex = /{\s*\/\*.*?\*\/\s*}/gs;
  content = content.replace(commentRegex, '');
  
  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Removed JSX comments from ${filePath}`);
}

const filePath = process.argv[2];
if (!filePath) {
  console.error('Please provide a file path');
  process.exit(1);
}

removeJSXComments(filePath);
