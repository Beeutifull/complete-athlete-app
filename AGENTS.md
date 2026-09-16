# Complete Athlete — mobilna aplikacija

React Native + Expo klijent za Complete Athlete. Bekend je zaseban repo
(`complete-athlete-api`): Fastify + Drizzle + Postgres, sa engine-om koji donosi **sve** odluke o
treningu. Aplikacija ne računa ništa što engine već zna — ona prikazuje i beleži.

## Expo se promenio

Pre pisanja koda pročitaj verzionisanu dokumentaciju: https://docs.expo.dev/versions/v57.0.0/
SDK 57 · React Native 0.86 · React 19.2 · Nova arhitektura je obavezna.

## Šta ovde stoji

| | |
| -- | -- |
| Navigacija | `expo-router`, tri kartice (Danas · Napredak · Ja) i režimi van njih |
| Stilovi | NativeWind v4 (Tailwind 3). **Tokeni su u `tailwind.config.js`, teme u `global.css`** |
| Podaci | TanStack Query; tipovi se generišu iz OpenAPI-ja bekenda (`pnpm api:types`) |
| Jezik | `i18next`, srpski i engleski; uređaj bira, korisnik može da promeni |
| Provera | `pnpm typecheck` · `pnpm lint` · Biome (isti stil kao bekend) |

## Pravila

**Dizajn sistem je izvor istine.** Boje, tipografija i razmaci dolaze iz sandow Design System v1.2
i upisani su u `tailwind.config.js`. Ne uvodi nove hex vrednosti u komponente — ako token ne
postoji, dodaj ga u konfiguraciju sa objašnjenjem, pa ga koristi.

**Jedan akcent.** Narandžasta je akcija i napredak; plava je izabrana vrednost, ne akcija. Ekran sa
dva narandžasta dugmeta nema glavnu radnju.

**Dvojezično od početka.** Nijedan tekst vidljiv korisniku ne ide direktno u JSX — ide kroz
`t('...')`. Imena vežbi dolaze sa servera u oba jezika (`name`, `nameSr`), kroz `exerciseName()`.
Poruke koje engine šalje kao gotov srpski tekst su poznato ograničenje: plan je da engine uz
`message` doda `code` i `values`, pa da ih aplikacija iscrtava.

**Ekran se piše jednom.** Ekrani su komponente koje primaju podatke kroz props — bez dohvatanja i
bez navigacije unutra. Aplikacija ih obmota kontejnerom koji zove API, Storybook lažnim podacima.

**Bezbednost pre lepote.** „Boli me" je dostupno iz svake serije. Zaključana kapija, crvena
zastavica i oznaka bola se prikazuju kao odluka sa razlogom, nikad kao greška i nikad kao alarm.

**Nema ocena.** Dokument 14 §9: aplikacija pokazuje trend, ne ocenu. Nijedan pojedinačan dan ne
dobija komentar, i nigde se ne ispisuje jedinstven „skor".
