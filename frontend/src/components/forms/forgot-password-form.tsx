import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";

import { ActionMessage } from "@/components/forms/action-message";
import { SubmitButton } from "@/components/forms/submit-button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForgotPassword } from "@/hooks/api/use-auth";
import { getErrorMessage } from "@/lib/errors";
import { forgotPasswordSchema } from "@/lib/validators/auth";

export function ForgotPasswordForm() {
  const forgotPasswordMutation = useForgotPassword();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const formData = new FormData(event.currentTarget);
    const parsed = forgotPasswordSchema.safeParse({
      email: formData.get("email"),
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Введите корректный email.");
      return;
    }

    try {
      await forgotPasswordMutation.mutateAsync(parsed.data);
      setSuccess("Если этот email зарегистрирован, вы получите письмо для восстановления.");
    } catch (submitError) {
      setError(getErrorMessage(submitError, "Не удалось отправить письмо. Проверьте настройки SMTP."));
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Восстановление пароля</CardTitle>
        <CardDescription>
          Введите email аккаунта, и мы отправим ссылку для установки нового пароля.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid gap-4">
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

          <ActionMessage error={error} success={success} />

          <SubmitButton className="w-full" pendingLabel="Отправка..." pending={forgotPasswordMutation.isPending}>
            Отправить ссылку
          </SubmitButton>

          <p className="text-sm text-muted-foreground">
            Вспомнили пароль?{" "}
            <Link to="/login" className="text-primary underline-offset-4 hover:underline">
              Вернуться ко входу
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
