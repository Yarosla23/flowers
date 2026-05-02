export function getAuthErrorMessage(message?: string) {
  const normalized = (message ?? "").trim().toLowerCase();

  if (!normalized) {
    return "Не удалось выполнить вход. Попробуйте ещё раз.";
  }

  if (normalized.includes("email rate limit exceeded")) {
    return "Слишком много запросов на отправку письма. Подождите немного и попробуйте снова через минуту.";
  }

  if (normalized.includes("for security purposes, you can only request this after")) {
    return "Ссылка уже была отправлена недавно. Подождите около минуты и попробуйте ещё раз.";
  }

  if (normalized.includes("invalid login credentials")) {
    return "Неверный email или пароль.";
  }

  if (normalized.includes("email not confirmed")) {
    return "Email ещё не подтверждён. Откройте письмо и подтвердите адрес, затем повторите вход.";
  }

  if (normalized.includes("user already registered")) {
    return "Пользователь с таким email уже зарегистрирован. Попробуйте войти в аккаунт.";
  }

  if (normalized.includes("signup is disabled")) {
    return "Регистрация сейчас недоступна. Попробуйте позже.";
  }

  if (normalized.includes("email address") && normalized.includes("invalid")) {
    return "Введите корректный email.";
  }

  if (normalized.includes("password should be at least")) {
    return "Пароль слишком короткий. Используйте минимум 8 символов.";
  }

  if (normalized.includes("unable to validate email address")) {
    return "Не удалось проверить email. Попробуйте другой адрес.";
  }

  if (normalized.includes("otp")) {
    return "Не удалось отправить код или магическую ссылку. Попробуйте ещё раз чуть позже.";
  }

  return "Не удалось выполнить действие с аккаунтом. Попробуйте ещё раз.";
}
