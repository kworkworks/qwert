import { useEffect } from 'react';
import { Redirect } from 'wouter';
import { setUserLanguage } from '@/lib/i18n';

export default function SpanishPage() {
  useEffect(() => {
    setUserLanguage('es');
  }, []);

  return <Redirect to="/" />;
}