import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { ToastProvider } from "@/lib/toast";
import { AuthGate } from "@/components/AuthGate";
import { ServiceWorker } from "@/components/ServiceWorker";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "latin-ext"],
  weight: ["600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Prezentownik – planer prezentów świątecznych",
  description:
    "Lokalny organizer zakupów i prezentów świątecznych: budżet, osoby, pomysły na prezenty i harmonogram bez emocjonalnych zakupów.",
  applicationName: "Prezentownik",
  appleWebApp: { capable: true, title: "Prezentownik", statusBarStyle: "default" },
  icons: {
    icon: [{ url: `${base}/icons/icon.svg`, type: "image/svg+xml" }],
    apple: `${base}/icons/apple-touch-icon.png`,
  },
};

export const viewport: Viewport = {
  themeColor: "#234638",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pl"
      className={`${inter.variable} ${manrope.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <ToastProvider>
          <StoreProvider>
            <AuthGate>{children}</AuthGate>
          </StoreProvider>
        </ToastProvider>
        <ServiceWorker />
      </body>
    </html>
  );
}
