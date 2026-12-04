import type { Currency, Language } from "@/types";
import { localeForLanguage } from "@/lib/i18n/locale";

export function formatMoney(amount: number | undefined, currency: Currency, lang: Language): string {
  if (amount === undefined || Number.isNaN(amount)) return "—";
  const locale = localeForLanguage(lang);
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
