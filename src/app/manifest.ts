import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: `${base}/`,
    name: "Prezentownik – planer prezentów",
    short_name: "Prezentownik",
    description: "Lokalny planer prezentów, zakupów i budżetu. Dane zostają w przeglądarce.",
    lang: "pl",
    start_url: `${base}/`,
    scope: `${base}/`,
    display: "standalone",
    background_color: "#f8f5ef",
    theme_color: "#234638",
    icons: [
      { src: `${base}/icons/icon-192.png`, sizes: "192x192", type: "image/png" },
      { src: `${base}/icons/icon-512.png`, sizes: "512x512", type: "image/png" },
      { src: `${base}/icons/maskable-512.png`, sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
