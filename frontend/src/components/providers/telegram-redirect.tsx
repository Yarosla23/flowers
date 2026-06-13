import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { useTelegram } from "@/hooks/use-telegram";

export function TelegramAutoRedirect() {
  const { startParam, isWebApp } = useTelegram();
  const navigate = useNavigate();

  useEffect(() => {
    if (isWebApp && startParam) {
      navigate(`/shop/${startParam}`, { replace: true });
    }
  }, [isWebApp, startParam, navigate]);

  return null;
}
