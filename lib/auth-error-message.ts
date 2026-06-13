export function getAuthErrorMessage(errorType?: string) {
  const normalized = (errorType ?? "").trim().toLowerCase();

  if (!normalized) {
    return "Не удалось выполнить вход. Попробуйте ещё раз.";
  }

  if (normalized === "credentialssignin") {
    return "Неверный email или пароль.";
  }

  if (normalized === "accessdenied") {
    return "Доступ запрещён.";
  }

  if (normalized === "configuration") {
    return "Ошибка конфигурации сервера. Обратитесь к администратору.";
  }

  if (normalized === "verification") {
    return "Ссылка для входа устарела или уже была использована. Запросите новую.";
  }

  if (normalized === "sessionrequired") {
    return "Необходимо войти в аккаунт.";
  }

  return "Не удалось выполнить действие с аккаунтом. Попробуйте ещё раз.";
}
