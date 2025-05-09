import { useEffect } from 'react';
import { Redirect } from 'wouter';
import { setUserLanguage } from '@/lib/i18n';

export default function TurkishPage() {
  useEffect(() => {
    setUserLanguage('tr');
  }, []);

  return <Redirect to="/" />;
}