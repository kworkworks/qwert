import { useEffect } from 'react';
import { Redirect } from 'wouter';
import { setUserLanguage } from '@/lib/i18n';

export default function ItalianPage() {
  useEffect(() => {
    setUserLanguage('it');
  }, []);

  return <Redirect to="/" />;
}