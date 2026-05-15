export function normalizeText(value: string) {
  return value.toLowerCase().replace(/\s+/g, " ").trim();
}

export function parseMoneyAmount(value: string) {
  const match = value.match(/\$([0-9]+)m/i);
  if (!match) return null;
  return Number(match[1]) * 1_000_000;
}

export function parseInteger(value: string) {
  const digits = value.match(/\d+/);
  return digits ? Number(digits[0]) : null;
}
