import { createHmac } from "crypto";
import { afterEach, describe, expect, it } from "vitest";

import { verifyTelegramInitData } from "@/lib/telegram";

const originalToken = process.env.TELEGRAM_BOT_TOKEN;

function createSignedInitData(
  token: string,
  params: Record<string, string>,
) {
  const entries = Object.entries(params).sort(([a], [b]) => a.localeCompare(b));
  const dataCheckString = entries.map(([key, value]) => `${key}=${value}`).join("\n");

  const secretKey = createHmac("sha256", "WebAppData").update(token).digest();
  const hash = createHmac("sha256", secretKey).update(dataCheckString).digest("hex");

  const urlParams = new URLSearchParams(params);
  urlParams.set("hash", hash);
  return urlParams.toString();
}

afterEach(() => {
  if (originalToken === undefined) {
    delete process.env.TELEGRAM_BOT_TOKEN;
    return;
  }
  process.env.TELEGRAM_BOT_TOKEN = originalToken;
});

describe("verifyTelegramInitData", () => {
  it("returns true for correctly signed init data", () => {
    const token = "test_bot_token_123";
    process.env.TELEGRAM_BOT_TOKEN = token;

    const initData = createSignedInitData(token, {
      auth_date: "1715000000",
      query_id: "AAE123456",
      start_param: "rose-shop",
      user: '{"id":1,"first_name":"Anna"}',
    });

    expect(verifyTelegramInitData(initData)).toBe(true);
  });

  it("returns false for tampered init data", () => {
    const token = "test_bot_token_123";
    process.env.TELEGRAM_BOT_TOKEN = token;

    const initData = createSignedInitData(token, {
      auth_date: "1715000000",
      query_id: "AAE123456",
      user: '{"id":1,"first_name":"Anna"}',
    });

    const tampered = initData.replace("AAE123456", "AAE999999");
    expect(verifyTelegramInitData(tampered)).toBe(false);
  });

  it("returns false when bot token is missing", () => {
    delete process.env.TELEGRAM_BOT_TOKEN;
    const initData = "auth_date=1715000000&query_id=AAE123456&hash=fake";
    expect(verifyTelegramInitData(initData)).toBe(false);
  });
});
