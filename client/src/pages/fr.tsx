import { useEffect } from 'react';
import { Redirect } from 'wouter';
import { setUserLanguage } from '@/lib/i18n';

export default function FrenchPage() {
  useEffect(() => {
    setUserLanguage('fr');
  }, []);

  return <Redirect to="/" />;
}