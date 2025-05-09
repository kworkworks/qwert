const fs = require('fs');
const path = require('path');

function fixSvgUrls(filePath) {
  try {
    console.log(`Processing: ${filePath}`);
    
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Исправляем обрезанные URL в SVG элементах
    content = content.replace(/xmlns="http:/g, 'xmlns="http://www.w3.org/2000/svg');
    
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Fixed SVG URLs in ${filePath}`);
  } catch (error) {
    console.error(`Error processing ${filePath}: ${error.message}`);
  }
}

// Список файлов с проблемами
const filesToFix = [
  'client/src/pages/finances.tsx',
  'client/src/pages/landing.tsx',
  'client/src/components/trade/trading-options.tsx'
];

// Исправляем каждый файл
for (const file of filesToFix) {
  fixSvgUrls(file);
}

console.log('All SVG URLs fixed successfully!');
