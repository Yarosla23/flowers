import { absoluteUrl } from "@/lib/utils";

type TelegramSendMessagePayload = {
  chatId: string;
  text: string;
};

export async function sendTelegramMessage({
  chatId,
  text,
}: TelegramSendMessagePayload) {
  if (!process.env.TELEGRAM_BOT_TOKEN || !chatId) {
    return { ok: false, skipped: true as const };
  }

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
        reply_markup: {
          inline_keyboard: [
            [
              {
                text: "Открыть панель",
                url: absoluteUrl("/dashboard/orders"),
              },
            ],
          ],
        },
      }),
    },
  );

  return response.json();
}
