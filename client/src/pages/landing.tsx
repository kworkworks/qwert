import React, { useEffect, useState, useCallback } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/auth-store';
import '../assets/landing.css';
import '../assets/animations.css';
import { ArrowRight, ChevronRight, Award, ArrowUp, ArrowDown, ArrowUpRight, BarChart2, BarChart3, Clock, Coins, CreditCard, LineChart, Lock, Settings, Shield, Star, TrendingUp, Timer, Trophy, Users, Zap, Layers, Globe } from 'lucide-react';
import logoSvg from '../assets/images/pocket-option-logo.png';
import { useLanguage } from '@/hooks/use-language';

interface LiveCurrencyRateProps {
  symbol: string;
}

function LiveCurrencyRate({ symbol }: LiveCurrencyRateProps) {
  const [price, setPrice] = useState<number | null>(null);
  const [prevPrice, setPrevPrice] = useState<number | null>(null);
  const [change, setChange] = useState<number>(0);
  
  const fetchPrice = useCallback(async () => {
    try {
      const response = await fetch('/api/assets');
      const data = await response.json();
      
      const asset = data.find((a: any) => a.symbol === symbol);
      
      if (asset) {
        setPrevPrice(price);
        setPrice(asset.currentPrice);
        
        if (prevPrice !== null) {
          const priceChange = ((asset.currentPrice - prevPrice) / prevPrice) * 100;
          setChange(priceChange);
        }
      }
    } catch (error) {
      console.error('Ошибка при получении цены:', error);
    }
  }, [symbol, price, prevPrice]);
  
  useEffect(() => {
    fetchPrice();
    
    const interval = setInterval(fetchPrice, 5000);
    
    return () => clearInterval(interval);
  }, [fetchPrice]);
  
  const getPriceColorClass = () => {
    if (change > 0) return 'text-[#36DE9A]';
    if (change < 0) return 'text-[#FF5C5C]';
    return 'text-white';
  };
  
  const formatPrice = (value: number | null) => {
    if (value === null) return '...';
    
    if (symbol === 'BTC/USD') {
      return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    
    return value.toFixed(5);
  };
  
  return (
    <div className="flex justify-between items-center text-xs">
      <span className="text-white">{symbol}</span>
      <div className="flex items-center">
        <span className={`${getPriceColorClass()} transition-colors duration-300`}>
          {formatPrice(price)}
        </span>
        {change !== 0 && (
          <span className={`${getPriceColorClass()} text-[10px] ml-1.5`}>
            {change > 0 ? '+' : ''}{change.toFixed(2)}%
          </span>
        )}
      </div>
    </div>
  );
}

export default function LandingPage() {
  const { isAuthenticated, toggleAuthModal } = useAuthStore();
  const [, navigate] = useLocation();
  const [mounted, setMounted] = useState(false);
  const { language, t } = useLanguage();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(`/${language}`);
    }
  }, [isAuthenticated, navigate, language]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#080F20] to-[#0A121F] text-white overflow-hidden landing-page relative max-w-[100vw]">

      <div className="absolute top-0 left-0 w-full h-full overflow-hidden">
        
        <div className="blur-blob absolute top-0 right-0 w-[700px] h-[700px] bg-[#36DE9A] opacity-5 rounded-full blur-[180px] transform translate-x-1/4 -translate-y-1/4"></div>
        <div className="blur-blob absolute bottom-1/3 left-0 w-[500px] h-[500px] bg-[#4A72FF] opacity-5 rounded-full blur-[150px] transform -translate-x-1/4"></div>
        <div className="blur-blob absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-[#36DE9A] opacity-6 rounded-full blur-[180px]"></div>
        
        
        <div className="absolute inset-0 grid-background"></div>
        
        
        <div className="circle-decoration absolute top-1/4 right-1/3 opacity-30"></div>
        <div className="circle-decoration absolute bottom-1/4 left-1/3 opacity-20"></div>
        
        
        <div className="glow-dot absolute top-[15%] left-[20%]"></div>
        <div className="glow-dot absolute top-[45%] right-[30%]"></div>
        <div className="glow-dot absolute bottom-[25%] left-[40%]"></div>
        <div className="glow-dot absolute top-[60%] right-[15%]"></div>
        <div className="glow-dot absolute bottom-[10%] right-[45%]"></div>
        
        
        <div className="dotted-line absolute top-[15%] left-[20%] w-[15%] rotate-[30deg]"></div>
        <div className="dotted-line absolute top-[45%] right-[30%] w-[10%] rotate-[-45deg]"></div>
        <div className="dotted-line absolute bottom-[25%] left-[40%] w-[20%] rotate-[15deg]"></div>
        
        
        <div className="absolute left-0 right-0 h-[1px] top-1/2 bg-gradient-to-r from-transparent via-[#36DE9A20] to-transparent"></div>
        <div className="absolute top-0 bottom-0 w-[1px] left-1/2 bg-gradient-to-b from-transparent via-[#36DE9A20] to-transparent"></div>
      </div>
      
      <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12 relative z-10 overflow-hidden">
        <header className="flex justify-between items-center mb-24 relative">
          <div className={`flex items-center ${mounted ? 'animate-fadeIn' : 'opacity-0'}`}>
            <div className="w-14 h-14 rounded-xl overflow-hidden flex items-center justify-center shadow-[0_4px_20px_rgba(9,132,227,0.25)] mr-4 animate-pulse">
              <img src={logoSvg} alt="Logo" className="w-full h-full object-cover" />
            </div>
            <h1 className="text-2xl font-bold text-white">
              <span className="bg-gradient-to-r from-[#0984e3] to-[#00f2fe] text-transparent bg-clip-text">Pro</span><span className="bg-gradient-to-r from-[#00f2fe] to-[#4cd964] text-transparent bg-clip-text">Trade</span><span className="bg-gradient-to-r from-[#4cd964] to-[#0984e3] text-transparent bg-clip-text">Option</span>
            </h1>
          </div>

        </header>

        <main>
          
          <div className="flex flex-col lg:flex-row items-center justify-between gap-16 mb-32 relative">
            <div className="lg:w-1/2">
              <h2 className={`text-5xl sm:text-6xl font-bold mb-8 leading-tight hero-heading ${mounted ? 'animate-slideInLeft' : 'opacity-0'}`}>
                <>Революционная <span className="highlight">торговая платформа</span> нового поколения</>
              </h2>
              <p className={`text-gray-300 text-xl mb-6 ${mounted ? 'animate-slideInLeft delay-200' : 'opacity-0'}`}>
                Откройте мир современного трейдинга с передовыми инструментами анализа, мгновенными выплатами и уникальными возможностями для заработка.
              </p>
              <div className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-10 ${mounted ? 'animate-slideInLeft delay-300' : 'opacity-0'}`}>
                <div className="flex items-center">
                  <div className="w-8 h-8 rounded-full bg-[#36DE9A]/20 flex items-center justify-center mr-3">
                    <BarChart2 size={16} className="text-[#36DE9A]" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">Профессиональный график</p>
                    <p className="text-xs text-gray-400">Продвинутый технический анализ</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <div className="w-8 h-8 rounded-full bg-[#36DE9A]/20 flex items-center justify-center mr-3">
                    <Timer size={16} className="text-[#36DE9A]" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">Быстрая торговля</p>
                    <p className="text-xs text-gray-400">Сделки от 5 секунд</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <div className="w-8 h-8 rounded-full bg-[#36DE9A]/20 flex items-center justify-center mr-3">
                    <Award size={16} className="text-[#36DE9A]" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">Турниры трейдеров</p>
                    <p className="text-xs text-gray-400">Призовой фонд $1,000+</p>
                  </div>
                </div>
              </div>
              <div className={`flex flex-wrap gap-4 ${mounted ? 'animate-slideInLeft delay-400' : 'opacity-0'}`}>
                <Button 
                  className="bg-gradient-to-r from-[#0984e3] to-[#4cd964] hover:from-[#0876cb] hover:to-[#45c259] text-white font-bold px-8 py-6 shadow-[0_4px_15px_rgba(9,132,227,0.3)] text-lg"
                  onClick={() => navigate(`/ru/register`)}
                >
                  Зарегистрироваться <ChevronRight className="ml-1" />
                </Button>
                <Button 
                  variant="outline"
                  className="border-[#0984e3] text-transparent bg-gradient-to-r from-[#0984e3] to-[#4cd964] bg-clip-text hover:bg-[#0984e3]/10 px-8 py-6 text-lg"
                  onClick={() => navigate(`/ru/login`)}
                >
                  Войти
                </Button>
              </div>
            </div>
            
            <div className={`lg:w-1/2 perspective-container ${mounted ? 'animate-scaleUp delay-500' : 'opacity-0'}`}>
              
              <div className="glass-card card-3d relative animate-float rounded-xl shadow-[0_20px_80px_rgba(54,222,154,0.15)] border border-[#36DE9A]/10 p-6">
                
                
                <div className="flex items-center mb-5">
                  <div className="w-12 h-12 bg-gradient-to-br from-[#36DE9A] to-[#4A72FF] rounded-2xl flex items-center justify-center mr-4 shadow-lg">
                    <Star className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white">Преимущества платформы</h3>
                    <p className="text-gray-400">Почему тысячи трейдеров выбирают нас</p>
                  </div>
                </div>
                
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  
                  <div className="p-4 bg-[rgba(15,18,20,0.5)] rounded-xl border border-[#1F2628]/50 backdrop-blur-md">
                    <div className="flex items-start mb-3">
                      <div className="w-8 h-8 rounded-lg bg-[#36DE9A]/10 flex items-center justify-center mr-3 mt-1">
                        <LineChart className="h-4 w-4 text-[#36DE9A]" />
                      </div>
                      <div>
                        <h4 className="font-semibold mb-1">Профессиональные графики</h4>
                        <p className="text-xs text-gray-400">50+ индикаторов и инструментов технического анализа</p>
                      </div>
                    </div>
                    <div className="shimmer h-[3px] bg-gradient-to-r from-transparent via-[#36DE9A]/30 to-transparent rounded-full"></div>
                  </div>
                  
                  
                  <div className="p-4 bg-[rgba(15,18,20,0.5)] rounded-xl border border-[#1F2628]/50 backdrop-blur-md">
                    <div className="flex items-start mb-3">
                      <div className="w-8 h-8 rounded-lg bg-[#36DE9A]/10 flex items-center justify-center mr-3 mt-1">
                        <Timer className="h-4 w-4 text-[#36DE9A]" />
                      </div>
                      <div>
                        <h4 className="font-semibold mb-1">Мгновенные выплаты</h4>
                        <p className="text-xs text-gray-400">Вывод прибыли 24/7 без задержек и комиссий</p>
                      </div>
                    </div>
                    <div className="shimmer h-[3px] bg-gradient-to-r from-transparent via-[#36DE9A]/30 to-transparent rounded-full"></div>
                  </div>
                  
                  
                  <div className="p-4 bg-[rgba(15,18,20,0.5)] rounded-xl border border-[#1F2628]/50 backdrop-blur-md">
                    <div className="flex items-start mb-3">
                      <div className="w-8 h-8 rounded-lg bg-[#36DE9A]/10 flex items-center justify-center mr-3 mt-1">
                        <Shield className="h-4 w-4 text-[#36DE9A]" />
                      </div>
                      <div>
                        <h4 className="font-semibold mb-1">Безопасность средств</h4>
                        <p className="text-xs text-gray-400">Защищенный сейф и двухфакторная аутентификация</p>
                      </div>
                    </div>
                    <div className="shimmer h-[3px] bg-gradient-to-r from-transparent via-[#36DE9A]/30 to-transparent rounded-full"></div>
                  </div>
                  
                  
                  <div className="p-4 bg-[rgba(15,18,20,0.5)] rounded-xl border border-[#1F2628]/50 backdrop-blur-md">
                    <div className="flex items-start mb-3">
                      <div className="w-8 h-8 rounded-lg bg-[#36DE9A]/10 flex items-center justify-center mr-3 mt-1">
                        <Users className="h-4 w-4 text-[#36DE9A]" />
                      </div>
                      <div>
                        <h4 className="font-semibold mb-1">Социальная торговля</h4>
                        <p className="text-xs text-gray-400">Копирование сделок успешных трейдеров</p>
                      </div>
                    </div>
                    <div className="shimmer h-[3px] bg-gradient-to-r from-transparent via-[#36DE9A]/30 to-transparent rounded-full"></div>
                  </div>
                </div>
                
                
                <div className="bg-[rgba(15,18,20,0.7)] rounded-xl p-4 mb-6 backdrop-blur-md border border-[#1F2628]/50">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                    <div>
                      <div className="text-[#36DE9A] text-xl font-bold mb-1 shimmer">95%</div>
                      <p className="text-xs text-gray-400">Доходность</p>
                    </div>
                    <div>
                      <div className="text-[#36DE9A] text-xl font-bold mb-1 shimmer">100+</div>
                      <p className="text-xs text-gray-400">Активов</p>
                    </div>
                    <div>
                      <div className="text-[#36DE9A] text-xl font-bold mb-1 shimmer">10$</div>
                      <p className="text-xs text-gray-400">Мин. депозит</p>
                    </div>
                    <div>
                      <div className="text-[#36DE9A] text-xl font-bold mb-1 shimmer">5c</div>
                      <p className="text-xs text-gray-400">Мин. сделка</p>
                    </div>
                  </div>
                </div>
                

              </div>
            </div>
          </div>
          
          
          <div className="mb-32 relative">
            <div className="text-center mb-16">
              <div className={`inline-block px-4 py-1.5 bg-[#36DE9A]/10 border border-[#36DE9A]/20 rounded-full text-sm text-[#36DE9A] font-medium mb-4 ${mounted ? 'animate-fadeIn delay-700' : 'opacity-0'}`}>
                Быстрый старт
              </div>
              <h2 className={`text-4xl sm:text-5xl font-bold mb-4 ${mounted ? 'animate-fadeIn delay-800' : 'opacity-0'}`}>
                Как <span className="text-[#36DE9A]">начать торговлю</span>
              </h2>
              <p className={`text-gray-400 max-w-xl mx-auto ${mounted ? 'animate-fadeIn delay-900' : 'opacity-0'}`}>
                Всего 3 простых шага отделяют вас от первой прибыльной сделки
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              
              <div className={`relative group ${mounted ? 'animate-fadeInUp delay-800' : 'opacity-0'}`}>
                <div className="absolute inset-0 bg-gradient-to-r from-[#0984e3]/20 to-[#4cd964]/20 rounded-xl blur-xl group-hover:opacity-100 opacity-0 transition-opacity duration-500"></div>
                <div className="relative p-6 rounded-xl border border-[#1F2628] overflow-hidden bg-[rgba(15,18,20,0.5)] backdrop-blur-md h-full">
                  <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[#0984e3] to-[#4cd964] mb-6 shadow-xl">
                    <Users className="h-8 w-8 text-white" />
                  </div>
                  <div className="absolute -right-4 -top-4 text-[120px] font-bold text-[rgba(54,222,154,0.08)]">1</div>
                  <h3 className="text-xl font-bold mb-2">Создайте аккаунт</h3>
                  <p className="text-gray-400">Быстрая регистрация за 30 секунд, только email и пароль</p>
                  
                  <div className="mt-6 flex flex-col gap-2">
                    <div className="flex items-center">
                      <div className="w-5 h-5 rounded-full bg-[#36DE9A]/20 flex items-center justify-center mr-3">
                        <ArrowRight size={12} className="text-[#36DE9A]" />
                      </div>
                      <p className="text-sm text-gray-300">Мгновенная регистрация</p>
                    </div>
                    <div className="flex items-center">
                      <div className="w-5 h-5 rounded-full bg-[#36DE9A]/20 flex items-center justify-center mr-3">
                        <ArrowRight size={12} className="text-[#36DE9A]" />
                      </div>
                      <p className="text-sm text-gray-300">Конфиденциальность данных</p>
                    </div>
                    <div className="flex items-center">
                      <div className="w-5 h-5 rounded-full bg-[#36DE9A]/20 flex items-center justify-center mr-3">
                        <ArrowRight size={12} className="text-[#36DE9A]" />
                      </div>
                      <p className="text-sm text-gray-300">Доступ с любого устройства</p>
                    </div>
                  </div>
                </div>
              </div>
              
              
              <div className={`relative group ${mounted ? 'animate-fadeInUp delay-900' : 'opacity-0'}`}>
                <div className="absolute inset-0 bg-gradient-to-r from-[#0984e3]/20 to-[#4cd964]/20 rounded-xl blur-xl group-hover:opacity-100 opacity-0 transition-opacity duration-500"></div>
                <div className="relative p-6 rounded-xl border border-[#1F2628] overflow-hidden bg-[rgba(15,18,20,0.5)] backdrop-blur-md h-full">
                  <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[#0984e3] to-[#4cd964] mb-6 shadow-xl">
                    <CreditCard className="h-8 w-8 text-white" />
                  </div>
                  <div className="absolute -right-4 -top-4 text-[120px] font-bold text-[rgba(54,222,154,0.08)]">2</div>
                  <h3 className="text-xl font-bold mb-2">Пополните баланс</h3>
                  <p className="text-gray-400">Множество способов пополнения счета от 10$ без комиссии</p>
                  
                  <div className="mt-6 flex flex-col gap-2">
                    <div className="flex items-center">
                      <div className="w-5 h-5 rounded-full bg-[#36DE9A]/20 flex items-center justify-center mr-3">
                        <ArrowRight size={12} className="text-[#36DE9A]" />
                      </div>
                      <p className="text-sm text-gray-300">Банковские карты</p>
                    </div>
                    <div className="flex items-center">
                      <div className="w-5 h-5 rounded-full bg-[#36DE9A]/20 flex items-center justify-center mr-3">
                        <ArrowRight size={12} className="text-[#36DE9A]" />
                      </div>
                      <p className="text-sm text-gray-300">Криптовалюты</p>
                    </div>
                    <div className="flex items-center">
                      <div className="w-5 h-5 rounded-full bg-[#36DE9A]/20 flex items-center justify-center mr-3">
                        <ArrowRight size={12} className="text-[#36DE9A]" />
                      </div>
                      <p className="text-sm text-gray-300">Электронные кошельки</p>
                    </div>
                  </div>
                </div>
              </div>
              
              
              <div className={`relative group ${mounted ? 'animate-fadeInUp delay-1000' : 'opacity-0'}`}>
                <div className="absolute inset-0 bg-gradient-to-r from-[#0984e3]/20 to-[#4cd964]/20 rounded-xl blur-xl group-hover:opacity-100 opacity-0 transition-opacity duration-500"></div>
                <div className="relative p-6 rounded-xl border border-[#1F2628] overflow-hidden bg-[rgba(15,18,20,0.5)] backdrop-blur-md h-full">
                  <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[#0984e3] to-[#4cd964] mb-6 shadow-xl">
                    <BarChart2 className="h-8 w-8 text-white" />
                  </div>
                  <div className="absolute -right-4 -top-4 text-[120px] font-bold text-[rgba(54,222,154,0.08)]">3</div>
                  <h3 className="text-xl font-bold mb-2">Начните торговать</h3>
                  <p className="text-gray-400">Выбирайте актив, направление и время экспирации сделки</p>
                  
                  <div className="mt-6 flex flex-col gap-2">
                    <div className="flex items-center">
                      <div className="w-5 h-5 rounded-full bg-[#36DE9A]/20 flex items-center justify-center mr-3">
                        <ArrowRight size={12} className="text-[#36DE9A]" />
                      </div>
                      <p className="text-sm text-gray-300">Профессиональные графики</p>
                    </div>
                    <div className="flex items-center">
                      <div className="w-5 h-5 rounded-full bg-[#36DE9A]/20 flex items-center justify-center mr-3">
                        <ArrowRight size={12} className="text-[#36DE9A]" />
                      </div>
                      <p className="text-sm text-gray-300">Прибыль до 95%</p>
                    </div>
                    <div className="flex items-center">
                      <div className="w-5 h-5 rounded-full bg-[#36DE9A]/20 flex items-center justify-center mr-3">
                        <ArrowRight size={12} className="text-[#36DE9A]" />
                      </div>
                      <p className="text-sm text-gray-300">Сделки от 5 секунд до 24 часов</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            
            <div className="text-center mt-8">
              <Button 
                className={`bg-gradient-to-r from-[#FFA500] to-[#FF5C5C] hover:from-[#FF8C00] hover:to-[#FF4040] text-white font-medium px-8 py-4 rounded-xl shadow-lg hover:shadow-xl transition-all ${mounted ? 'animate-fadeIn delay-1100' : 'opacity-0'}`}
                onClick={() => navigate(`/ru/register`)}
              >
                Начать торговлю на мировых рынках <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </div>

          
          <div className="mb-32 relative">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              
              <div className={`feature-card relative overflow-hidden rounded-xl ${mounted ? 'animate-fadeInUp delay-700' : 'opacity-0'}`}>
                <div className="absolute inset-0 bg-gradient-to-br from-[#121720] via-[#141C26] to-[#121720] -z-10"></div>
                <div className="absolute inset-0 card-noise opacity-30 mix-blend-soft-light"></div>
                <div className="absolute top-0 right-0 w-[250px] h-[250px] bg-[#36DE9A] opacity-[0.03] blur-[60px] rounded-full -z-10 transform translate-x-1/3 -translate-y-1/3"></div>
                
                <div className="p-6 h-full flex flex-col">
                  <div className="w-12 h-12 rounded-2xl bg-[#36DE9A]/10 backdrop-blur-md border border-[#36DE9A]/20 flex items-center justify-center mb-5">
                    <Clock className="h-6 w-6 text-[#36DE9A]" />
                  </div>
                  
                  <div className="mb-4">
                    <div className="flex items-center">
                      <h3 className="text-2xl font-bold bg-gradient-to-r from-[#36DE9A] to-[#4cd964] text-transparent bg-clip-text">Отложенные ордера</h3>
                      <div className="h-[2px] w-20 bg-gradient-to-r from-[#36DE9A] to-[#4cd964] rounded-full mt-1 ml-4"></div>
                    </div>
                  </div>
                  
                  <p className="text-gray-300 mb-6">Планируйте сделки заранее по выгодным ценам или в определенное время. Открывайте сделки автоматически при достижении нужных уровней.</p>
                  
                  <div className="mt-auto">
                    <div className="mb-4 grid grid-cols-2 gap-3">
                      <div className="p-3 rounded-lg border border-[#1F2628]/50 bg-[#0F1216]/50">
                        <div className="flex items-center mb-2">
                          <div className="w-6 h-6 rounded-full bg-[#36DE9A]/10 flex items-center justify-center mr-2">
                            <TrendingUp size={12} className="text-[#36DE9A]" />
                          </div>
                          <div className="text-sm font-medium">Ордер по цене</div>
                        </div>
                        <p className="text-xs text-gray-400">Активация при достижении целевого уровня цены</p>
                      </div>
                      
                      <div className="p-3 rounded-lg border border-[#1F2628]/50 bg-[#0F1216]/50">
                        <div className="flex items-center mb-2">
                          <div className="w-6 h-6 rounded-full bg-[#36DE9A]/10 flex items-center justify-center mr-2">
                            <Timer size={12} className="text-[#36DE9A]" />
                          </div>
                          <div className="text-sm font-medium">Ордер по времени</div>
                        </div>
                        <p className="text-xs text-gray-400">Исполнение в запланированное время</p>
                      </div>
                    </div>
                    

                  </div>
                </div>
              </div>

              
              <div className={`feature-card relative overflow-hidden rounded-xl ${mounted ? 'animate-fadeInUp delay-800' : 'opacity-0'}`}>
                <div className="absolute inset-0 bg-gradient-to-br from-[#121720] via-[#141C26] to-[#121720] -z-10"></div>
                <div className="absolute inset-0 card-noise opacity-30 mix-blend-soft-light"></div>
                <div className="absolute top-0 right-0 w-[250px] h-[250px] bg-[#FF5992] opacity-[0.03] blur-[60px] rounded-full -z-10 transform translate-x-1/3 -translate-y-1/3"></div>
                
                <div className="p-6 h-full flex flex-col">
                  <div className="w-12 h-12 rounded-2xl bg-[#FF5992]/10 backdrop-blur-md border border-[#FF5992]/20 flex items-center justify-center mb-5">
                    <Trophy className="h-6 w-6 text-[#FF5992]" />
                  </div>
                  
                  <div className="mb-4">
                    <div className="flex items-center">
                      <h3 className="text-2xl font-bold bg-gradient-to-r from-[#FF5992] to-[#836FFF] text-transparent bg-clip-text">Соревновательная торговля</h3>
                      <div className="h-[2px] w-20 bg-gradient-to-r from-[#FF5992] to-[#836FFF] rounded-full mt-1"></div>
                    </div>
                  </div>
                  
                  <p className="text-gray-300 mb-6">Участвуйте в турнирах с призовым фондом до $1,000. Соревнуйтесь с другими трейдерами, повышайте свой рейтинг и выигрывайте ценные призы каждую неделю.</p>
                  
                  <div className="mt-auto">
                    <div className="mb-4 grid grid-cols-2 gap-3">
                      <div className="p-3 rounded-lg border border-[#1F2628]/50 bg-[#0F1216]/50">
                        <div className="flex items-center mb-2">
                          <div className="w-6 h-6 rounded-full bg-[#FF5992]/10 flex items-center justify-center mr-2">
                            <Award size={12} className="text-[#FF5992]" />
                          </div>
                          <div className="text-sm font-medium">Еженедельные турниры</div>
                        </div>
                        <p className="text-xs text-gray-400">Регулярные соревнования с денежными призами</p>
                      </div>
                      
                      <div className="p-3 rounded-lg border border-[#1F2628]/50 bg-[#0F1216]/50">
                        <div className="flex items-center mb-2">
                          <div className="w-6 h-6 rounded-full bg-[#FF5992]/10 flex items-center justify-center mr-2">
                            <Users size={12} className="text-[#FF5992]" />
                          </div>
                          <div className="text-sm font-medium">Рейтинг трейдеров</div>
                        </div>
                        <p className="text-xs text-gray-400">Улучшайте свою позицию в общем зачете</p>
                      </div>
                    </div>
                    

                  </div>
                </div>
              </div>
              
              
              <div className={`feature-card relative overflow-hidden rounded-xl ${mounted ? 'animate-fadeInUp delay-900' : 'opacity-0'}`}>
                <div className="absolute inset-0 bg-gradient-to-br from-[#121720] via-[#141C26] to-[#121720] -z-10"></div>
                <div className="absolute inset-0 card-noise opacity-30 mix-blend-soft-light"></div>
                <div className="absolute top-0 right-0 w-[250px] h-[250px] bg-[#4A72FF] opacity-[0.03] blur-[60px] rounded-full -z-10 transform translate-x-1/3 -translate-y-1/3"></div>
                
                <div className="p-6 h-full flex flex-col">
                  <div className="w-12 h-12 rounded-2xl bg-[#4A72FF]/10 backdrop-blur-md border border-[#4A72FF]/20 flex items-center justify-center mb-5">
                    <Users className="h-6 w-6 text-[#4A72FF]" />
                  </div>
                  
                  <div className="mb-4">
                    <div className="flex items-center">
                      <h3 className="text-2xl font-bold bg-gradient-to-r from-[#4A72FF] to-[#00C2FF] text-transparent bg-clip-text">Социальная торговля</h3>
                      <div className="h-[2px] w-20 bg-gradient-to-r from-[#4A72FF] to-[#00C2FF] rounded-full mt-1 ml-4"></div>
                    </div>
                  </div>
                  
                  <p className="text-gray-300 mb-6">Копируйте сделки опытных трейдеров или станьте лидером сами. Подписывайтесь на успешных трейдеров и автоматически повторяйте их сделки в режиме реального времени.</p>
                  
                  <div className="mt-auto">
                    <div className="mb-4 grid grid-cols-2 gap-3">
                      <div className="p-3 rounded-lg border border-[#1F2628]/50 bg-[#0F1216]/50">
                        <div className="flex items-center mb-2">
                          <div className="w-6 h-6 rounded-full bg-[#4A72FF]/10 flex items-center justify-center mr-2">
                            <Zap size={12} className="text-[#4A72FF]" />
                          </div>
                          <div className="text-sm font-medium">Копирование сделок</div>
                        </div>
                        <p className="text-xs text-gray-400">Автоматическое повторение сделок лидеров</p>
                      </div>
                      
                      <div className="p-3 rounded-lg border border-[#1F2628]/50 bg-[#0F1216]/50">
                        <div className="flex items-center mb-2">
                          <div className="w-6 h-6 rounded-full bg-[#4A72FF]/10 flex items-center justify-center mr-2">
                            <Coins size={12} className="text-[#4A72FF]" />
                          </div>
                          <div className="text-sm font-medium">Заработок лидеров</div>
                        </div>
                        <p className="text-xs text-gray-400">Получайте бонусы за подписчиков</p>
                      </div>
                    </div>
                    

                  </div>
                </div>
              </div>
            </div>
          </div>

          
          <div className="mb-32 relative overflow-hidden">
            <div className="absolute -z-10 left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] opacity-10 bg-[radial-gradient(ellipse_at_center,#36DE9A30,transparent_70%)]"></div>
            
            <div className="flex justify-center">
              <div className="max-w-3xl">
                <div className={mounted ? 'animate-fadeInUp delay-700 text-center' : 'opacity-0 text-center'}>
                  <div className="px-4 py-1.5 bg-[#36DE9A]/10 border border-[#36DE9A]/20 rounded-full text-sm text-[#36DE9A] font-medium inline-block mb-4">
                    Скоро доступно
                  </div>
                  <h2 className="text-4xl sm:text-5xl font-bold mb-6">
                    Полноценная <span className="text-[#36DE9A]">мобильная платформа</span>
                  </h2>
                  <p className="text-gray-300 mb-8">
                    Мобильная версия платформы находится в активной разработке и скоро будет доступна. Следите за обновлениями, чтобы первыми оценить все преимущества торговли с мобильных устройств.
                  </p>
                  
                  <div className="grid sm:grid-cols-3 gap-6 mt-10">
                    <div className="flex flex-col items-center">
                      <div className="w-14 h-14 rounded-full bg-[#36DE9A]/10 flex items-center justify-center mb-4">
                        <Shield className="h-6 w-6 text-[#36DE9A]" />
                      </div>
                      <div className="text-center">
                        <h3 className="font-semibold mb-2">Безопасный доступ</h3>
                        <p className="text-gray-400 text-sm">Защищенное соединение и двухфакторная аутентификация для безопасного доступа с любого устройства.</p>
                      </div>
                    </div>
                    
                    <div className="flex flex-col items-center">
                      <div className="w-14 h-14 rounded-full bg-[#36DE9A]/10 flex items-center justify-center mb-4">
                        <Zap className="h-6 w-6 text-[#36DE9A]" />
                      </div>
                      <div className="text-center">
                        <h3 className="font-semibold mb-2">Мгновенные уведомления</h3>
                        <p className="text-gray-400 text-sm">Получайте уведомления о закрытии сделок, достижении ценовых уровней и важных рыночных событиях.</p>
                      </div>
                    </div>
                    
                    <div className="flex flex-col items-center">
                      <div className="w-14 h-14 rounded-full bg-[#36DE9A]/10 flex items-center justify-center mb-4">
                        <Settings className="h-6 w-6 text-[#36DE9A]" />
                      </div>
                      <div className="text-center">
                        <h3 className="font-semibold mb-2">Полная функциональность</h3>
                        <p className="text-gray-400 text-sm">Все функции настольной версии доступны на мобильных устройствах без ограничений.</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-10">
                    <a 
                      href="https://t.me/protradeoption_official"
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center bg-gradient-to-r from-[#0984e3] to-[#4cd964] hover:from-[#0876cb] hover:to-[#45c259] text-white px-8 py-4 rounded-xl font-medium shadow-lg hover:shadow-xl transition-all"
                    >
                      Узнать о запуске первым <ArrowRight className="ml-2 h-5 w-5" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          
          <div className="mb-24 relative">
            <div className="absolute -z-10 left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[800px] h-[300px] opacity-10 bg-[radial-gradient(ellipse_at_center,#4A72FF30,transparent_70%)]"></div>
            
            <div className="bg-gradient-to-r from-[rgba(15,18,20,0.5)] to-[rgba(20,25,35,0.5)] backdrop-blur-md rounded-2xl border border-[#1F2628]/50 overflow-hidden">
              <div className="px-6 sm:px-12 py-10 sm:py-16 text-center">
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6">
                  Готовы начать <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0984e3] to-[#4cd964]">профессиональную торговлю</span>?
                </h2>
                <p className="text-gray-300 md:text-lg mb-8 max-w-2xl mx-auto">
                  Регистрируйтесь сейчас и получите бонус 50% на первый депозит до $500 и доступ ко всем премиум-функциям платформы на 14 дней бесплатно!
                </p>
                <Button 
                  className="bg-gradient-to-r from-[#0984e3] to-[#4cd964] hover:from-[#0876cb] hover:to-[#45c259] text-white px-10 py-6 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all"
                  onClick={() => navigate(`/ru/register`)}
                >
                  Начать торговлю сейчас <ArrowRight className="ml-2 h-6 w-6" />
                </Button>
              </div>
            </div>
          </div>
        </main>
      </div>
      
      <div className="container mx-auto px-4 pb-8 relative z-10">
        <footer className="border-t border-[#1F2628] pt-10">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center mb-6 md:mb-0">
              <div className="w-10 h-10 rounded-lg overflow-hidden flex items-center justify-center shadow-lg mr-3">
                <img src={logoSvg} alt="Logo" className="w-full h-full object-cover" />
              </div>
              <p className="text-sm text-gray-400">© 2025 <span className="bg-gradient-to-r from-[#0984e3] to-[#4cd964] text-transparent bg-clip-text font-semibold">ProTradeOption</span>. Все права защищены.</p>
            </div>
            <div className="flex gap-6">
              <a href="/ru/terms" className="text-sm text-gray-400 hover:text-white transition-colors">Условия использования</a>
              <a href="/ru/privacy" className="text-sm text-gray-400 hover:text-white transition-colors">Политика конфиденциальности</a>
              <a href="#" className="text-sm text-gray-400 hover:text-white transition-colors">Поддержка</a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

function Bell(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  );
}

function User(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}