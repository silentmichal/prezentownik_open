import type { TranslationKey } from "./i18n/translations/pl";

export interface InterestCategory {
  id: string;
  label: string;
  ideas: string[];
}

export const INTEREST_IDS: string[] = [
  "ksiazki", "gotowanie", "sport", "uroda", "technologia", "dom", "ogrod",
  "moda", "muzyka", "gry", "dzieci", "diy", "podroze", "zwierzeta", "sztuka",
  "fitness", "moto",
];

export function getInterestCategories(
  t: (key: TranslationKey) => string,
): InterestCategory[] {
  return INTEREST_IDS.map((id) => ({
    id,
    label: t(`interest.${id}.label` as TranslationKey),
    ideas: [0, 1, 2, 3].map((i) => t(`interest.${id}.idea.${i}` as TranslationKey)),
  }));
}

export interface StoreLink {
  name: string;
  url: string;
}

function buildStores(query: string, region: "pl" | "no"): StoreLink[] {
  const q = encodeURIComponent(query.trim());
  if (!q) return [];
  if (region === "pl") {
    return [
      { name: "Allegro", url: `https://allegro.pl/listing?string=${q}` },
      { name: "Empik", url: `https://www.empik.com/szukaj/produkt?q=${q}` },
      { name: "Amazon.pl", url: `https://www.amazon.pl/s?k=${q}` },
    ];
  }
  return [
    { name: "Finn.no", url: `https://www.finn.no/search?q=${q}` },
    { name: "Komplett", url: `https://www.komplett.no/search?q=${q}` },
    { name: "Elkjøp", url: `https://www.elkjop.no/search?q=${q}` },
  ];
}

export function getSearchLinks(query: string): { pl: StoreLink[]; no: StoreLink[] } {
  return { pl: buildStores(query, "pl"), no: buildStores(query, "no") };
}

/** A plain Google search — a catch-all beyond the handful of hardcoded store links above. */
export function buildGoogleSearchLink(query: string): StoreLink | null {
  const q = encodeURIComponent(query.trim());
  return q ? { name: "Google", url: `https://www.google.com/search?q=${q}` } : null;
}

/** A Google Maps search biased toward nearby physical shops rather than online stores. */
export function buildLocalSearchLink(query: string, label: string, nearMeSuffix: string): StoreLink | null {
  const text = `${query.trim()} ${nearMeSuffix.trim()}`.trim();
  const q = encodeURIComponent(text);
  return q ? { name: label, url: `https://www.google.com/maps/search/${q}` } : null;
}

export interface GiftPromptInput {
  personName: string;
  interests: string[];
  idea: string;
  category: string;
  description: string;
  price?: number;
  currency: string;
  storeHint: string;
  orderDeadline: string;
}

export interface GiftPromptLabels {
  heading: string;
  interestsLabel: string;
  ideaLabel: string;
  categoryLabel: string;
  descriptionLabel: string;
  budgetLabel: string;
  storeHintLabel: string;
  deadlineLabel: string;
  instruction: string;
}

/** A ready-to-paste markdown prompt (for an AI chat or a search engine) built from whatever gift-form fields are filled in. */
export function buildGiftSearchPrompt(input: GiftPromptInput, labels: GiftPromptLabels): string {
  const bullets: string[] = [];
  if (input.interests.length) bullets.push(`- ${labels.interestsLabel}: ${input.interests.join(", ")}`);
  if (input.idea.trim()) bullets.push(`- ${labels.ideaLabel}: ${input.idea.trim()}`);
  if (input.category.trim()) bullets.push(`- ${labels.categoryLabel}: ${input.category.trim()}`);
  if (input.description.trim()) bullets.push(`- ${labels.descriptionLabel}: ${input.description.trim()}`);
  if (input.price !== undefined) bullets.push(`- ${labels.budgetLabel}: ${input.price} ${input.currency}`);
  if (input.storeHint.trim()) bullets.push(`- ${labels.storeHintLabel}: ${input.storeHint.trim()}`);
  if (input.orderDeadline) bullets.push(`- ${labels.deadlineLabel}: ${input.orderDeadline}`);

  return [`# ${labels.heading}`, "", ...bullets, "", labels.instruction].join("\n");
}
