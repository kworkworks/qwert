import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/hooks/use-language';
import { useAuthStore } from '@/store/auth-store';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Mail, Lock } from 'lucide-react';
import logoSvg from '@/assets/images/pocket-option-logo.png';


const loginSchema = z.object({
  email: z.string().email('Введите корректный email-адрес'),
  password: z.string().min(5, 'Пароль должен содержать не менее 5 символов'),
});

const registerSchema = z.object({
  email: z.string().email('Введите корректный email-адрес'),
  password: z.string().min(5, 'Пароль должен содержать не менее 5 символов'),
  confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
  message: 'Пароли не совпадают',
  path: ['confirmPassword'],
});

type LoginFormData = z.infer<typeof loginSchema>;
type RegisterFormData = z.infer<typeof registerSchema>;

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function AuthModal({ isOpen, onClose, onSuccess }: AuthModalProps) {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { t } = useLanguage();
  const { login } = useAuthStore();

  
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
      // Используем API эндпоинт
      const response = await apiRequest('POST', '/api/v2/login', data);
      const userData = await response.json();
      
      // Сохраняем пользователя и обновляем состояние через store
      login(userData);
      
      // Инвалидируем кэш запросов
      queryClient.invalidateQueries({ queryKey: ['/api/v2/users'] });
      
      toast({
        title: t.auth.loginSuccess,
        description: `${t.auth.loginSuccess}, ${userData.username}!`,
      });
      
      if (onSuccess) onSuccess();
      onClose();
    } catch (error) {
      toast({
        title: 'Ошибка авторизации',
        description: 'Неверное имя пользователя или пароль',
        variant: 'destructive',
      });
    }
  };

  const onRegister = async (data: RegisterFormData) => {
    try {
      // Удаляем поле confirmPassword перед отправкой
      const { confirmPassword, ...userData } = data;
      
      // Логирование для отладки
      console.log('Отправка данных регистрации:', {
        ...userData,
        username: userData.email.split('@')[0]
      });
      
      // Используем новый API эндпоинт и передаем username из email
      // (в новой системе username создается на основе email)
      const response = await apiRequest('POST', '/api/v2/register', {
        ...userData,
        username: userData.email.split('@')[0] // Создаем имя пользователя из email
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Ошибка регистрации:', errorData);
        throw new Error(errorData.error || 'Ошибка регистрации');
      }
      
      const newUser = await response.json();
      
      // Сохраняем пользователя и обновляем состояние через store
      login(newUser);
      
      // Инвалидируем кэш запросов
      queryClient.invalidateQueries({ queryKey: ['/api/v2/users'] });
      
      toast({
        title: t.auth.registerSuccess,
        description: `${t.auth.registerSuccess} ${newUser.username}!`,
      });
      
      if (onSuccess) onSuccess();
      onClose();
    } catch (error) {
      toast({
        title: 'Ошибка регистрации',
        description: 'Не удалось создать аккаунт. Возможно, имя пользователя уже занято.',
        variant: 'destructive',
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[425px] bg-gradient-to-b from-[#0c1517] to-[#131a1c] border-[#1F2628]">
        <div className="flex flex-col items-center mb-4">
          <img src={logoSvg} alt="ProTradeOption" className="w-16 h-16 mb-2" />
          <DialogTitle className="text-xl font-bold bg-gradient-to-r from-[#0984e3] to-[#4cd964] text-transparent bg-clip-text">
            ProTradeOption
          </DialogTitle>
          <DialogDescription className="text-center text-[#728C94]">
            {activeTab === 'login' ? 
              "Войдите в аккаунт для доступа к платформе" : 
              "Создайте новый аккаунт для доступа к платформе"}
          </DialogDescription>
        </div>

        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'login' | 'register')}>
          <TabsList className="grid w-full grid-cols-2 bg-[#0E1214] border border-[#1F2628] p-1">
            <TabsTrigger value="login" className="data-[state=active]:bg-[#1F2628] data-[state=active]:text-white">
              {t.header.login}
            </TabsTrigger>
            <TabsTrigger value="register" className="data-[state=active]:bg-[#1F2628] data-[state=active]:text-white">
              {t.header.register}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="login">
            <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="username" className="text-[#A3B8BF] font-medium">{t.auth.username}</Label>
                <div className="relative">
                  <div className="absolute left-3 top-3 text-[#728C94]">
                    <Mail size={16} />
                  </div>
                  <Input
                    id="email"
                    placeholder={t.auth.username}
                    className="pl-10 bg-[#131719] border-[#1F2628] focus:border-[#36DE9A] focus:ring-[#36DE9A]/10"
                    {...loginForm.register('email')}
                  />
                </div>
                {loginForm.formState.errors.email && (
                  <p className="text-sm text-red-500">{t.auth.usernameRequired}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-[#A3B8BF] font-medium">{t.auth.password}</Label>
                <div className="relative">
                  <div className="absolute left-3 top-3 text-[#728C94]">
                    <Lock size={16} />
                  </div>
                  <Input
                    id="password"
                    type="password"
                    placeholder={t.auth.password}
                    className="pl-10 bg-[#131719] border-[#1F2628] focus:border-[#36DE9A] focus:ring-[#36DE9A]/10"
                    {...loginForm.register('password')}
                  />
                </div>
                {loginForm.formState.errors.password && (
                  <p className="text-sm text-red-500">{t.auth.passwordRequired}</p>
                )}
              </div>

              <Button 
                type="submit" 
                disabled={loginForm.formState.isSubmitting}
                className="w-full bg-gradient-to-r from-[#0BB767] to-[#223E77] hover:opacity-90 text-white py-2.5 rounded"
              >
                {loginForm.formState.isSubmitting ? `${t.auth.loginButton}...` : t.auth.loginButton}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="register">
            <form onSubmit={registerForm.handleSubmit(onRegister)} className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="reg-username" className="text-[#A3B8BF] font-medium">{t.auth.username}</Label>
                <div className="relative">
                  <div className="absolute left-3 top-3 text-[#728C94]">
                    <Mail size={16} />
                  </div>
                  <Input
                    id="reg-email"
                    placeholder={t.auth.username}
                    className="pl-10 bg-[#131719] border-[#1F2628] focus:border-[#36DE9A] focus:ring-[#36DE9A]/10"
                    {...registerForm.register('email')}
                  />
                </div>
                {registerForm.formState.errors.email && (
                  <p className="text-sm text-red-500">{t.auth.usernameRequired}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="reg-password" className="text-[#A3B8BF] font-medium">{t.auth.password}</Label>
                <div className="relative">
                  <div className="absolute left-3 top-3 text-[#728C94]">
                    <Lock size={16} />
                  </div>
                  <Input
                    id="reg-password"
                    type="password"
                    placeholder={t.auth.password}
                    className="pl-10 bg-[#131719] border-[#1F2628] focus:border-[#36DE9A] focus:ring-[#36DE9A]/10"
                    {...registerForm.register('password')}
                  />
                </div>
                {registerForm.formState.errors.password && (
                  <p className="text-sm text-red-500">{t.auth.passwordRequired}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirm-password" className="text-[#A3B8BF] font-medium">{t.auth.confirmPassword}</Label>
                <div className="relative">
                  <div className="absolute left-3 top-3 text-[#728C94]">
                    <Lock size={16} />
                  </div>
                  <Input
                    id="confirm-password"
                    type="password"
                    placeholder={t.auth.confirmPassword}
                    className="pl-10 bg-[#131719] border-[#1F2628] focus:border-[#36DE9A] focus:ring-[#36DE9A]/10"
                    {...registerForm.register('confirmPassword')}
                  />
                </div>
                {registerForm.formState.errors.confirmPassword && (
                  <p className="text-sm text-red-500">{t.auth.passwordMatch}</p>
                )}
              </div>

              <Button 
                type="submit" 
                disabled={registerForm.formState.isSubmitting}
                className="w-full bg-gradient-to-r from-[#0BB767] to-[#223E77] hover:opacity-90 text-white py-2.5 rounded"
              >
                {registerForm.formState.isSubmitting ? `${t.auth.registerButton}...` : t.auth.registerButton}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}