import { useEffect } from 'react';
import { Redirect } from 'wouter';
import { setUserLanguage } from '@/lib/i18n';

export default function JapanesePage() {
  useEffect(() => {
    setUserLanguage('ja');
  }, []);

  return <Redirect to="/" />;
}