import type { Language } from "@/types";

export function localeForLanguage(lang: Language): string {
  switch (lang) {
    case "en":
      return "en-GB";
    case "no":
      return "nb-NO";
    default:
      return "pl-PL";
  }
}
