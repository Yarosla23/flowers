"use client";

import Link from "next/link";
import { useActionState } from "react";

import { resetPasswordAction } from "@/actions/auth";
import { ActionMessage } from "@/components/forms/action-message";
import { SubmitButton } from "@/components/forms/submit-button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState = {};

export function ResetPasswordForm() {
  const [state, formAction] = useActionState(resetPasswordAction, initialState);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Новый пароль</CardTitle>
        <CardDescription>
          Укажите новый пароль для аккаунта. После сохранения вы попадете в кабинет.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="grid gap-4">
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

          <ActionMessage state={state} />

          <SubmitButton className="w-full">Сохранить новый пароль</SubmitButton>

          <p className="text-sm text-muted-foreground">
            Если ссылка просрочена,{" "}
            <Link href="/forgot-password" className="text-primary underline-offset-4 hover:underline">
              запросите новую
            </Link>
            .
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
