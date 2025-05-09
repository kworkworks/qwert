import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#080A0B]">
      <Card className="w-full max-w-md mx-4 bg-[#172124] border-[#252F33]">
        <CardContent className="pt-6">
          <div className="flex mb-4 gap-2">
            <AlertCircle className="h-8 w-8 text-[#FF5C5C]" />
            <h1 className="text-2xl font-bold text-white">404 Страница не найдена</h1>
          </div>

          <p className="mt-4 text-sm text-[#4D5559] mb-6">
            Запрашиваемая страница не существует или была перемещена.
          </p>
          
          <Link href="/">
            <Button className="bg-[#36DE9A] hover:bg-[#36DE9A]/80 text-white">
              Вернуться на главную
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
