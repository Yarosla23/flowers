import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

import { ActionMessage } from "@/components/forms/action-message";
import { SubmitButton } from "@/components/forms/submit-button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLogin, useMagicLinkRequest } from "@/hooks/api/use-auth";
import { getErrorMessage } from "@/lib/errors";
import { loginSchema, magicLinkSchema } from "@/lib/validators/auth";

export function LoginForm() {
  const navigate = useNavigate();
  const loginMutation = useLogin();
  const magicLinkMutation = useMagicLinkRequest();
  const [loginError, setLoginError] = useState<string | null>(null);
  const [magicLinkError, setMagicLinkError] = useState<string | null>(null);
  const [magicLinkSuccess, setMagicLinkSuccess] = useState<string | null>(null);

  async function handleLoginSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoginError(null);

    const formData = new FormData(event.currentTarget);
    const parsed = loginSchema.safeParse({
      email: formData.get("email"),
      password: formData.get("password"),
    });

    if (!parsed.success) {
      setLoginError(parsed.error.issues[0]?.message ?? "Проверьте email и пароль.");
      return;
    }

    try {
      await loginMutation.mutateAsync(parsed.data);
      navigate("/dashboard");
    } catch (error) {
      setLoginError(getErrorMessage(error, "Не удалось войти. Попробуйте позже."));
    }
  }

  async function handleMagicLinkSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMagicLinkError(null);
    setMagicLinkSuccess(null);

    const formData = new FormData(event.currentTarget);
    const parsed = magicLinkSchema.safeParse({
      email: formData.get("email"),
    });

    if (!parsed.success) {
      setMagicLinkError(parsed.error.issues[0]?.message ?? "Введите корректный email.");
      return;
    }

    try {
      await magicLinkMutation.mutateAsync(parsed.data);
      setMagicLinkSuccess("Если этот email зарегистрирован, вы получите письмо для входа.");
    } catch (error) {
      setMagicLinkError(getErrorMessage(error, "Не удалось отправить письмо. Попробуйте позже."));
    }
  }

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Вход в систему</CardTitle>
          <CardDescription>
            Войдите в панель управления цветочным магазином, используя электронную почту и пароль.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLoginSubmit} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Электронная почта</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="owner@rosecity.com"
                required
              />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="password">Пароль</Label>
                <Link to="/forgot-password" className="text-xs text-primary underline-offset-4 hover:underline">
                  Забыли пароль?
                </Link>
              </div>
              <Input id="password" name="password" type="password" autoComplete="current-password" required />
            </div>
            <ActionMessage error={loginError} />
            <SubmitButton className="w-full" pending={loginMutation.isPending}>
              Войти
            </SubmitButton>
          </form>
        </CardContent>
      </Card>

      <Card className="border-dashed">
        <CardHeader>
          <CardTitle className="text-xl">Предпочитаете магическую ссылку?</CardTitle>
          <CardDescription>
            Отправьте ссылку для входа без пароля на свою электронную почту.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleMagicLinkSubmit} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="magic-email">Электронная почта</Label>
              <Input id="magic-email" name="email" type="email" autoComplete="email" required />
            </div>
            <ActionMessage error={magicLinkError} success={magicLinkSuccess} />
            <SubmitButton
              variant="outline"
              className="w-full"
              pendingLabel="Отправка..."
              pending={magicLinkMutation.isPending}
            >
              Отправить магическую ссылку
            </SubmitButton>
          </form>
          <p className="mt-4 text-sm text-muted-foreground">
            Впервые здесь? <Link to="/register" className="text-primary underline-offset-4 hover:underline">Создать аккаунт</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
