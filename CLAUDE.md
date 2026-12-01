# kancelaria-strona — mecenasodnieruchomosci.pl

Strona kancelarii adw. dr. Macieja Muzyki. Źródła: pliki JSX/CSS z Claude Design ładowane jako globalne skrypty (kolejność w `index.html`). Produkcja: Vercel, gałąź `main`. Każda inna gałąź to podgląd chroniony logowaniem Vercel.

## Najważniejsza zasada: po każdej zmianie przebuduj `dist/`

Vercel niczego nie buduje. Serwuje katalog `dist/` z repozytorium (`vercel.json`: `outputDirectory: dist`). Krok „build” na Vercel (`scripts/verify-dist.mjs`) odrzuca wdrożenie, jeśli `dist/` jest starszy niż źródła. Wtedy produkcja zostaje na poprzedniej wersji.

Po każdej zmianie w `*.jsx`, `*.css`, `index.html` lub `assets/`:

```bash
npm install          # tylko pierwszy raz
caffeinate -i npm run build           # Babel raz + prerender 120+ tras w Chrome (ok. 2-3 min)
node scripts/check.mjs                # musi dać: fail 0
```

Potem commit razem z `dist/`. Najpierw push na gałąź roboczą (podgląd), a na `main` dopiero po akceptacji Macieja.

`caffeinate -i`: Mac usypia i zawiesza długie zadania.

## Dodawanie wpisu na blog

- Wpis dopisuj do `blog-data-*.jsx` (np. `window.BLOG.push({...})`, jak w `blog-data-6.jsx`), a nowy plik dodaj w `index.html` zaraz po ostatnim `blog-data-*.jsx` (pliki bloga muszą stać jeden po drugim). Pliki bloga to same dane: build wykonuje je raz i dzieli na indeks w `app.js` i treść (`body`, `faq`) w `content/blog/<slug>.<hash>.js`.
- Wymagane pola:
  - `slug` (ASCII, bez polskich znaków);
  - `iso: 'RRRR-MM-DD'`;
  - `date` (słownie, do wyświetlania);
  - opcjonalnie `updated` (słownie) i/lub `updatedIso`;
  - `cover: '/assets/…'` (ścieżka od `/`; build i tak poprawia `assets/…`);
  - `metaTitle` (do 60 znaków), jeśli tytuł wpisu jest dłuższy: trafia do `<title>`, a H1 zostaje pełnym tytułem;
  - opcjonalnie `metaDesc` (pełne zdania, do 155 znaków, tylko z treści wpisu). Bez niego opis w Google to ucięty `excerpt` z „…”. To samo pole działa w `SERVICE_CONTENT` (usługi) i `SERVICE_BLOCKS` (bloki).
- Po `npm run build` wpis dostaje:
  - własny adres `/blog/<slug>`;
  - gotowy HTML;
  - wpis w `sitemap.xml` i `llms.txt`.

## Linki i nawigacja

- Adresy są ścieżkami (`/uslugi/<blok>/<usługa>`, `/blog/<slug>`), nie `#/`.
- Nawigacja wewnętrzna: `<window.NavLink route="usluga" slug={s.slug} className="…">`, bo renderuje prawdziwe `<a href>`. Nie używaj `<button onClick={() => setRoute(...)}>` do nawigacji (robot nie widzi takich linków).
- Linki w treści mogą być zwykłymi `<a href="/kontakt">`, bo router je przechwytuje.
- Nowy adres zastępuje stary? Dodaj przekierowanie w `vercel.json` → `redirects`.

## Treść i zasady kancelarii

- Model pierwszego kontaktu (27.09.2026): formularz → w ciągu 24 h roboczych bezpłatna wstępna analiza (co trzeba zrobić: np. szczegółowy audyt, pismo albo sprawa sądowa) i jednocześnie oferta z ceną i terminem. Do akceptacji oferty klient nic nie płaci. Wstępna analiza to nie opinia prawna ani pełne sprawdzenie dokumentów; szczegółowa analiza, pismo czy prowadzenie sprawy to zakres oferty. Bez płatnych konsultacji. „Wycena” tylko w znaczeniu „oferta z ceną”, nie jako nazwa usługi.
- Bez cenników na stronie (decyzja Macieja z 1.12.2026; zastępuje decyzję z 2.11.2026): każdą sprawę wycenia się indywidualnie w ofercie. Na stronie nie podajemy cen usług kancelarii (kwot, „od X zł”, widełek, stawek godzinowych, pakietów z ceną) ani Offer z ceną w JSON-LD. Na pytanie o koszt: „Każdą sprawę wyceniam indywidualnie. Opisz ją w formularzu – w ciągu 24 h roboczych odpiszę, co trzeba zrobić, i prześlę ofertę z ceną i terminem.” Opłaty sądowe, skarbowe, taksa notarialna, podatki i inne koszty, które nie są wynagrodzeniem kancelarii, mogą zostać.
- Strony ofert z pakietami (`/oferta/<slug>`, `offers.jsx`, `offers-data.jsx`) usunięte 1.12.2026; `/oferta/sprawdzenie-umowy-deweloperskiej` ma 301 na stronę usługi.
- Marketing bez danych klientów (nazwiska, adresy, numery działek i KW).
- Każda sygnatura i każdy przepis przed publikacją do weryfikacji w LEX/Legalis/CBOSA. Stare wpisy z WIX miały błędy prawne (archiwum i ocena: Dysk, `Marketing/Strona www/Archiwum WIX 2026-09-25/`).

## Skrypty

| Skrypt | Co robi |
|---|---|
| `scripts/build.mjs` | JSX → `app.<hash>.js` (bez treści wpisów, usług i filarów: ta trafia do `content/<rodzaj>/<klucz>.<hash>.js`, ładowanego tylko na swojej trasie), CSS → `styles.<hash>.css`, vendor, assets |
| `scripts/image-variants.py` | wywoływany przez build: okładki `assets/blog-*.jpg` → WebP 640/1200 px + 64 px do rozmytego tła wpisu, zdjęcia `maciej-muzyka-*.webp` → AVIF; wymaga `python3` z Pillow (WebP, AVIF), pamięć podręczna `.img-cache/` |
| `scripts/prerender.mjs` | renderuje każdą trasę w Chrome, zapisuje HTML, `sitemap.xml`, `robots.txt`, `llms.txt` |
| `scripts/check.mjs` | canonical, JSON-LD, linki, osiągalność, 404, stare `#/`; `--visual` porównuje zrzuty z produkcją |
| `scripts/serve.mjs` | lokalny podgląd: `node scripts/serve.mjs dist 4173` |
| `scripts/verify-dist.mjs` | krok „build” na Vercel: blokuje nieaktualny `dist/` |
