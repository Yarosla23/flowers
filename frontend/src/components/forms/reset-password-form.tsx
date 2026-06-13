import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import { ActionMessage } from "@/components/forms/action-message";
import { SubmitButton } from "@/components/forms/submit-button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useResetPassword } from "@/hooks/api/use-auth";
import { getErrorMessage } from "@/lib/errors";
import { resetPasswordSchema } from "@/lib/validators/auth";

export function ResetPasswordForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const resetPasswordMutation = useResetPassword();
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const formData = new FormData(event.currentTarget);
    const parsed = resetPasswordSchema.safeParse({
      password: formData.get("password"),
      confirmPassword: formData.get("confirmPassword"),
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Проверьте введённый пароль.");
      return;
    }

    if (!token) {
      setError("Недействительная ссылка для сброса пароля.");
      return;
    }

    try {
      await resetPasswordMutation.mutateAsync({
        token,
        password: parsed.data.password,
        confirm_password: parsed.data.confirmPassword,
      });
      navigate("/login");
    } catch (submitError) {
      setError(getErrorMessage(submitError, "Ссылка для сброса пароля устарела или недействительна."));
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Новый пароль</CardTitle>
        <CardDescription>
          Укажите новый пароль для аккаунта. После сохранения вы попадете в кабинет.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-2 md:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="password">Новый пароль</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
              />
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

          <SubmitButton className="w-full" pending={resetPasswordMutation.isPending}>
            Сохранить новый пароль
          </SubmitButton>

          <p className="text-sm text-muted-foreground">
            Если ссылка просрочена,{" "}
            <Link to="/forgot-password" className="text-primary underline-offset-4 hover:underline">
              запросите новую
            </Link>
            .
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
