"use client";

import { useEffect, useState } from "react";

const CACHE_KEY = "prezentownik:rates:v1";
const STALE_MS = 12 * 60 * 60 * 1000;

interface RateCacheEntry {
  from: string;
  to: string;
  rate: number;
  fetchedAt: number;
}

function readCache(from: string, to: string): RateCacheEntry | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const all = JSON.parse(raw) as RateCacheEntry[];
    return all.find((e) => e.from === from && e.to === to) ?? null;
  } catch {
    return null;
  }
}

function writeCache(entry: RateCacheEntry): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    const all: RateCacheEntry[] = raw ? JSON.parse(raw) : [];
    const next = [...all.filter((e) => !(e.from === entry.from && e.to === entry.to)), entry];
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

/** Fetches the A→B exchange rate, caching in localStorage; falls back to stale cache or null on failure. */
export async function getRate(from: string, to: string): Promise<number | null> {
  if (from === to) return 1;
  const cached = readCache(from, to);
  const isFresh = cached && Date.now() - cached.fetchedAt < STALE_MS;
  if (isFresh) return cached.rate;

  try {
    const res = await fetch(`https://api.frankfurter.dev/v1/latest?from=${from}&to=${to}`);
    if (!res.ok) throw new Error("rate fetch failed");
    const json = await res.json();
    const rate = json?.rates?.[to];
    if (typeof rate !== "number") throw new Error("missing rate");
    writeCache({ from, to, rate, fetchedAt: Date.now() });
    return rate;
  } catch {
    return cached?.rate ?? null;
  }
}

export function useExchangeRate(from: string, to: string): number | null {
  const [rate, setRate] = useState<number | null>(() => readCache(from, to)?.rate ?? null);

  useEffect(() => {
    let cancelled = false;
    getRate(from, to).then((r) => {
      if (!cancelled) setRate(r);
    });
    return () => {
      cancelled = true;
    };
  }, [from, to]);

  return rate;
}
