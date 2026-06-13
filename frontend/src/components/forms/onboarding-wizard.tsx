import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Plus, Trash2 } from "lucide-react";
import type { ZodIssue } from "zod";

import { ActionMessage } from "@/components/forms/action-message";
import { SubmitButton } from "@/components/forms/submit-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCreateShop } from "@/hooks/api/use-shop";
import { getErrorMessage } from "@/lib/errors";
import { freeAccessPlan, subscriptionPlans } from "@/lib/constants";
import { formatMoney, slugify } from "@/lib/utils";
import { onboardingSchema } from "@/lib/validators/shops";

type DeliveryZone = {
  label: string;
  fee: string;
  etaMinutes: string;
};

const baseZone: DeliveryZone = {
  label: "",
  fee: "0",
  etaMinutes: "90",
};

const onboardingDraftStorageKey = "flowersaas.onboarding-draft.v1";

const stepSchemas = [
  onboardingSchema.pick({ name: true }),
  onboardingSchema.pick({ slug: true }),
  onboardingSchema.pick({ logoUrl: true }),
  onboardingSchema.pick({ city: true }),
  onboardingSchema.pick({ phone: true }),
  onboardingSchema.pick({ deliveryZones: true }),
  onboardingSchema.pick({ subscriptionPlan: true }),
] as const;

const stepErrorPrefixes = [
  ["name"],
  ["slug"],
  ["logoUrl"],
  ["city"],
  ["phone"],
  ["deliveryZones"],
  ["subscriptionPlan"],
] as const;

type OnboardingDraft = {
  step: number;
  zones: DeliveryZone[];
  shopName: string;
  shopSlug: string;
  logoUrl: string;
  city: string;
  phone: string;
  subscriptionPlan: "free" | "starter" | "pro" | "business";
};

function getFallbackDraft(canUseFreePlan: boolean): OnboardingDraft {
  return {
    step: 0,
    zones: [],
    shopName: "",
    shopSlug: "",
    logoUrl: "",
    city: "",
    phone: "",
    subscriptionPlan: canUseFreePlan ? "free" : "starter",
  };
}

function readOnboardingDraft(canUseFreePlan: boolean): OnboardingDraft {
  const fallback = getFallbackDraft(canUseFreePlan);
  if (typeof window === "undefined") {
    return fallback;
  }

  try {
    const rawDraft = window.localStorage.getItem(onboardingDraftStorageKey);
    if (!rawDraft) {
      return fallback;
    }

    const draft = JSON.parse(rawDraft) as Partial<OnboardingDraft>;
    const subscriptionPlan =
      draft.subscriptionPlan === "starter" ||
      draft.subscriptionPlan === "pro" ||
      draft.subscriptionPlan === "business" ||
      (canUseFreePlan && draft.subscriptionPlan === "free")
        ? draft.subscriptionPlan
        : fallback.subscriptionPlan;

    return {
      step:
        typeof draft.step === "number"
          ? Math.max(0, Math.min(draft.step, stepSchemas.length - 1))
          : fallback.step,
      zones: Array.isArray(draft.zones)
        ? draft.zones.map((zone) => ({
            label: typeof zone.label === "string" ? zone.label : "",
            fee: typeof zone.fee === "string" ? zone.fee : "0",
            etaMinutes: typeof zone.etaMinutes === "string" ? zone.etaMinutes : "90",
          }))
        : fallback.zones,
      shopName: typeof draft.shopName === "string" ? draft.shopName : fallback.shopName,
      shopSlug: typeof draft.shopSlug === "string" ? draft.shopSlug : fallback.shopSlug,
      logoUrl: typeof draft.logoUrl === "string" ? draft.logoUrl : fallback.logoUrl,
      city: typeof draft.city === "string" ? draft.city : fallback.city,
      phone: typeof draft.phone === "string" ? draft.phone : fallback.phone,
      subscriptionPlan,
    };
  } catch {
    window.localStorage.removeItem(onboardingDraftStorageKey);
    return fallback;
  }
}

function getIssueKey(issue: ZodIssue) {
  if (!issue.path.length) {
    return "form";
  }

  return issue.path.join(".");
}

export function OnboardingWizard({ canUseFreePlan = false }: { canUseFreePlan?: boolean }) {
  const navigate = useNavigate();
  const createShopMutation = useCreateShop();
  const initialDraft = useMemo(() => readOnboardingDraft(canUseFreePlan), [canUseFreePlan]);
  const [step, setStep] = useState(initialDraft.step);
  const [zones, setZones] = useState<DeliveryZone[]>(initialDraft.zones);
  const [shopName, setShopName] = useState(initialDraft.shopName);
  const [shopSlug, setShopSlug] = useState(initialDraft.shopSlug);
  const [logoUrl, setLogoUrl] = useState(initialDraft.logoUrl);
  const [city, setCity] = useState(initialDraft.city);
  const [phone, setPhone] = useState(initialDraft.phone);
  const [subscriptionPlan, setSubscriptionPlan] = useState<"free" | "starter" | "pro" | "business">(initialDraft.subscriptionPlan);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const steps = useMemo(
    () => [
      "Название",
      "Адрес",
      "Брендинг",
      "Город",
      "Телефон",
      "Доставка",
      "Тариф",
    ],
    [],
  );

  const deliveryZones = useMemo(
    () =>
      zones.map((zone) => ({
        label: zone.label,
        fee: Number(zone.fee || 0),
        etaMinutes: Number(zone.etaMinutes || 0),
      })),
    [zones],
  );

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const draft = {
      step,
      zones,
      shopName,
      shopSlug,
      logoUrl,
      city,
      phone,
      subscriptionPlan,
    };

    window.localStorage.setItem(onboardingDraftStorageKey, JSON.stringify(draft));
  }, [city, logoUrl, phone, shopName, shopSlug, step, subscriptionPlan, zones]);

  function clearError(key: string) {
    setFieldErrors((current) => {
      if (!current[key]) {
        return current;
      }

      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function clearStepErrors(stepIndex: number) {
    const prefixes = stepErrorPrefixes[stepIndex];

    setFieldErrors((current) => {
      const next = { ...current };

      for (const key of Object.keys(next)) {
        if (
          prefixes.some((prefix) => key === prefix || key.startsWith(`${prefix}.`))
        ) {
          delete next[key];
        }
      }

      return next;
    });
  }

  function applyStepErrors(stepIndex: number, issues: ZodIssue[]) {
    const prefixes = stepErrorPrefixes[stepIndex];

    setFieldErrors((current) => {
      const next = { ...current };

      for (const key of Object.keys(next)) {
        if (
          prefixes.some((prefix) => key === prefix || key.startsWith(`${prefix}.`))
        ) {
          delete next[key];
        }
      }

      for (const issue of issues) {
        const key = getIssueKey(issue);
        if (!next[key]) {
          next[key] = issue.message;
        }
      }

      return next;
    });
  }

  function validateStep(stepIndex: number) {
    const payloads = [
      { name: shopName },
      { slug: shopSlug },
      { logoUrl },
      { city },
      { phone },
      { deliveryZones },
      { subscriptionPlan },
    ] as const;

    const result = stepSchemas[stepIndex].safeParse(payloads[stepIndex]);

    if (result.success) {
      clearStepErrors(stepIndex);
      return true;
    }

    applyStepErrors(stepIndex, result.error.issues);
    return false;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const result = onboardingSchema.safeParse({
      name: shopName,
      slug: shopSlug,
      logoUrl,
      city,
      phone,
      deliveryZones,
      subscriptionPlan,
    });

    if (!result.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const key = getIssueKey(issue);
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});

    try {
      await createShopMutation.mutateAsync({
        name: result.data.name,
        slug: result.data.slug,
        city: result.data.city,
        phone: result.data.phone,
        logo_url: result.data.logoUrl || null,
        delivery_zones: result.data.deliveryZones.map((zone) => ({
          label: zone.label,
          fee: zone.fee,
          eta_minutes: zone.etaMinutes,
        })),
        subscription_plan: result.data.subscriptionPlan,
      });

      window.localStorage.removeItem(onboardingDraftStorageKey);
      navigate("/dashboard");
    } catch (error) {
      setFormError(getErrorMessage(error, "Не удалось завершить настройку магазина."));
    }
  }

  function resetDraft() {
    setStep(0);
    setZones([]);
    setShopName("");
    setShopSlug("");
    setLogoUrl("");
    setCity("");
    setPhone("");
    setSubscriptionPlan(canUseFreePlan ? "free" : "starter");
    setFieldErrors({});
    window.localStorage.removeItem(onboardingDraftStorageKey);
  }

  const visiblePlans = canUseFreePlan
    ? [freeAccessPlan, ...subscriptionPlans]
    : subscriptionPlans;

  return (
    <Card className="mx-auto max-w-3xl">
      <CardHeader>
        <CardTitle>Настройте ваш цветочный магазин</CardTitle>
        <CardDescription>
          Пройдите семь шагов онбординга, чтобы запустить вашу витрину в Telegram.
        </CardDescription>
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <p className="text-xs text-muted-foreground">Черновик сохраняется автоматически в этом браузере.</p>
          <Button type="button" variant="ghost" size="sm" onClick={resetDraft}>
            Очистить черновик
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-8 grid gap-3 md:grid-cols-7">
          {steps.map((label, index) => (
            <div key={label} className="grid gap-2">
              <div
                className={`h-2 rounded-full ${index <= step ? "bg-primary" : "bg-secondary"}`}
              />
              <p className="text-xs font-medium text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>

        <form className="grid gap-6" onSubmit={handleSubmit}>
          <div className={step === 0 ? "block" : "hidden"}>
            <Label htmlFor="name">Название магазина</Label>
            <Input
              id="name"
              name="name"
              placeholder="Роза Сити"
              value={shopName}
              onChange={(event) => {
                setShopName(event.target.value);
                clearError("name");
                if (!shopSlug) {
                  setShopSlug(slugify(event.target.value));
                }
              }}
              required
            />
            {fieldErrors.name ? (
              <p className="mt-2 text-sm text-destructive">{fieldErrors.name}</p>
            ) : null}
          </div>

          <div className={step === 1 ? "block" : "hidden"}>
            <Label htmlFor="slug">Адрес витрины</Label>
            <Input
              id="slug"
              name="slug"
              placeholder="rose-city"
              value={shopSlug}
              onChange={(event) => {
                setShopSlug(slugify(event.target.value));
                clearError("slug");
              }}
              required
            />
            <p className="mt-2 text-sm text-muted-foreground">
              Ваш магазин будет доступен по адресу `/shop/{shopSlug || "moy-magazin"}`.
            </p>
            {fieldErrors.slug ? (
              <p className="mt-2 text-sm text-destructive">{fieldErrors.slug}</p>
            ) : null}
          </div>

          <div className={step === 2 ? "block" : "hidden"}>
            <Label htmlFor="logoUrl">Ссылка на логотип</Label>
            <Input
              id="logoUrl"
              name="logoUrl"
              placeholder="https://images.example.com/logo.jpg"
              value={logoUrl}
              onChange={(event) => {
                setLogoUrl(event.target.value);
                clearError("logoUrl");
              }}
            />
            <p className="mt-2 text-sm text-muted-foreground">
              На этапе онбординга укажите публичную ссылку на логотип магазина.
            </p>
            {fieldErrors.logoUrl ? (
              <p className="mt-2 text-sm text-destructive">{fieldErrors.logoUrl}</p>
            ) : null}
          </div>

          <div className={step === 3 ? "block" : "hidden"}>
            <Label htmlFor="city">Город</Label>
            <Input
              id="city"
              name="city"
              placeholder="Москва"
              value={city}
              onChange={(event) => {
                setCity(event.target.value);
                clearError("city");
              }}
              required
            />
            {fieldErrors.city ? (
              <p className="mt-2 text-sm text-destructive">{fieldErrors.city}</p>
            ) : null}
          </div>

          <div className={step === 4 ? "block" : "hidden"}>
            <Label htmlFor="phone">Телефон</Label>
            <Input
              id="phone"
              name="phone"
              placeholder="+7 999 000 1234"
              value={phone}
              onChange={(event) => {
                setPhone(event.target.value);
                clearError("phone");
              }}
              required
            />
            {fieldErrors.phone ? (
              <p className="mt-2 text-sm text-destructive">{fieldErrors.phone}</p>
            ) : null}
          </div>

          <div className={step === 5 ? "block" : "hidden"}>
            <div className="flex items-center justify-between">
              <div>
                <Label>Зоны доставки</Label>
                <p className="text-sm text-muted-foreground">
                  Этот шаг можно пропустить. Если хотите, добавьте районы, стоимость доставки и время ожидания.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setZones((current) => [...current, { ...baseZone }])}
              >
                <Plus className="mr-2 h-4 w-4" />
                Добавить зону
              </Button>
            </div>

            <div className="mt-4 grid gap-4">
              {zones.map((zone, index) => (
                <div key={index} className="grid gap-3 rounded-[1.25rem] border border-border p-4 md:grid-cols-[2fr_1fr_1fr_auto]">
                  <Input
                    placeholder="Центральный район"
                    value={zone.label}
                    onChange={(event) => {
                      clearError("deliveryZones");
                      clearError(`deliveryZones.${index}.label`);
                      setZones((current) =>
                        current.map((item, itemIndex) =>
                          itemIndex === index ? { ...item, label: event.target.value } : item,
                        ),
                      );
                    }}
                  />
                  <Input
                    type="number"
                    min="0"
                    placeholder="Цена"
                    value={zone.fee}
                    onChange={(event) => {
                      clearError("deliveryZones");
                      clearError(`deliveryZones.${index}.fee`);
                      setZones((current) =>
                        current.map((item, itemIndex) =>
                          itemIndex === index ? { ...item, fee: event.target.value } : item,
                        ),
                      );
                    }}
                  />
                  <Input
                    type="number"
                    min="0"
                    placeholder="Время (мин)"
                    value={zone.etaMinutes}
                    onChange={(event) => {
                      clearError("deliveryZones");
                      clearError(`deliveryZones.${index}.etaMinutes`);
                      setZones((current) =>
                        current.map((item, itemIndex) =>
                          itemIndex === index
                            ? { ...item, etaMinutes: event.target.value }
                            : item,
                        ),
                      );
                    }}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() =>
                      setZones((current) => current.filter((_, itemIndex) => itemIndex !== index))
                    }
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                  {fieldErrors[`deliveryZones.${index}.label`] ? (
                    <p className="md:col-span-4 text-sm text-destructive">
                      {fieldErrors[`deliveryZones.${index}.label`]}
                    </p>
                  ) : null}
                  {fieldErrors[`deliveryZones.${index}.fee`] ? (
                    <p className="md:col-span-4 text-sm text-destructive">
                      {fieldErrors[`deliveryZones.${index}.fee`]}
                    </p>
                  ) : null}
                  {fieldErrors[`deliveryZones.${index}.etaMinutes`] ? (
                    <p className="md:col-span-4 text-sm text-destructive">
                      {fieldErrors[`deliveryZones.${index}.etaMinutes`]}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
            {zones.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Зоны доставки не добавлены. Их можно будет настроить позже в магазине.
              </p>
            ) : null}
            {fieldErrors.deliveryZones ? (
              <p className="text-sm text-destructive">{fieldErrors.deliveryZones}</p>
            ) : null}
          </div>

          <div className={step === 6 ? "block" : "hidden"}>
            <Label className="mb-4 block">Выберите тариф</Label>
            <div className="grid gap-4 md:grid-cols-3">
              {visiblePlans.map((plan) => (
                <label
                  key={plan.key}
                  className={`flex cursor-pointer flex-col rounded-[1.25rem] border bg-white p-5 shadow-sm transition hover:border-primary ${
                    subscriptionPlan === plan.key ? "border-primary" : "border-border"
                  }`}
                >
                  <input
                    type="radio"
                    name="subscriptionPlan"
                    value={plan.key}
                    className="sr-only"
                    checked={subscriptionPlan === plan.key}
                    onChange={() => {
                      setSubscriptionPlan(plan.key);
                      clearError("subscriptionPlan");
                    }}
                  />
                  <span className="font-display text-2xl">{plan.name}</span>
                  <span className="mt-1 text-sm text-muted-foreground">{plan.description}</span>
                  <span className="mt-4 text-3xl font-semibold">{formatMoney(plan.monthlyPrice)}</span>
                </label>
              ))}
            </div>
            {canUseFreePlan ? (
              <p className="mt-2 text-sm text-muted-foreground">
                Бесплатный тариф доступен для демо-режима, тестирования и администраторов платформы.
              </p>
            ) : null}
            {fieldErrors.subscriptionPlan ? (
              <p className="mt-2 text-sm text-destructive">{fieldErrors.subscriptionPlan}</p>
            ) : null}
          </div>

          <ActionMessage error={formError} />

          <div className="flex items-center justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={() => setStep((current) => Math.max(current - 1, 0))}
              disabled={step === 0}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Назад
            </Button>

            {step === steps.length - 1 ? (
              <SubmitButton pendingLabel="Создание магазина..." pending={createShopMutation.isPending}>
                Запустить магазин
              </SubmitButton>
            ) : (
              <Button
                type="button"
                onClick={() => {
                  if (validateStep(step)) {
                    setStep((current) => current + 1);
                  }
                }}
              >
                Далее
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
