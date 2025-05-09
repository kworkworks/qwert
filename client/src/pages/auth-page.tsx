import React, { useState, useEffect } from 'react';
import { useLocation, RouteComponentProps } from 'wouter';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { ChevronLeft, Info, ChevronDown, Mail, Lock, Eye, EyeOff, Check, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuthStore } from '@/store/auth-store';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import logoSvg from '../assets/images/pocket-option-logo.png';
import { motion, AnimatePresence } from 'framer-motion';


const loginSchema = z.object({
  email: z.string().email('Введите корректный адрес электронной почты'),
  password: z.string().min(5, 'Пароль должен содержать не менее 5 символов'),
});

const registerSchema = z.object({
  email: z.string().email('Введите корректный адрес электронной почты'),
  password: z.string().min(5, 'Пароль должен содержать не менее 5 символов'),
  confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
  message: 'Пароли не совпадают',
  path: ['confirmPassword'],
});

type LoginFormData = z.infer<typeof loginSchema>;
type RegisterFormData = z.infer<typeof registerSchema>;

type AuthPageProps = {
  initialTab?: 'login' | 'register';
};

// Адаптер для поддержки маршрутизации
const AuthPage = (props: RouteComponentProps | AuthPageProps) => {
  // Определяем, является ли initialTab свойством props
  const initialTab = 'initialTab' in props ? props.initialTab as 'login' | 'register' : 'login';
  const [mode, setMode] = useState<'login' | 'register'>(initialTab);
  const [, navigate] = useLocation();
  const location = useLocation()[0];
  const { toast } = useToast();
  const { isAuthenticated, login } = useAuthStore();

  
  useEffect(() => {
    if (location.includes('/register') || location.includes('/reg')) {
      setMode('register');
    } else if (location.includes('/login')) {
      setMode('login');
    }
  }, [location]);

  
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/ru/trade');
    }
  }, [isAuthenticated, navigate]);

  
  const loginForm = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  
  const registerForm = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onLogin = async (data: LoginFormData) => {
    try {
      const response = await apiRequest('POST', '/api/login', data);
      const userData = await response.json();
      
      login(userData);
      toast({
        title: 'Успешный вход',
        description: `Добро пожаловать, ${userData.username}!`,
      });
      
      navigate('/ru/trade');
    } catch (error) {
      toast({
        title: 'Ошибка авторизации',
        description: 'Неверный email или пароль',
        variant: 'destructive',
      });
    }
  };

  const onRegister = async (data: RegisterFormData) => {
    try {
      
      const { confirmPassword, ...userData } = data;
      
      const response = await apiRequest('POST', '/api/register', userData);
      const newUser = await response.json();
      
      login(newUser);
      toast({
        title: 'Регистрация успешна',
        description: `Аккаунт успешно создан. Добро пожаловать!`,
      });
      
      navigate('/ru/trade');
    } catch (error) {
      toast({
        title: 'Ошибка регистрации',
        description: 'Не удалось создать аккаунт. Возможно, этот email уже используется.',
        variant: 'destructive',
      });
    }
  };

  // Анимации для страницы и элементов форм
  const pageVariants = {
    initial: { opacity: 0 },
    enter: { opacity: 1, transition: { duration: 0.5 } },
    exit: { opacity: 0, transition: { duration: 0.3 } }
  };

  const formVariants = {
    initial: { opacity: 0, y: 20 },
    enter: { opacity: 1, y: 0, transition: { duration: 0.4, delay: 0.2 } },
    exit: { opacity: 0, y: -20, transition: { duration: 0.3 } }
  };

  const logoVariants = {
    initial: { scale: 0.8, opacity: 0 },
    enter: { scale: 1, opacity: 1, transition: { duration: 0.5, type: "spring", stiffness: 200 } },
  };

  const itemVariants = {
    initial: { opacity: 0, x: -10 },
    enter: (i: number) => ({ opacity: 1, x: 0, transition: { duration: 0.3, delay: 0.1 * i } }),
  };

  const buttonVariants = {
    initial: { opacity: 0, scale: 0.95 },
    enter: { opacity: 1, scale: 1, transition: { duration: 0.4, delay: 0.5 } },
    hover: { scale: 1.03, transition: { duration: 0.2 } },
    tap: { scale: 0.98, transition: { duration: 0.1 } }
  };

  // Хуки для анимированных полей ввода с глазком для пароля
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  return (
    <motion.div 
      className="w-full min-h-screen bg-gradient-to-b from-[#080A0B] to-[#0C1314] flex items-center justify-center overflow-y-auto p-4"
      initial="initial"
      animate="enter"
      exit="exit"
      variants={pageVariants}
    >
      <div className="relative w-full max-w-6xl mx-auto min-h-[600px] md:h-[80vh] bg-[#0C0F10] rounded-2xl overflow-hidden flex flex-col lg:flex-row shadow-2xl">
        {/* Левая часть с градиентным фоном и информацией - видна только на экранах lg и больше */}
        <motion.div 
          className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#0F1718] to-[#1B3244] flex-col items-center justify-center px-10 relative overflow-hidden"
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
        >
          {/* Анимированный фоновый градиент */}
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-[20%] left-[10%] w-[40%] h-[40%] rounded-full bg-[#0BB767] blur-[120px] animate-pulse"></div>
            <div className="absolute bottom-[30%] right-[20%] w-[35%] h-[35%] rounded-full bg-[#223E77] blur-[100px] animate-pulse" style={{ animationDelay: '2s' }}></div>
          </div>
          
          {/* Контент левой части */}
          <motion.div 
            className="relative z-10 max-w-md flex flex-col items-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
          >
            <motion.img 
              src={logoSvg} 
              alt="ProTradeOption Logo" 
              className="w-24 h-24 mb-8" 
              variants={logoVariants}
            />
            <motion.h2 
              className="text-3xl font-bold text-white mb-6 text-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.5 }}
            >
              Инновационная <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0BB767] to-[#4CD964]">торговая платформа</span>
            </motion.h2>
            <motion.p 
              className="text-[#A3B8BF] text-lg text-center mb-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.5 }}
            >
              Начните торговать на финансовых рынках с современной и интуитивно понятной платформой.
            </motion.p>
            
            {/* Преимущества платформы */}
            <div className="space-y-4 w-full max-w-sm">
              {[
                { icon: <Check size={18} />, text: "Мгновенное исполнение ордеров" },
                { icon: <Check size={18} />, text: "Доступ к популярным активам" },
                { icon: <Check size={18} />, text: "Профессиональные торговые инструменты" },
                { icon: <Check size={18} />, text: "Безопасность и защита ваших данных" }
              ].map((item, i) => (
                <motion.div 
                  key={i}
                  className="flex items-center space-x-3"
                  custom={i}
                  variants={itemVariants}
                >
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-gradient-to-r from-[#0BB767] to-[#223E77] flex items-center justify-center text-white">
                    {item.icon}
                  </div>
                  <span className="text-[#CCD7DD]">{item.text}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </motion.div>
        
        {/* Правая часть с формой */}
        <div className="flex-1 flex flex-col items-center justify-center px-6 py-10 relative">
          {/* Навигация */}
          <div className="fixed top-6 left-6 z-50">
            <motion.button 
              className="flex items-center text-white text-sm bg-[#172024] hover:bg-[#223038] transition-colors px-3 py-1.5 rounded-lg shadow-md"
              onClick={() => navigate('/ru')}
              whileHover={{ x: -3 }}
              whileTap={{ scale: 0.97 }}
            >
              <ChevronLeft size={16} className="mr-2" />
              На главную
            </motion.button>
          </div>
          
          <div className="fixed top-6 right-6 z-50">
            <div className="h-[34px] px-3 py-2 flex items-center text-sm rounded-lg cursor-pointer hover:bg-[#171D1F] bg-[#172024] shadow-md">
              <div className="w-4 h-4 mr-2 relative overflow-hidden rounded-full border border-[#79969D]">
                <div className="w-full h-1/3 bg-white absolute top-0"></div>
                <div className="w-full h-1/3 bg-[#0039A6] absolute top-1/3"></div>
                <div className="w-full h-1/3 bg-[#D52B1E] absolute top-2/3"></div>
              </div>
              <span className="text-white">Русский</span>
              <ChevronDown size={16} className="ml-2 text-[#4C5E63]" />
            </div>
          </div>
          
          {/* Форма входа/регистрации */}
          <AnimatePresence mode="wait">
            <motion.div 
              key={mode}
              className="w-full max-w-md mt-24 bg-[#171D1F]/70 backdrop-blur-sm shadow-xl rounded-[24px] border border-[#1B2123]/70 flex flex-col items-center p-8"
              variants={formVariants}
              initial="initial"
              animate="enter"
              exit="exit"
            >
              <motion.div className="w-16 h-16 mb-6 flex items-center justify-center" variants={logoVariants}>
                <img src={logoSvg} alt="ProTradeOption Logo" className="w-14 h-14 object-contain" />
              </motion.div>
              
              <motion.h1 
                className="text-2xl font-bold text-white mb-2 bg-gradient-to-r from-white via-white to-[#A3B8BF] bg-clip-text text-transparent"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                {mode === 'login' ? 'Вход в аккаунт' : 'Регистрация аккаунта'}
              </motion.h1>
              
              <motion.p 
                className="text-[#728C94] text-sm text-center mb-8"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                {mode === 'login' 
                  ? 'Введите данные для входа в систему' 
                  : 'Создайте новый аккаунт для доступа к системе'}
              </motion.p>
              
              {/* Форма входа */}
              {mode === 'login' && (
                <motion.div 
                  className="w-full"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-5">
                    <motion.div 
                      className="space-y-2"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                    >
                      <label className="block text-[#728C94] text-sm font-medium">
                        Электронная почта
                      </label>
                      <div className={`bg-[#131719]/80 border ${loginForm.formState.errors.email ? 'border-red-500' : 'border-[#1F2628]'} rounded-lg relative group transition-all duration-300 hover:border-[#324047] focus-within:border-[#0BB767]/70 focus-within:shadow-[0_0_0_1px_rgba(11,183,103,0.3)]`}>
                        <div className="flex items-center">
                          <div className="pl-3 text-[#728C94]">
                            <Mail size={18} />
                          </div>
                          <Input 
                            className="border-none bg-transparent text-white pl-3 focus-visible:ring-0 focus-visible:ring-offset-0" 
                            type="email"
                            placeholder="Введите ваш email"
                            {...loginForm.register('email')}
                          />
                        </div>
                      </div>
                      {loginForm.formState.errors.email && (
                        <motion.p 
                          className="text-red-500 text-xs mt-1 flex items-center"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                        >
                          <AlertCircle size={12} className="mr-1" />
                          {loginForm.formState.errors.email.message}
                        </motion.p>
                      )}
                    </motion.div>
                    
                    <motion.div 
                      className="space-y-2"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                    >
                      <label className="block text-[#728C94] text-sm font-medium">
                        Пароль
                      </label>
                      <div className={`bg-[#131719]/80 border ${loginForm.formState.errors.password ? 'border-red-500' : 'border-[#1F2628]'} rounded-lg relative group transition-all duration-300 hover:border-[#324047] focus-within:border-[#0BB767]/70 focus-within:shadow-[0_0_0_1px_rgba(11,183,103,0.3)]`}>
                        <div className="flex items-center">
                          <div className="pl-3 text-[#728C94]">
                            <Lock size={18} />
                          </div>
                          <Input 
                            className="border-none bg-transparent text-white pl-3 focus-visible:ring-0 focus-visible:ring-offset-0" 
                            type={showLoginPassword ? "text" : "password"}
                            placeholder="Введите пароль"
                            {...loginForm.register('password')}
                          />
                          <div 
                            className="pr-3 text-[#728C94] cursor-pointer hover:text-white"
                            onClick={() => setShowLoginPassword(!showLoginPassword)}
                          >
                            {showLoginPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                          </div>
                        </div>
                      </div>
                      {loginForm.formState.errors.password && (
                        <motion.p 
                          className="text-red-500 text-xs mt-1 flex items-center"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                        >
                          <AlertCircle size={12} className="mr-1" />
                          {loginForm.formState.errors.password.message}
                        </motion.p>
                      )}
                    </motion.div>
                    
                    <motion.div 
                      className="pt-3"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 }}
                    >
                      <motion.button 
                        type="submit"
                        className="w-full h-12 bg-gradient-to-r from-[#0BB767] to-[#223E77] hover:opacity-90 text-white py-2.5 rounded-xl flex items-center justify-center font-medium"
                        disabled={loginForm.formState.isSubmitting}
                        variants={buttonVariants}
                        whileHover="hover"
                        whileTap="tap"
                      >
                        {loginForm.formState.isSubmitting ? (
                          <>
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Выполняется вход...
                          </>
                        ) : "Войти"}
                      </motion.button>
                    </motion.div>
                    
                    <motion.div 
                      className="text-center text-sm mt-6"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.6 }}
                    >
                      <span className="text-[#728C94]">Еще нет аккаунта? </span>
                      <motion.button
                        type="button"
                        className="text-[#0BB767] hover:underline font-medium"
                        onClick={() => navigate('/ru/register')}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        Зарегистрироваться
                      </motion.button>
                    </motion.div>
                  </form>
                </motion.div>
              )}
              
              {/* Форма регистрации */}
              {mode === 'register' && (
                <motion.div 
                  className="w-full"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  <form onSubmit={registerForm.handleSubmit(onRegister)} className="space-y-5">
                    <motion.div 
                      className="space-y-2"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                    >
                      <label className="block text-[#728C94] text-sm font-medium">
                        Электронная почта
                      </label>
                      <div className={`bg-[#131719]/80 border ${registerForm.formState.errors.email ? 'border-red-500' : 'border-[#1F2628]'} rounded-lg relative group transition-all duration-300 hover:border-[#324047] focus-within:border-[#0BB767]/70 focus-within:shadow-[0_0_0_1px_rgba(11,183,103,0.3)]`}>
                        <div className="flex items-center">
                          <div className="pl-3 text-[#728C94]">
                            <Mail size={18} />
                          </div>
                          <Input 
                            className="border-none bg-transparent text-white pl-3 focus-visible:ring-0 focus-visible:ring-offset-0" 
                            type="email"
                            placeholder="Введите ваш email"
                            {...registerForm.register('email')}
                          />
                        </div>
                      </div>
                      {registerForm.formState.errors.email && (
                        <motion.p 
                          className="text-red-500 text-xs mt-1 flex items-center"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                        >
                          <AlertCircle size={12} className="mr-1" />
                          {registerForm.formState.errors.email.message}
                        </motion.p>
                      )}
                    </motion.div>
                    
                    <motion.div 
                      className="space-y-2"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                    >
                      <label className="block text-[#728C94] text-sm font-medium">
                        Пароль
                      </label>
                      <div className={`bg-[#131719]/80 border ${registerForm.formState.errors.password ? 'border-red-500' : 'border-[#1F2628]'} rounded-lg relative group transition-all duration-300 hover:border-[#324047] focus-within:border-[#0BB767]/70 focus-within:shadow-[0_0_0_1px_rgba(11,183,103,0.3)]`}>
                        <div className="flex items-center">
                          <div className="pl-3 text-[#728C94]">
                            <Lock size={18} />
                          </div>
                          <Input 
                            className="border-none bg-transparent text-white pl-3 focus-visible:ring-0 focus-visible:ring-offset-0" 
                            type={showRegisterPassword ? "text" : "password"}
                            placeholder="Придумайте пароль"
                            {...registerForm.register('password')}
                          />
                          <div 
                            className="pr-3 text-[#728C94] cursor-pointer hover:text-white"
                            onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                          >
                            {showRegisterPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                          </div>
                        </div>
                      </div>
                      {registerForm.formState.errors.password && (
                        <motion.p 
                          className="text-red-500 text-xs mt-1 flex items-center"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                        >
                          <AlertCircle size={12} className="mr-1" />
                          {registerForm.formState.errors.password.message}
                        </motion.p>
                      )}
                    </motion.div>
                    
                    <motion.div 
                      className="space-y-2"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 }}
                    >
                      <label className="block text-[#728C94] text-sm font-medium">
                        Подтверждение пароля
                      </label>
                      <div className={`bg-[#131719]/80 border ${registerForm.formState.errors.confirmPassword ? 'border-red-500' : 'border-[#1F2628]'} rounded-lg relative group transition-all duration-300 hover:border-[#324047] focus-within:border-[#0BB767]/70 focus-within:shadow-[0_0_0_1px_rgba(11,183,103,0.3)]`}>
                        <div className="flex items-center">
                          <div className="pl-3 text-[#728C94]">
                            <Lock size={18} />
                          </div>
                          <Input 
                            className="border-none bg-transparent text-white pl-3 focus-visible:ring-0 focus-visible:ring-offset-0" 
                            type={showConfirmPassword ? "text" : "password"}
                            placeholder="Повторите пароль"
                            {...registerForm.register('confirmPassword')}
                          />
                          <div 
                            className="pr-3 text-[#728C94] cursor-pointer hover:text-white"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          >
                            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                          </div>
                        </div>
                      </div>
                      {registerForm.formState.errors.confirmPassword && (
                        <motion.p 
                          className="text-red-500 text-xs mt-1 flex items-center"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                        >
                          <AlertCircle size={12} className="mr-1" />
                          {registerForm.formState.errors.confirmPassword.message}
                        </motion.p>
                      )}
                    </motion.div>
                    
                    <motion.div 
                      className="bg-[#131719]/80 border border-[#1F2628] rounded-lg p-3 flex items-start mt-2"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.6 }}
                    >
                      <Info size={16} className="text-[#0BB767] mr-2 mt-0.5" />
                      <p className="text-[#728C94] text-xs">
                        Регистрируясь, вы принимаете <a href="/ru/terms" className="text-[#0BB767] hover:underline" target="_blank">условия пользовательского соглашения</a> и <a href="/ru/privacy" className="text-[#0BB767] hover:underline" target="_blank">политики конфиденциальности</a>.
                      </p>
                    </motion.div>
                    
                    <motion.div 
                      className="pt-3"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.7 }}
                    >
                      <motion.button 
                        type="submit"
                        className="w-full h-12 bg-gradient-to-r from-[#0BB767] to-[#223E77] hover:opacity-90 text-white py-2.5 rounded-xl flex items-center justify-center font-medium"
                        disabled={registerForm.formState.isSubmitting}
                        variants={buttonVariants}
                        whileHover="hover"
                        whileTap="tap"
                      >
                        {registerForm.formState.isSubmitting ? (
                          <>
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Выполняется регистрация...
                          </>
                        ) : "Зарегистрироваться"}
                      </motion.button>
                    </motion.div>
                    
                    <motion.div 
                      className="text-center text-sm mt-6"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.8 }}
                    >
                      <span className="text-[#728C94]">Уже есть аккаунт? </span>
                      <motion.button
                        type="button"
                        className="text-[#0BB767] hover:underline font-medium"
                        onClick={() => navigate('/ru/login')}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        Войти
                      </motion.button>
                    </motion.div>
                  </form>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
          
          {/* Футер */}
          <motion.div 
            className="mt-auto pt-6 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            <p className="text-[#4C5E63] text-xs">
              © 2025 ProTradeOption. Все права защищены.
            </p>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default AuthPage;