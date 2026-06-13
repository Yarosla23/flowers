import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

import { ActionMessage } from "@/components/forms/action-message";
import { SubmitButton } from "@/components/forms/submit-button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRegister } from "@/hooks/api/use-auth";
import { getErrorMessage } from "@/lib/errors";
import { registerSchema } from "@/lib/validators/auth";

export function RegisterForm() {
  const navigate = useNavigate();
  const registerMutation = useRegister();
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const formData = new FormData(event.currentTarget);
    const parsed = registerSchema.safeParse({
      fullName: formData.get("fullName"),
      email: formData.get("email"),
      password: formData.get("password"),
      confirmPassword: formData.get("confirmPassword"),
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Проверьте данные регистрации.");
      return;
    }

    try {
      await registerMutation.mutateAsync({
        full_name: parsed.data.fullName,
        email: parsed.data.email,
        password: parsed.data.password,
      });
      navigate("/dashboard/onboarding");
    } catch (submitError) {
      setError(getErrorMessage(submitError, "Не удалось создать аккаунт. Попробуйте позже."));
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Создайте ваш аккаунт</CardTitle>
        <CardDescription>
          Начните бесплатный пробный период и запустите вашу цветочную витрину в Telegram.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="fullName">Полное имя</Label>
            <Input id="fullName" name="fullName" autoComplete="name" placeholder="Анна Морозова" required />
          </div>
          <div className="grid gap-2">
              <Label htmlFor="email">Электронная почта</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="owner@bloom.house"
              required
            />
          </div>
          <div className="grid gap-2 md:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="password">Пароль</Label>
              <Input id="password" name="password" type="password" autoComplete="new-password" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="confirmPassword">Подтвердите пароль</Label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
              />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Используйте минимум 8 символов: буквы и цифры.
          </p>
          <ActionMessage error={error} />
          <SubmitButton className="w-full" pending={registerMutation.isPending}>
            Создать аккаунт
          </SubmitButton>
          <p className="text-sm text-muted-foreground">
            Уже есть аккаунт?{" "}
            <Link to="/login" className="text-primary underline-offset-4 hover:underline">
              Войти
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
