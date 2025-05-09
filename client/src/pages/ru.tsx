import { useEffect } from 'react';
import { setUserLanguage } from '@/lib/i18n';
import LandingPage from '@/pages/landing';

export default function RussianPage() {
  useEffect(() => {
    setUserLanguage('ru');
  }, []);

  // Рендерим напрямую лендинг страницу вместо редиректа
  return <LandingPage />;
}