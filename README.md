# Prezentownik

Lokalny planer prezentów, zakupów i budżetu. Aplikacja działa na Windows, macOS i Linux. Nie wymaga konta, serwera ani Vercel: lista jest zapisywana na komputerze.

## Pobierz aplikację

Gotowe instalatory będą dostępne w sekcji [Releases](https://github.com/silentmichal/prezentownik_open/releases).

- **Windows:** instalator `.exe`
- **macOS:** obraz `.dmg` dla komputerów z procesorami Intel i Apple Silicon
- **Linux:** `.AppImage`

Wybierz najnowsze wydanie, pobierz plik dla swojego systemu i uruchom go. Wydania nie są obecnie podpisywane certyfikatem dewelopera, dlatego system może pokazać ostrzeżenie przy pierwszym uruchomieniu.

## Dane i prywatność

- Dane aplikacji pozostają lokalnie na komputerze, w profilu użytkownika aplikacji.
- Aplikacja nie ma hasła ani szyfrowania. Każda osoba z dostępem do komputera może zobaczyć dane; profile służą do porządkowania notatek.
- Do korzystania nie potrzeba logowania ani połączenia z internetem.
- Kursy walut mogą pobierać aktualne wartości z internetu.
- W **Ustawieniach → Kopia zapasowa** można wyeksportować dane do pliku JSON albo przywrócić kopię. Przechowuj kopię poza komputerem — odinstalowanie lub awaria urządzenia może usunąć lokalny profil.

## Funkcje

- budżet i wydatki w wielu walutach
- osoby, pomysły na prezenty i statusy realizacji
- terminy zamówień i lista zadań
- sezony świąteczne i historia prezentów
- profile do rozdzielenia prywatnych notatek na wspólnym komputerze
- interfejs po polsku, angielsku i norwesku

## Uruchomienie projektu ze źródeł

Wymagany jest Node.js 22 lub nowszy.

```bash
npm install
npm run desktop
```

Polecenie buduje aplikację i otwiera ją w oknie desktopowym. Samą wersję przeglądarkową developerską uruchomisz przez `npm run dev`.

## Budowanie instalatora

```bash
npm install
npm run build
npx electron-builder --win nsis
npx electron-builder --mac dmg --universal
npx electron-builder --linux AppImage
```

Instalatory są budowane automatycznie przez GitHub Actions po zmianach w gałęzi `main` i publikowane w sekcji Releases.

## Import z wersji hostowanej

W wersji hostowanej wyeksportuj JSON w Ustawieniach, a potem zaimportuj go w tej aplikacji. Obie wersje przechowują dane osobno.

## Informacja o licencji

Kod jest publicznie dostępny w tym repozytorium. Repozytorium nie zawiera obecnie licencji nadającej dodatkowe prawa do ponownego użycia lub dystrybucji kodu.
