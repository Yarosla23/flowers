"use client";

import Link from "next/link";
import { useActionState } from "react";

import { forgotPasswordAction } from "@/actions/auth";
import { ActionMessage } from "@/components/forms/action-message";
import { SubmitButton } from "@/components/forms/submit-button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState = {};

export function ForgotPasswordForm() {
  const [state, formAction] = useActionState(forgotPasswordAction, initialState);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Восстановление пароля</CardTitle>
        <CardDescription>
          Введите email аккаунта, и мы отправим ссылку для установки нового пароля.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="grid gap-4">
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

          <ActionMessage state={state} />

          <SubmitButton className="w-full" pendingLabel="Отправка...">
            Отправить ссылку
          </SubmitButton>

          <p className="text-sm text-muted-foreground">
            Вспомнили пароль?{" "}
            <Link href="/login" className="text-primary underline-offset-4 hover:underline">
              Вернуться ко входу
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
