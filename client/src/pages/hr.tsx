import { useEffect } from 'react';
import { Redirect } from 'wouter';
import { setUserLanguage } from '@/lib/i18n';

export default function CroatianPage() {
  useEffect(() => {
    setUserLanguage('hr');
  }, []);

  return <Redirect to="/" />;
}