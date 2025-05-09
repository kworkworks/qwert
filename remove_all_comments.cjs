const fs = require('fs');
const path = require('path');

function findFiles(dir, extensions, excludeDirs) {
  let results = [];
  const list = fs.readdirSync(dir);
  
  for (const file of list) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory()) {
      if (!excludeDirs.includes(file)) {
        results = results.concat(findFiles(fullPath, extensions, excludeDirs));
      }
    } else {
      const ext = path.extname(file).toLowerCase();
      if (extensions.includes(ext)) {
        results.push(fullPath);
      }
    }
  }
  
  return results;
}

function removeComments(filePath) {
  console.log(`Processing: ${filePath}`);
  
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Удаляем однострочные комментарии JS/TS
  content = content.replace(/\/\/.*$/gm, '');
  
  // Удаляем JSX комментарии типа {/* ... */}
  content = content.replace(/{\s*\/\*[\s\S]*?\*\/\s*}/g, '');
  
  // Удаляем многострочные комментарии
  content = content.replace(/\/\*[\s\S]*?\*\//g, '');
  
  // Сохраняем файл
  fs.writeFileSync(filePath, content, 'utf8');
}

// Определяем директорию поиска
const searchDir = 'client/src';
const fileExtensions = ['.ts', '.tsx', '.js', '.jsx'];
const excludeDirs = ['node_modules', 'dist', 'build', 'ui'];

// Находим все файлы
const files = findFiles(searchDir, fileExtensions, excludeDirs);
console.log(`Found ${files.length} files to process`);

// Обрабатываем каждый файл
for (const file of files) {
  removeComments(file);
}

console.log('All comments removed successfully!');
