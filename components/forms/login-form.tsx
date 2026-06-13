"use client";

import Link from "next/link";
import { useActionState } from "react";

import { loginAction, sendMagicLinkAction } from "@/actions/auth";
import { ActionMessage } from "@/components/forms/action-message";
import { SubmitButton } from "@/components/forms/submit-button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState = {};

export function LoginForm() {
  const [loginState, loginFormAction] = useActionState(loginAction, initialState);
  const [magicLinkState, magicLinkFormAction] = useActionState(
    sendMagicLinkAction,
    initialState,
  );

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
          <form action={loginFormAction} className="grid gap-4">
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
                <Link href="/forgot-password" className="text-xs text-primary underline-offset-4 hover:underline">
                  Забыли пароль?
                </Link>
              </div>
              <Input id="password" name="password" type="password" autoComplete="current-password" required />
            </div>
            <ActionMessage state={loginState} />
            <SubmitButton className="w-full">Войти</SubmitButton>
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
          <form action={magicLinkFormAction} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="magic-email">Электронная почта</Label>
              <Input id="magic-email" name="email" type="email" autoComplete="email" required />
            </div>
            <ActionMessage state={magicLinkState} />
            <SubmitButton variant="outline" className="w-full" pendingLabel="Отправка...">
              Отправить магическую ссылку
            </SubmitButton>
          </form>
          <p className="mt-4 text-sm text-muted-foreground">
            Впервые здесь? <Link href="/register" className="text-primary underline-offset-4 hover:underline">Создать аккаунт</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
