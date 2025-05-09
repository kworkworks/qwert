import { useEffect } from 'react';
import { Redirect } from 'wouter';
import { setUserLanguage } from '@/lib/i18n';

export default function MalayPage() {
  useEffect(() => {
    setUserLanguage('ms');
  }, []);

  return <Redirect to="/" />;
}