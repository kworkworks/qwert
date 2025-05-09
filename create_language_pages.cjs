const fs = require('fs');
const path = require('path');

// Список всех языков
const languages = [
  'es', // Español
  'it', // Italiano
  'pl', // Polski
  'id', // Indonesian
  'fr', // Français
  'th', // Thai
  'vi', // Tiếng Việt
  'ar', // العربية
  'ms', // Malay
  'zh', // 中文
  'tr', // Türkçe
  'ja', // 日本語
  'ko', // 한국어
  'fa', // فارسی
  'sr', // Српски
  'ro', // Română
  'hr', // Hrvatski
  'hi', // हिन्दी
  'el', // ελληνικά
  'bn', // বাংলা
  'uk', // Українська
  'fil', // Pilipinas
  'sw'  // Kiswahili
];

// Шаблон для страницы языка
const getLanguageTemplate = (langCode, langName) => `import { useEffect } from 'react';
import { Redirect } from 'wouter';
import { setUserLanguage } from '@/lib/i18n';

export default function ${langName}Page() {
  useEffect(() => {
    setUserLanguage('${langCode}');
  }, []);

  return <Redirect to="/" />;
}`;

// Отображение кодов языков на названия классов
const languageNames = {
  'es': 'Spanish',
  'it': 'Italian',
  'pl': 'Polish',
  'id': 'Indonesian',
  'fr': 'French',
  'th': 'Thai',
  'vi': 'Vietnamese',
  'ar': 'Arabic',
  'ms': 'Malay',
  'zh': 'Chinese',
  'tr': 'Turkish',
  'ja': 'Japanese',
  'ko': 'Korean',
  'fa': 'Persian',
  'sr': 'Serbian',
  'ro': 'Romanian',
  'hr': 'Croatian',
  'hi': 'Hindi',
  'el': 'Greek',
  'bn': 'Bengali',
  'uk': 'Ukrainian',
  'fil': 'Filipino',
  'sw': 'Swahili'
};

// Создаем страницы для каждого языка
languages.forEach(lang => {
  const langName = languageNames[lang];
  const pageContent = getLanguageTemplate(lang, langName);
  const filePath = path.join('client/src/pages', `${lang}.tsx`);
  
  fs.writeFileSync(filePath, pageContent);
  console.log(`Created language page for ${lang} (${langName})`);
});

console.log('All language pages created successfully!');
