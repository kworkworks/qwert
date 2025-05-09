import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { CopyIcon, CheckIcon, RefreshCwIcon } from "lucide-react";
import { apiRequest } from '@/lib/queryClient';
import { ReferralCode } from '../../types/referral';
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from '@/hooks/use-toast';

interface ReferralCodeGeneratorProps {
  userId: number;
}

const ReferralCodeGenerator: React.FC<ReferralCodeGeneratorProps> = ({ userId }) => {
  const [customCode, setCustomCode] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const queryClient = useQueryClient();

  // Запрос существующих реферальных кодов пользователя
  const { data: codes, isLoading } = useQuery<ReferralCode[]>({
    queryKey: ['/api/referral/codes', userId],
    enabled: !!userId
  });

  // Мутация для создания нового реферального кода
  const createCodeMutation = useMutation({
    mutationFn: (codeData: { userId: number, code?: string }) => {
      return apiRequest('/api/referral/code', 'POST', codeData);
    },
    onSuccess: () => {
      toast({
        title: "Код создан",
        description: "Реферальный код успешно создан",
      });
      setCustomCode('');
      // Инвалидируем кэш, чтобы обновить список кодов
      queryClient.invalidateQueries({ queryKey: ['/api/referral/codes', userId] });
    },
    onError: () => {
      toast({
        title: "Ошибка",
        description: "Не удалось создать реферальный код",
        variant: "destructive"
      });
    }
  });

  // Создаем новый код
  const handleCreateCode = () => {
    createCodeMutation.mutate({
      userId,
      code: customCode || undefined // Если пусто, сервер сгенерирует случайный код
    });
  };

  // Копируем ссылку в буфер обмена
  const handleCopyLink = (code: string) => {
    const url = `${window.location.origin}/register?ref=${code}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    
    toast({
      title: "Скопировано!",
      description: "Реферальная ссылка скопирована в буфер обмена",
    });
  };

  // Формируем реферальную ссылку
  const getReferralLink = (code: string) => {
    return `${window.location.origin}/register?ref=${code}`;
  };

  if (isLoading) {
    return <ReferralCodesSkeleton />;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Создать реферальный код</CardTitle>
          <CardDescription>
            Создайте собственный реферальный код для приглашения пользователей
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              placeholder="Введите свой код или оставьте пустым для автоматической генерации"
              value={customCode}
              onChange={(e) => setCustomCode(e.target.value)}
              className="flex-1"
            />
            <Button 
              onClick={handleCreateCode}
              disabled={createCodeMutation.isPending}
            >
              {createCodeMutation.isPending ? (
                <RefreshCwIcon className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Создать
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Ваши реферальные коды</CardTitle>
          <CardDescription>
            Поделитесь этими ссылками, чтобы приглашать новых пользователей
          </CardDescription>
        </CardHeader>
        <CardContent>
          {codes && codes.length > 0 ? (
            <ul className="space-y-3">
              {codes.map((code) => (
                <li key={code.id} className="bg-gray-50 p-3 rounded-lg">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="font-medium">{code.code}</span>
                      <div className="text-xs text-gray-500 mt-1">
                        Создан: {new Date(code.createdAt).toLocaleDateString()}
                        {' | '}
                        Переходов: {code.clicks}
                      </div>
                    </div>
                    <div>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={() => handleCopyLink(code.code)}
                      >
                        {copied ? (
                          <CheckIcon className="h-4 w-4 mr-1" />
                        ) : (
                          <CopyIcon className="h-4 w-4 mr-1" />
                        )}
                        Копировать
                      </Button>
                    </div>
                  </div>
                  <div className="mt-2">
                    <Input 
                      value={getReferralLink(code.code)} 
                      readOnly 
                      className="text-xs bg-white"
                    />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <Alert className="bg-blue-50 border-blue-100">
              <AlertDescription>
                У вас пока нет реферальных кодов. Создайте первый код, чтобы начать приглашать друзей.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
        {codes && codes.length > 0 && (
          <CardFooter className="text-xs text-gray-500">
            За каждого приглашенного пользователя вы получаете вознаграждение.
          </CardFooter>
        )}
      </Card>
    </div>
  );
};

const ReferralCodesSkeleton: React.FC = () => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Создать реферальный код</CardTitle>
          <CardDescription>
            Создайте собственный реферальный код для приглашения пользователей
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Skeleton className="h-10 flex-1" />
            <Skeleton className="h-10 w-24" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Ваши реферальные коды</CardTitle>
          <CardDescription>
            Поделитесь этими ссылками, чтобы приглашать новых пользователей
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[...Array(2)].map((_, i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ReferralCodeGenerator;