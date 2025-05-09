import { Switch, Route, useLocation, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import TradePage from "@/pages/trade";
import ActiveTradesPage from "@/pages/active-trades";
import TradeHistoryPage from "@/pages/trade-history";
import FinancesPage from "@/pages/finances/index";
import CabinetPage from "@/pages/cabinet";
import LandingPage from "@/pages/landing";
import AuthPage from "@/pages/auth-page";
// Удалена страница демо-счета
// Страница демо-торговли удалена - используется основная страница с параметром
import SafePage from "@/pages/safe";
import SettingsPage from "@/pages/settings";
import NotFound from "@/pages/not-found";
import AffiliatePage from "@/pages/affiliate";
import PromoPage from "@/pages/promo-page";
import NotificationsPage from "@/pages/notifications-page";
import SettingsPageNew from "@/pages/settings-page";
import ReferralPage from "@/pages/ReferralPage";
import CryptoDepositPage from "@/pages/CryptoDepositPage";
import AdminPanel from "@/components/admin/AdminPanel";
import AdminPage from "@/pages/admin";


import { useAuthStore } from "@/store/auth-store";
import { useEffect, useState } from "react";
import AuthModal from "@/components/auth-modal";
import { LanguageProvider } from "@/hooks/use-language";
import LanguageSwitcher from "@/components/language-switcher";
import { useLanguage } from "@/hooks/use-language";
import { useSettingsStore, applyDarkTheme } from "@/store/settings-store";
import TermsPage from "@/pages/terms";
import PrivacyPage from "@/pages/privacy";

// Импортируем языковую страницу
import RuPage from "@/pages/ru";

function Router() {
  const { isAuthenticated, isAuthModalOpen, toggleAuthModal, init } = useAuthStore();
  const { language } = useLanguage();
  const [location, navigate] = useLocation();
  
  // Инициализация авторизации
  useEffect(() => {
    init();
  }, [init]);
  
  // Убрано управление темой, используется только тёмная тема
  
  // Перенаправление с корня на страницу начальной страницы
  useEffect(() => {
    // Проверяем, что мы точно на корневом пути и явно проверяем на прямое совпадение
    if (location === "/" || location === "") {
      // Перенаправляем на русскую начальную страницу
      navigate(`/ru`);
    }
  }, [location, navigate]);
  
  // Навигация по страницам
  // Кнопка профиля интегрирована непосредственно в каждую страницу

  return (
    <>
      {/* Основной интерфейс использует кнопки профиля в каждой странице */}
      
      <Switch>
        {/* Корневой путь - перенаправляем на русскую страницу */}
        <Route path="/">
          {() => {
            return <LandingPage />;
          }}
        </Route>
        
        {/* Языковые страницы */}
        <Route path="/ru" component={RuPage} />
        
        {/* Стандартные маршруты (с языковыми префиксами) */}
        <Route path="/ru/login" component={AuthPage} />
        <Route path="/ru/register" component={AuthPage} />
        <Route path="/ru/reg" component={AuthPage} />
        
        {/* Основные страницы (с языковыми префиксами) */}
        {/* Russian routes */}
        <Route path="/ru">
          {isAuthenticated ? <TradePage /> : <LandingPage />}
        </Route>
        <Route path="/ru/trade">
          {isAuthenticated ? <TradePage /> : <Redirect to="/ru/login" />}
        </Route>
        <Route path="/ru/active-trades">
          {isAuthenticated ? <ActiveTradesPage /> : <LandingPage />}
        </Route>
        <Route path="/ru/trade-history">
          {isAuthenticated ? <TradeHistoryPage /> : <LandingPage />}
        </Route>

        <Route path="/ru/finances">
          {isAuthenticated ? <FinancesPage /> : <LandingPage />}
        </Route>
        <Route path="/ru/cabinet">
          {isAuthenticated ? <CabinetPage /> : <LandingPage />}
        </Route>
        <Route path="/ru/safe">
          {isAuthenticated ? <SafePage /> : <LandingPage />}
        </Route>
        <Route path="/ru/settings">
          {isAuthenticated ? <SettingsPageNew /> : <LandingPage />}
        </Route>

        <Route path="/ru/affiliate">
          {isAuthenticated ? <AffiliatePage /> : <Redirect to="/ru/login" />}
        </Route>

        <Route path="/ru/referral">
          {isAuthenticated ? <ReferralPage /> : <Redirect to="/ru/login" />}
        </Route>
        
        {/* Новые маршруты для настроек, промокодов и уведомлений */}
        <Route path="/ru/settings-new">
          {isAuthenticated ? <SettingsPageNew /> : <Redirect to="/ru/login" />}
        </Route>
        <Route path="/ru/promo">
          {isAuthenticated ? <PromoPage /> : <Redirect to="/ru/login" />}
        </Route>
        <Route path="/ru/notifications">
          {isAuthenticated ? <NotificationsPage /> : <Redirect to="/ru/login" />}
        </Route>
        <Route path="/ru/crypto-deposit">
          {isAuthenticated ? <CryptoDepositPage /> : <Redirect to="/ru/login" />}
        </Route>
        {/* Маршрут для социальной торговли удален - теперь используется модальное окно */}
        {/* Маршруты для демо-счета */}
        {/* Все маршруты, связанные с демо-счетом, полностью удалены! */}
        <Route path="/safe">
          {isAuthenticated ? <SafePage /> : <Redirect to="/ru/login" />}
        </Route>
        
        {/* Статические страницы */}
        <Route path="/ru/terms" component={TermsPage} />
        <Route path="/ru/privacy" component={PrivacyPage} />
        
        {/* Админ-панель */}
        <Route path="/admin" component={AdminPage} />
        
        {/* 404 страница */}
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

function App() {
  const pathname = window.location.pathname;
  
  // Применяем темную тему при загрузке
  useEffect(() => {
    // Применяем темную тему
    applyDarkTheme();
    
    // Добавляем дополнительное логирование для отладки
    console.log(`Применена тёмная тема`);
  }, []);
  
  // Определяем, является ли текущая страница полноэкранной
  // Проверяем как старые URL, так и новые с языковым префиксом
  const isFullscreenPage = 
    pathname.endsWith('/landing') || 
    pathname.endsWith('/login') || 
    pathname.endsWith('/register') || 
    pathname.endsWith('/reg') ||
    pathname.endsWith('/terms') || 
    pathname.endsWith('/privacy') ||
    pathname.match(/^\/ru\/?$/) !== null; // Только русская языковая страница
  
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <div className={isFullscreenPage ? '' : 'app-container'}>
          <Router />
          <AdminPanel />
          <Toaster />
        </div>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export default App;
