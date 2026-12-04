import { useMemo } from "react";
import type { Language } from "@/types";
import { useStore } from "@/lib/store";
import { pl } from "./translations/pl";
import { en } from "./translations/en";
import { no } from "./translations/no";
import type { TranslationKey } from "./translations/pl";
import { localeForLanguage } from "./locale";

export { localeForLanguage };

const DICTIONARIES = { pl, en, no } as const;

type Params = Record<string, string | number>;

function interpolate(template: string, params?: Params): string {
  if (!params) return template;
  return template.replace(/\{\{(\w+)\}\}/g, (match, key) =>
    key in params ? String(params[key]) : match,
  );
}

function translate(lang: Language, key: TranslationKey, params?: Params): string {
  const dict = DICTIONARIES[lang];
  const entry = dict[key];

  if (typeof entry === "string") {
    return interpolate(entry, params);
  }

  const count = typeof params?.count === "number" ? params.count : 0;
  const locale = localeForLanguage(lang);
  const form = new Intl.PluralRules(locale).select(count);
  const resolved = entry[form as keyof typeof entry] ?? entry.other;
  return interpolate(resolved, params);
}

export function useTranslation() {
  const { data } = useStore();
  const lang = data.settings.language;
  const locale = useMemo(() => localeForLanguage(lang), [lang]);

  const t = useMemo(
    () => (key: TranslationKey, params?: Params) => translate(lang, key, params),
    [lang],
  );

  return { t, lang, locale };
}
