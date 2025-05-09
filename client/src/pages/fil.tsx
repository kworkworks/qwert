import { useEffect } from 'react';
import { Redirect } from 'wouter';
import { setUserLanguage } from '@/lib/i18n';

export default function FilipinoPage() {
  useEffect(() => {
    setUserLanguage('fil');
  }, []);

  return <Redirect to="/" />;
}