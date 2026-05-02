function getEmailList(value?: string) {
  return (value ?? "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

export function hasFullAccessOverride(email?: string | null) {
  if (!email) {
    return false;
  }

  const allowedEmails = getEmailList(
    process.env.DEMO_FULL_ACCESS_EMAILS || process.env.FULL_ACCESS_EMAILS,
  );

  return allowedEmails.includes(email.trim().toLowerCase());
}
