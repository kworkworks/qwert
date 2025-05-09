import { useEffect } from 'react';
import { setUserLanguage } from '@/lib/i18n';
import LandingPage from '@/pages/landing';

export default function EnglishPage() {
  useEffect(() => {
    setUserLanguage('en');
  }, []);

  // Рендерим напрямую лендинг страницу вместо редиректа
  return <LandingPage />;
}