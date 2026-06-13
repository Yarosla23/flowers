import { createHmac } from "crypto";
import { absoluteUrl } from "@/lib/utils";

type TelegramSendMessagePayload = {
  chatId: string;
  text: string;
  webAppUrl?: string;
};

export async function sendTelegramMessage({
  chatId,
  text,
  webAppUrl,
}: TelegramSendMessagePayload) {
  if (!process.env.TELEGRAM_BOT_TOKEN || !chatId) {
    return { ok: false, skipped: true as const };
  }

  const reply_markup = webAppUrl
    ? {
        inline_keyboard: [
          [
            {
              text: "Открыть магазин",
              web_app: { url: webAppUrl },
            },
          ],
        ],
      }
    : {
        inline_keyboard: [
          [
            {
              text: "Открыть панель",
              url: absoluteUrl("/dashboard/orders"),
            },
          ],
        ],
      };

  const response = await fetch(
    `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "HTML",
        reply_markup,
      }),
    },
  );

  return response.json();
}

export function verifyTelegramInitData(initData: string): boolean {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return false;

  const urlParams = new URLSearchParams(initData);
  const hash = urlParams.get("hash");
  urlParams.delete("hash");

  const dataCheckString = Array.from(urlParams.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join("\n");

  const secretKey = createHmac("sha256", "WebAppData")
    .update(token)
    .digest();

  const calculatedHash = createHmac("sha256", secretKey)
    .update(dataCheckString)
    .digest("hex");

  return calculatedHash === hash;
}
