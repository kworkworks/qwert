import { useEffect } from 'react';
import { Redirect } from 'wouter';
import { setUserLanguage } from '@/lib/i18n';

export default function UkrainianPage() {
  useEffect(() => {
    setUserLanguage('uk');
  }, []);

  return <Redirect to="/" />;
}