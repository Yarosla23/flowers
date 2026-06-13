import { absoluteUrl } from "@/lib/utils";

type YooKassaPaymentResponse = {
  id: string;
  status: string;
  confirmation?: {
    type: string;
    confirmation_url?: string;
  };
  metadata?: Record<string, string>;
  payment_method?: {
    id?: string;
    saved?: boolean;
  };
};

type YooKassaPaymentDetails = YooKassaPaymentResponse & {
  metadata?: {
    shopId?: string;
    plan?: "starter" | "pro" | "business";
  };
};

type CreateYooKassaPaymentInput = {
  amount: number;
  description: string;
  plan: "starter" | "pro" | "business";
  shopId: string;
};

function getYooKassaAuthHeader() {
  const shopId = process.env.YOOKASSA_SHOP_ID;
  const secretKey = process.env.YOOKASSA_SECRET_KEY;

  if (!shopId || !secretKey) {
    throw new Error("Не заданы YOOKASSA_SHOP_ID или YOOKASSA_SECRET_KEY.");
  }

  return `Basic ${Buffer.from(`${shopId}:${secretKey}`).toString("base64")}`;
}

export async function createYooKassaPayment({
  amount,
  description,
  plan,
  shopId,
}: CreateYooKassaPaymentInput) {
  const response = await fetch("https://api.yookassa.ru/v3/payments", {
    method: "POST",
    headers: {
      Authorization: getYooKassaAuthHeader(),
      "Content-Type": "application/json",
      "Idempotence-Key": crypto.randomUUID(),
    },
    body: JSON.stringify({
      amount: {
        value: amount.toFixed(2),
        currency: "RUB",
      },
      capture: true,
      confirmation: {
        type: "redirect",
        return_url: absoluteUrl("/dashboard/billing?checkout=success"),
      },
      description,
      metadata: {
        shopId,
        plan,
      },
      save_payment_method: false,
    }),
  });

  const payload = (await response.json()) as YooKassaPaymentResponse & {
    description?: string;
  };

  if (!response.ok) {
    throw new Error(payload.description ?? "Не удалось создать платёж в ЮKassa.");
  }

  if (!payload.confirmation?.confirmation_url) {
    throw new Error("ЮKassa не вернула ссылку для подтверждения платежа.");
  }

  return payload;
}

export async function getYooKassaPayment(paymentId: string) {
  const response = await fetch(`https://api.yookassa.ru/v3/payments/${paymentId}`, {
    method: "GET",
    headers: {
      Authorization: getYooKassaAuthHeader(),
      "Content-Type": "application/json",
    },
  });

  const payload = (await response.json()) as YooKassaPaymentDetails & {
    description?: string;
  };

  if (!response.ok) {
    throw new Error(payload.description ?? "Не удалось проверить платёж в ЮKassa.");
  }

  return payload;
}
