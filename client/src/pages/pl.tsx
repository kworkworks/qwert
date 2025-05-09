import { useEffect } from 'react';
import { Redirect } from 'wouter';
import { setUserLanguage } from '@/lib/i18n';

export default function PolishPage() {
  useEffect(() => {
    setUserLanguage('pl');
  }, []);

  return <Redirect to="/" />;
}