# Prezentownik

Planer prezentów, zakupów i budżetu działający w przeglądarce. Bez konta, bez serwera, bez logowania — dane zostają lokalnie na Twoim komputerze.

## Otwórz aplikację

**https://silentmichal.github.io/prezentownik_open/**

## Zainstaluj na komputerze

Prezentownik to aplikacja instalowalna (PWA). Po instalacji ma własne okno i ikonę, uruchamia się jak zwykły program i działa bez internetu.

- **Chrome / Edge (Windows, macOS, Linux):** kliknij przycisk **Zainstaluj** w nagłówku aplikacji albo ikonę instalacji na pasku adresu.
- **Safari na Macu:** Plik → Dodaj do Docka.
- Instrukcja jest też w **Ustawieniach → Aplikacja na komputerze**.

Aktualizacje pobierają się same przy następnym uruchomieniu z dostępem do internetu.

## Dane i prywatność

- Dane są zapisywane w pamięci przeglądarki (localStorage) na tym komputerze. Nic nie jest wysyłane na serwer.
- Każda przeglądarka i każdy komputer ma osobne dane. Aplikacja zainstalowana z Chrome korzysta z danych Chrome.
- Brak hasła i szyfrowania. Profile służą do porządkowania notatek kilku osób, nie blokują dostępu.
- Internet jest potrzebny tylko do pierwszego otwarcia i do aktualnych kursów walut.
- **Rób kopie zapasowe:** Ustawienia → Kopia bezpieczeństwa → Eksportuj dane (JSON). Wyczyszczenie danych przeglądarki usuwa listę.

## Samodzielna strona HTML

Oprócz głównej aplikacji dostępna jest samodzielna wersja do otwarcia w przeglądarce i zapisania na dysku: [otwórz Prezentownik HTML](https://silentmichal.github.io/prezentownik_open/offline.html). Zawiera listę osób, prezentów, notatki, wydarzenia, zadania i kopię zapasową JSON. Dane pozostają lokalnie w przeglądarce.

## Funkcje

- budżet i wydatki w wielu walutach
- osoby, pomysły na prezenty i statusy realizacji
- terminy zamówień i lista zadań
- sezony świąteczne i historia prezentów
- okazje i przypomnienia (urodziny, Mikołajki, Dzień Matki…)
- profile dla kilku osób na wspólnym komputerze
- interfejs po polsku, angielsku i norwesku

## Uruchomienie ze źródeł

Wymagany Node.js 22 lub nowszy.

```bash
npm install
npm run dev        # wersja developerska: http://localhost:3000
npm run build      # statyczny eksport do katalogu out/ (+ service worker)
npm run preview    # podgląd zbudowanej wersji
```

`out/` to zwykłe pliki HTML/CSS/JS — można je wrzucić na dowolny hosting statyczny. Przy hostingu w podkatalogu ustaw `NEXT_PUBLIC_BASE_PATH`, np. `NEXT_PUBLIC_BASE_PATH=/prezentownik_open npm run build`.

## Publikacja

Każdy push do `main` buduje aplikację i publikuje ją na GitHub Pages (`.github/workflows/pages.yml`). W ustawieniach repozytorium: **Settings → Pages → Source: GitHub Actions**.

## Import z wersji hostowanej

W wersji hostowanej wyeksportuj JSON w Ustawieniach, a potem zaimportuj go tutaj. Obie wersje przechowują dane osobno.

## Licencja

Kod jest publicznie dostępny w tym repozytorium. Repozytorium nie zawiera licencji nadającej dodatkowe prawa do ponownego użycia lub dystrybucji kodu.
