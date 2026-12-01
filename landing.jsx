/* landing.jsx — Conversion landing page with free 24h case-qualification form.
   Reuses brand components from sections.jsx / pages.jsx. Loaded after pages.jsx. */

const { Icon: LIcon, ServiceTile: LServiceTile, AboutBlock: LAboutBlock, Testimonials: LTestimonials, Footer: LFooter } = window;
const { useState: lUseState, useRef: lUseRef, useEffect: lUseEffect } = React;

/* Inline-SVG icons for the form. Lucide rewrites <i data-lucide> placeholders
   into <svg> nodes, detaching them from React's tree — which crashes when React
   later swaps conditional content (submit button label, form→done card). Owning
   the SVG directly avoids that entirely. */
const SVG_PATHS = {
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>',
  'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  'arrow-up': '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
  'loader-circle': '<path d="M21 12a9 9 0 1 1-6.219-8.56"/>',
  paperclip: '<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>',
  'file-text': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  'mail-check': '<path d="M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/><path d="m16 19 2 2 4-4"/>'
};
function SvgIcon({ name, size = 18, style }) {
  return (
    <svg
      width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true" focusable="false"
      style={{ display: 'inline-flex', flexShrink: 0, ...style }}
      dangerouslySetInnerHTML={{ __html: SVG_PATHS[name] || '' }} />);


}

/* ============================================================
   CONFIG — wklej tutaj swój identyfikator formularza Formspree
   (znajdziesz go w panelu Formspree: https://formspree.io/forms)
   Przykład gotowego endpointu: https://formspree.io/f/abcdwxyz
   ============================================================ */
const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xjgqoaae';
const FORMSPREE_READY = !FORMSPREE_ENDPOINT.includes('YOUR_FORM_ID');
/* Własny skrypt Google (Dysk + mail). Gdy adres jest wpisany, formularz wysyła tutaj zamiast do Formspree. */
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzdGA45EQN9rXFRSW38RNIAhYU7ALkKCrQDa45I1tRoare8r3VPVTKldwwDYAFSzu2Q_w/exec';
window.APPS_SCRIPT_URL = APPS_SCRIPT_URL;

/* Skąd przyszedł klient (do maila „Nowa sprawa”): pierwszy adres w tej sesji strony i referrer z pierwszego wejścia.
   Liczone raz, przy wczytaniu skryptu (przejścia wewnątrz strony nie przeładowują jej), i trzymane tylko w zmiennej:
   bez cookies, localStorage i sessionStorage. Z adresu zostają tylko ścieżka i parametry utm_*. */
const ENTRY_SOURCES = [
  [/(^|\.)chatgpt\.com$|(^|\.)chat\.openai\.com$/, 'chatgpt.com'],
  [/(^|\.)perplexity\.ai$/, 'perplexity.ai'],
  [/^copilot\.microsoft\.com$/, 'Copilot (copilot.microsoft.com)'],
  [/^gemini\.google\.com$/, 'Gemini (gemini.google.com)'],
  [/(^|\.)claude\.ai$/, 'claude.ai'],
  [/(^|\.)google\.[a-z.]+$/, 'Google'],
  [/(^|\.)bing\.com$/, 'Bing'],
  [/(^|\.)duckduckgo\.com$/, 'DuckDuckGo'],
  [/(^|\.)yahoo\.com$/, 'Yahoo'],
  [/(^|\.)ecosia\.org$/, 'Ecosia'],
  [/(^|\.)facebook\.com$|^fb\.me$/, 'Facebook'],
  [/(^|\.)instagram\.com$/, 'Instagram'],
  [/(^|\.)linkedin\.com$|^lnkd\.in$/, 'LinkedIn'],
];
const ENTRY_INFO = (function () {
  const out = { page: '', source: 'bezpośrednio' };
  try {
    const q = new URLSearchParams(location.search);
    const utm = ['utm_source', 'utm_medium', 'utm_campaign'].filter((k) => q.get(k)).map((k) => k + '=' + q.get(k).slice(0, 60));
    out.page = location.pathname + (utm.length ? '?' + utm.join('&') : '');
    let host = '';
    try { host = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : ''; } catch (e) {}
    if (host === location.hostname.replace(/^www\./, '') || host === 'mecenasodnieruchomosci.pl') out.source = 'wewnętrzne (z tej samej strony)';
    else if (host) out.source = ((ENTRY_SOURCES.find(([re]) => re.test(host)) || [])[1]) || host;
    else if (q.get('utm_source')) out.source = q.get('utm_source').slice(0, 60) + ' (utm_source)';
    if (q.get('gclid')) out.source += ' · reklama Google (gclid)';
    if (utm.length && host) out.source += ' · ' + utm.join(', ');
  } catch (e) {}
  return out;
})();
const MAX_TOTAL_MB = 25;
function fileToB64(file) {
  return new Promise((ok, fail) => {
    const r = new FileReader();
    r.onload = () => ok({ name: file.name, type: file.type, size: file.size, data: String(r.result).split(',')[1] || '' });
    r.onerror = () => fail(r.error);
    r.readAsDataURL(file);
  });
}

/* Wizytówka Google — link do recenzji */
const GOOGLE_REVIEWS_URL = 'https://www.google.com/search?kgmid=/g/11kpjhpy44&hl=pl-US&q=Adwokat+dr+Maciej+Muzyka+-+Mecenas+od+Nieruchomo%C5%9Bci&shem=epsd1,ltae,rimspwouoe&shndl=30&source=sh/x/loc/osrp/m5/1&kgs=0d09a05fe2da440e&utm_source=epsd1,ltae,rimspwouoe,sh/x/loc/osrp/m5/1#mpd=~18068536807946905391/customers/reviews';
/* Ocena z wizytówki Google — wartości zapasowe, nadpisywane danymi z /api/google-rating */
const GOOGLE_RATING_FALLBACK = 5.0;
const GOOGLE_REVIEWS_COUNT_FALLBACK = 66;
let googleRatingPromise = null;
function loadGoogleRating() {
  if (!googleRatingPromise) {
    googleRatingPromise = fetch('/api/google-rating').
    then((r) => r.ok ? r.json() : null).
    then((d) => d && typeof d.rating === 'number' && typeof d.count === 'number' ? d : null).
    catch(() => null);
  }
  return googleRatingPromise;
}
function useGoogleRating() {
  const [data, setData] = lUseState({ rating: GOOGLE_RATING_FALLBACK, count: GOOGLE_REVIEWS_COUNT_FALLBACK });
  lUseEffect(() => {
    let alive = true;
    loadGoogleRating().then((d) => {if (alive && d) setData(d);});
    return () => {alive = false;};
  }, []);
  return data;
}
function formatGoogleRating(r) {return r.toFixed(1).replace('.', ',');}
function opinieLabel(n) {
  if (n === 1) return 'opinia';
  const d = n % 10,h = n % 100;
  return d >= 2 && d <= 4 && (h < 12 || h > 14) ? 'opinie' : 'opinii';
}

/* Pasek statystyk — animowany licznik (count-up) */
const LANDING_STATS = [
{ value: 14689342, suffix: ' zł', grouped: true, l: 'odzyskanych środków dla klientów' },
{ value: 378, suffix: '', grouped: false, l: 'poprowadzonych spraw' },
{ value: 10, suffix: '', grouped: false, l: 'lat w prawie nieruchomości' },
{ value: 24, suffix: ' h', grouped: false, l: 'czas wstępnej analizy sprawy' },
{ value: 1479, suffix: '', grouped: true, l: 'godzin na sali sądowej' },
{ value: 7412, suffix: '', grouped: true, l: 'wypitych kaw' }];


/* Standardy współpracy */
const STANDARDS = [
{ icon: 'wallet', t: 'Najpierw oferta, potem praca', d: 'Razem z bezpłatną wstępną analizą dostajesz ofertę z ceną i terminem. Zaczynam działać dopiero, gdy ją zaakceptujesz; do tego momentu nic nie płacisz.' },
{ icon: 'file-search', t: 'Konkret zamiast żargonu', d: 'Nie dostaniesz opinii na dwadzieścia stron, której nikt nie czyta. Mówię wprost, co jest bezpieczne, co ryzykowne i co z tym zrobić — językiem, który rozumiesz.' },
{ icon: 'shield-check', t: 'Pełna poufność', d: 'Twoje dokumenty trafiają tylko do mnie i obejmuje je tajemnica adwokacka. Nic nie wychodzi na zewnątrz, także wtedy, gdy ostatecznie nie dojdzie do współpracy.' },
{ icon: 'bell', t: 'Jesteś na bieżąco', d: 'Informuję Cię o każdym istotnym etapie i nie musisz dopytywać. Gdy coś wymaga Twojej decyzji, tłumaczę opcje i ich skutki, zanim zrobimy następny krok.' }];


/* Jak to działa — 5 kroków */
const HOW_STEPS = [
{ n: '1', t: 'Opisujesz sprawę', d: 'Kilka zdań i dokumenty, jeśli je masz (umowa, księga wieczysta, zdjęcie).' },
{ n: '2', t: 'Bezpłatna analiza i oferta w 24 h', d: 'Piszę, co trzeba zrobić w Twojej sprawie — audyt, pismo czy sprawa sądowa — i od razu wysyłam ofertę z ceną i terminem. Jeśli potrzebuję więcej informacji, dopytam.' },
{ n: '3', t: 'Wiesz, co obejmuje oferta', d: 'Wstępna analiza nie jest opinią prawną ani pełnym sprawdzeniem dokumentów. Szczegółowa analiza, pismo czy prowadzenie sprawy to zakres oferty.' },
{ n: '4', t: 'Akceptujesz cenę i strategię', d: 'Do akceptacji oferty nic nie płacisz. Drobne sprawy domykamy ustaleniem mailowym, większe — jasną umową na piśmie. Zero ukrytych kosztów, zero niespodzianek.' },
{ n: '5', t: 'Prowadzę sprawę', d: 'Raport, pisma lub reprezentacja, a Ty wiesz, co dzieje się na każdym etapie.' }];




/* ============================================================
   Qualification form (the conversion centrepiece)
   ============================================================ */
/* Sytuacje do wyboru w formularzu — segregują zgłoszenia już w temacie maila */
const SITUATION_OPTIONS = ['Kupuję nieruchomość', 'Sprzedaję nieruchomość', 'Buduję / remontuję', 'Wynajmuję lub najmuję', 'Spór z deweloperem', 'Słupy, rury, służebności', 'Spadek / podział majątku', 'Grunty rolne / OZE', 'Inna sprawa'];
const MAX_FILES = 5;
const MAX_FILE_MB = 10;
const CONTACT_EMAIL = 'maciej.muzyka@mecenasodnieruchomosci.pl';
const MAILTO_CASE = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Sprawa do bezpłatnej analizy')}`;

/* preset: { service, packages, pakiet, onPakiet, situation, placeholder } — usługa i wybrany pakiet trafiają do pól
   zgłoszenia i do tematu maila. Od 1.12.2026 nieużywany (strony ofert z pakietami usunięte: każda sprawa wyceniana
   indywidualnie); bez presetu formularz działa jak zwykle. */
/* collapseOptional: na telefonie pola opcjonalne pod przyciskiem „Dodaj szczegóły (opcjonalnie)” (na komputerze widać wszystko) */
function QualificationForm({ compact = false, preset, collapseOptional = false }) {
  const [state, setState] = lUseState({ name: '', email: '', phone: '', kw: '', situation: (preset && preset.situation) || '', message: '' });
  const pakiet = preset ? preset.pakiet || '' : '';
  const [files, setFiles] = lUseState([]);
  const [urgent, setUrgent] = lUseState(false);
  const [contact, setContact] = lUseState('email'); // email | phone
  const [errors, setErrors] = lUseState({});
  const [status, setStatus] = lUseState('idle'); // idle | sending | sent | error
  const [errDetail, setErrDetail] = lUseState('');
  const [filesDropped, setFilesDropped] = lUseState(false);
  const [hp, setHp] = lUseState(''); // honeypot — bots fill this, humans never see it
  const [drag, setDrag] = lUseState(false);
  const [moreOpen, setMoreOpen] = lUseState(false);
  const fileInput = lUseRef(null);

  function validate() {
    const e = {};
    if (!state.name.trim()) e.name = 'Wpisz proszę imię i nazwisko.';
    if (!state.email.trim()) e.email = 'Adres e-mail jest wymagany.';else
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.email)) e.email = 'Adres e-mail wydaje się błędny.';
    if (!state.message.trim() || state.message.trim().length < 10) e.message = 'Opisz proszę pokrótce sprawę (min. 10 znaków).';
    if (contact === 'phone' && !state.phone.trim()) e.phone = 'Podaj numer telefonu, żebym mógł oddzwonić.';
    setErrors(e);
    if (e.phone) setMoreOpen(true);
    return Object.keys(e).length === 0;
  }

  /* Skąd przyszło zgłoszenie — nagłówek bieżącej strony (usługa / filar / blog) */
  function sourcePage() {
    const h = document.querySelector('main h1');
    const t = h ? h.textContent.replace(/\s+/g, ' ').trim() : '';
    return t && !/Nie musisz znać/.test(t) ? t : 'Strona główna';
  }

  async function submit(ev) {
    ev.preventDefault();
    if (hp) { setStatus('sent'); return; } // silent anti-spam drop
    if (!validate()) return;
    setStatus('sending');

    /* Brak skonfigurowanego endpointu — tryb demonstracyjny prototypu */
    if (!FORMSPREE_READY) {
      setTimeout(() => setStatus('sent'), 900);
      return;
    }

    try {
      const fd = new FormData();
      const src = sourcePage();
      fd.append('Imię i nazwisko', state.name);
      fd.append('email', state.email); /* pole `email` = adres Reply-To w powiadomieniu Formspree */
      fd.append('Telefon', state.phone);
      fd.append('Preferowany kontakt', contact === 'phone' ? 'TELEFON — klient prosi o oddzwonienie' : 'e-mail');
      fd.append('Sytuacja', state.situation || '—');
      if (preset) {
        fd.append('Usługa', preset.service);
        fd.append('Pakiet', pakiet || 'nie wybrano — klient prosi o radę');
      }
      fd.append('Numer KW', state.kw || '—');
      fd.append('Pilne', urgent ? 'TAK — klient zaznaczył pilne terminy' : 'nie');
      fd.append('Opis sprawy', state.message);
      fd.append('Strona', src + ' · ' + location.href);
      fd.append('Strona wejścia', ENTRY_INFO.page || '—');
      fd.append('Źródło', ENTRY_INFO.source);
      files.forEach((f, i) => fd.append('Załącznik ' + (i + 1), f));
      fd.append('_subject', (urgent ? 'PILNE · ' : '') + (preset
        ? 'Pakiet: ' + (pakiet || 'do wyboru') + ' · ' + preset.service + ' — ' + state.name
        : 'Nowa sprawa: ' + (state.situation || 'analiza') + ' — ' + state.name + ' (' + src + ')'));

      if (APPS_SCRIPT_URL) {
        const fields = {};
        for (const [k, v] of fd.entries()) if (!(v instanceof File) && k !== '_subject') fields[k] = v;
        const payload = { subject: fd.get('_subject'), fields, files: await Promise.all(files.map(fileToB64)) };
        const r = await fetch(APPS_SCRIPT_URL, { method: 'POST', body: JSON.stringify(payload), headers: { 'Content-Type': 'text/plain;charset=utf-8' } });
        const j = await r.json().catch(() => ({}));
        if (r.ok && j.ok) {
          if (window.gtag) window.gtag('event', 'generate_lead', { method: preset ? 'formularz-pakiet' : 'formularz-wstepna-analiza', situation: state.situation || 'brak', pakiet: pakiet || undefined, files: files.length, source: src });
          setStatus('sent');
        } else {
          setErrDetail(j.error || ('HTTP ' + r.status));
          setStatus('error');
        }
        return;
      }
      const post = (body) => fetch(FORMSPREE_ENDPOINT, { method: 'POST', body, headers: { Accept: 'application/json' } });
      let res = await post(fd);
      /* Formspree bez planu z załącznikami odrzuca pliki — wysyłamy wtedy samą treść */
      if (!res.ok && files.length) {
        const j = await res.clone().json().catch(() => ({}));
        const msg = JSON.stringify(j).toLowerCase();
        if (/file|upload|attachment/.test(msg)) {
          const fd2 = new FormData();
          for (const [k, v] of fd.entries()) if (!(v instanceof File)) fd2.append(k, v);
          fd2.append('Załączniki', 'Klient dodał ' + files.length + ' plik(i) — nie przeszły przez formularz, poproś o nie mailem: ' + files.map((x) => x.name).join(', '));
          res = await post(fd2);
          if (res.ok) setFilesDropped(true);
        }
      }
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        setErrDetail((j.errors && j.errors.map((e) => e.message).join('; ')) || j.error || ('HTTP ' + res.status));
      }
      if (res.ok) {
        if (window.gtag) window.gtag('event', 'generate_lead', { method: preset ? 'formularz-pakiet' : 'formularz-wstepna-analiza', situation: state.situation || 'brak', pakiet: pakiet || undefined, files: files.length, source: src });
        setStatus('sent');
      } else
      setStatus('error');
    } catch (err) {
      setErrDetail(String(err && err.message || err));
      setStatus('error');
    }
  }

  function reset() {
    setState({ name: '', email: '', phone: '', kw: '', situation: (preset && preset.situation) || '', message: '' });
    setFiles([]);
    setUrgent(false);
    setContact('email');
    setErrors({});
    setStatus('idle');
  }

  function pickFiles(list) {
    const incoming = Array.from(list || []);
    if (!incoming.length) return;
    const next = files.slice();
    let err;
    for (const f of incoming) {
      if (f.size > MAX_FILE_MB * 1024 * 1024) { err = `Plik „${f.name}” jest za duży (maks. ${MAX_FILE_MB} MB).`; continue; }
      if (next.reduce((s, x) => s + x.size, 0) + f.size > MAX_TOTAL_MB * 1024 * 1024) { err = `Łącznie maks. ${MAX_TOTAL_MB} MB — większe dokumenty wyślij mailem.`; continue; }
      if (next.length >= MAX_FILES) { err = `Możesz dodać maksymalnie ${MAX_FILES} plików.`; break; }
      if (next.some((x) => x.name === f.name && x.size === f.size)) continue;
      next.push(f);
    }
    if (next.length > files.length && window.gtag) window.gtag('event', 'file_attached', { count: next.length });
    setFiles(next);
    setErrors((e) => ({ ...e, file: err }));
  }
  function removeFile(i) { setFiles(files.filter((_, k) => k !== i)); }
  function onDrop(e) {
    e.preventDefault(); setDrag(false);
    if (e.dataTransfer && e.dataTransfer.files) pickFiles(e.dataTransfer.files);
  }

  if (status === 'sent') {
    return (
      <div className="qual-card qual-card--done anim-fade-up">
        <div className="icon-tile icon-tile--info icon-tile--lg" style={{ margin: '0 auto', width: 76, height: 76 }}>
          <SvgIcon name="mail-check" size={34} />
        </div>
        <h3 className="font-bold mt-6" style={{ fontSize: '1.6rem', color: 'var(--text-main)', textAlign: 'center' }}>
          Sprawa przyjęta.
        </h3>
        <p className="lead mt-3" style={{ textAlign: 'center' }}>
          {preset
            ? 'Dziękuję. W ciągu 24 h roboczych ' + (contact === 'phone' ? 'zadzwonię i ' : 'odpiszę i ') + (pakiet ? 'potwierdzę zakres i termin pakietu „' + pakiet + '”.' : 'doradzę, który pakiet wybrać, i potwierdzę termin.')
            : contact === 'phone'
            ? 'Dziękuję. W ciągu 24 h roboczych zadzwonię i powiem, co trzeba zrobić w Twojej sprawie. Ofertę z ceną i terminem prześlę mailem.'
            : 'Dziękuję. W ciągu 24 h roboczych odpiszę, co trzeba zrobić w Twojej sprawie, i prześlę ofertę z ceną i terminem.'}
        </p>
        {preset ?
        <ol className="success-steps mt-8">
          <li>
            <span className="success-step-num">1</span>
            <div className="success-step-txt"><strong>Czytam Twój opis</strong><span>i dołączone dokumenty</span></div>
          </li>
          <li>
            <span className="success-step-num">2</span>
            <div className="success-step-txt"><strong>{contact === 'phone' ? 'Dzwonię w ciągu 24 h roboczych' : 'Odpisuję w ciągu 24 h roboczych'}</strong><span>potwierdzam zakres i termin</span></div>
          </li>
          <li>
            <span className="success-step-num">3</span>
            <div className="success-step-txt"><strong>Termin liczy się od kompletu dokumentów</strong><span>i wpłaty wynagrodzenia</span></div>
          </li>
        </ol> :
        <ol className="success-steps mt-8">
          <li>
            <span className="success-step-num">1</span>
            <div className="success-step-txt"><strong>Czytam Twój opis</strong><span>i dołączone dokumenty</span></div>
          </li>
          <li>
            <span className="success-step-num">2</span>
            <div className="success-step-txt"><strong>{contact === 'phone' ? 'Dzwonię w ciągu 24 h roboczych' : 'Odpisuję w ciągu 24 h roboczych'}</strong><span>co trzeba zrobić: audyt, pismo czy sprawa sądowa</span></div>
          </li>
          <li>
            <span className="success-step-num">3</span>
            <div className="success-step-txt"><strong>Razem z analizą dostajesz ofertę</strong><span>z ceną i terminem; do jej akceptacji nic nie płacisz</span></div>
          </li>
        </ol>}
        <p className="small mt-6" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          {filesDropped ? <strong style={{ display: 'block', marginBottom: '0.25rem', color: 'var(--text-main)' }}>Opis dotarł, ale załączniki nie przeszły — wyślij je proszę mailem.</strong> : 'Masz jeszcze dokumenty? '}Dopisz je mailem na <a href={MAILTO_CASE}>{CONTACT_EMAIL}</a>.
        </p>
        {!FORMSPREE_READY &&
        <p className="small mt-4" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
            (Tryb demonstracyjny — formularz nie wysłał jeszcze maila. Po wklejeniu identyfikatora Formspree wysyłka zadziała automatycznie.)
          </p>
        }
        <button className="btn btn-secondary mt-8" style={{ width: '100%' }} onClick={reset}>
          Zgłoś kolejną sprawę
        </button>
      </div>);

  }

  return (
    <form className="qual-card" onSubmit={submit} noValidate>
      <div className="qual-card-head">
        {preset ? <React.Fragment>
          <span className="qual-badge"><SvgIcon name="mail-check" size={14} /> Odpowiedź w 24 h</span>
          <h3 className="qual-title">{preset.service}</h3>
          <p className="body" style={{ marginTop: '0.5rem' }}>Wybierz pakiet i dołącz dokumenty. W ciągu 24 h roboczych potwierdzę zakres i termin.</p>
        </React.Fragment> : <React.Fragment>
          <span className="qual-badge"><SvgIcon name="gift" size={14} /> Bezpłatnie · w 24 h</span>
          <h3 className="qual-title">Wstępna analiza sprawy</h3>
          <p className="body" style={{ marginTop: '0.5rem' }}>Opisz, z czym się mierzysz. Odpiszę, co trzeba zrobić — audyt, pismo czy sprawa sądowa — i prześlę ofertę z ceną i terminem.</p>
        </React.Fragment>}
      </div>

      <input
        type="text"
        className="hp-field"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        name="company"
        value={hp}
        onChange={(e) => setHp(e.target.value)}
        placeholder="Nie wypełniaj tego pola" />

      {preset &&
      <label className="qual-field qual-pakiet">
        <span className="input-label">Pakiet</span>
        <select className="input" value={pakiet} onChange={(e) => preset.onPakiet && preset.onPakiet(e.target.value)}>
          <option value="">Nie wiem jeszcze, doradź mi</option>
          {preset.packages.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      </label>}

      {collapseOptional ? <React.Fragment>
      <div className="qual-grid">
        <label>
          <span className="input-label">Imię i nazwisko</span>
          <input
            className={`input ${errors.name ? 'input-error' : ''}`}
            type="text"
            autoComplete="name"
            value={state.name}
            onChange={(e) => setState({ ...state, name: e.target.value })}
            placeholder="Jan Kowalski" />
          {errors.name && <div className="input-err">{errors.name}</div>}
        </label>
      <label>
        <span className="input-label">Adres e-mail</span>
        <input
          className={`input ${errors.email ? 'input-error' : ''}`}
          type="email"
          autoComplete="email"
          value={state.email}
          onChange={(e) => setState({ ...state, email: e.target.value })}
          placeholder="jan@example.com" />
        {errors.email && <div className="input-err">{errors.email}</div>}
      </label>
      </div>

      <label className="qual-field">
        <span className="input-label">Opis sprawy</span>
        <textarea
          className={`textarea ${errors.message ? 'input-error' : ''}`}
          rows={compact ? 3 : 5}
          value={state.message}
          onChange={(e) => setState({ ...state, message: e.target.value })}
          maxLength={5000}
          placeholder={(preset && preset.placeholder) || 'Np. Kupuję mieszkanie od dewelopera i nie wiem, czy umowa jest dla mnie bezpieczna…'} />
        <div className="field-foot">
          {errors.message ? <div className="input-err">{errors.message}</div> : <span />}
          <span className={`char-count ${state.message.length > 4800 ? 'is-near' : ''}`}>{state.message.length} / 5000</span>
        </div>
        <p className="small qual-hint">Pomocne będą trzy rzeczy: na jakim etapie jest sprawa (przed podpisem czy po), jakie terminy Cię gonią i jakie dokumenty masz.</p>
      </label>
      <button type="button" className="qual-more-toggle" aria-expanded={moreOpen} aria-controls="qual-more" onClick={() => setMoreOpen(!moreOpen)}>
        Dodaj szczegóły (opcjonalnie) <span aria-hidden="true">{moreOpen ? '−' : '+'}</span>
      </button>
      <div id="qual-more" className={'qual-more' + (moreOpen ? ' is-open' : '')}>
        <label className="qual-field">
          <span className="input-label">Telefon {contact === 'phone' ? '' : <span className="qual-opt">(opcjonalnie)</span>}</span>
          <input
            className={`input ${errors.phone ? 'input-error' : ''}`}
            type="tel"
            autoComplete="tel"
            value={state.phone}
            onChange={(e) => setState({ ...state, phone: e.target.value })}
            placeholder="+48 …" />
          {errors.phone && <div className="input-err">{errors.phone}</div>}
        </label>

      <div className="qual-grid" style={{ marginTop: '1rem' }}>
        <label>
          <span className="input-label">Czego dotyczy sprawa? <span className="qual-opt">(opcjonalnie)</span></span>
          <select className="input" value={state.situation} onChange={(e) => setState({ ...state, situation: e.target.value })}>
            <option value="">Wybierz…</option>
            {SITUATION_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </label>
        <label>
          <span className="input-label">Numer księgi wieczystej <span className="qual-opt">(jeśli znasz)</span></span>
          <input
            className="input"
            type="text"
            value={state.kw}
            onChange={(e) => setState({ ...state, kw: e.target.value })}
            placeholder="np. LU1I/00012345/6" />
        </label>
      </div>

      {/* Załączniki — kilka plików, klik lub przeciągnij */}
      <div className="qual-field">
        <span className="input-label">Załączniki <span className="qual-opt">(opcjonalnie — umowa, KW, decyzja, protokół, zdjęcia)</span></span>
        <input
          ref={fileInput}
          type="file"
          multiple
          style={{ display: 'none' }}
          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.heic"
          onChange={(e) => { pickFiles(e.target.files); e.target.value = ''; }} />
        {files.length > 0 &&
        <div className="file-chips">
          {files.map((f, i) =>
          <div key={f.name + f.size} className="file-chip">
              <SvgIcon name="file-text" size={18} />
              <span className="file-chip-name">{f.name}</span>
              <button type="button" aria-label={`Usuń plik ${f.name}`} onClick={() => removeFile(i)}>
                <SvgIcon name="x" size={16} />
              </button>
            </div>
          )}
        </div>}
        {files.length < MAX_FILES &&
        <button
          type="button"
          className={`file-drop ${drag ? 'is-drag' : ''} ${files.length ? 'file-drop--more' : ''}`}
          onClick={() => fileInput.current && fileInput.current.click()}
          onDragOver={(e) => { e.preventDefault(); if (!drag) setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={onDrop}>
            <SvgIcon name="paperclip" size={18} />
            <span>{files.length ? 'Dodaj kolejny dokument' : 'Dodaj dokumenty lub zdjęcia — kliknij albo przeciągnij tutaj'}</span>
            <span className="file-drop-hint">PDF, DOCX, JPG, PNG · do {MAX_FILES} plików, każdy do {MAX_FILE_MB} MB, łącznie do {MAX_TOTAL_MB} MB</span>
          </button>}
        {errors.file && <div className="input-err">{errors.file}</div>}
        <p className="small qual-hint">Nie masz wszystkich dokumentów? Napisz, co masz. Do wstępnej analizy i oferty zwykle wystarczy kilka zdań i jeden dokument.</p>
      </div>

      <div className="qual-field">
        <span className="input-label">Jak mam się odezwać?</span>
        <div className="contact-pref" role="radiogroup" aria-label="Preferowany kontakt">
          <label className={contact === 'email' ? 'is-on' : ''}><input type="radio" name="contact-pref" checked={contact === 'email'} onChange={() => setContact('email')} />E-mailem</label>
          <label className={contact === 'phone' ? 'is-on' : ''}><input type="radio" name="contact-pref" checked={contact === 'phone'} onChange={() => setContact('phone')} />Zadzwoń do mnie</label>
        </div>
        {contact === 'phone' && <p className="small qual-hint">Oddzwonię w ciągu 24 h roboczych i powiem, co trzeba zrobić. Ofertę z ceną i terminem prześlę mailem. Wpisz numer w polu „Telefon” powyżej.</p>}
      </div>

      <label className="consent-row consent-row--plain">
        <input type="checkbox" checked={urgent} onChange={(e) => setUrgent(e.target.checked)} />
        <span>Sprawa jest pilna — goni mnie termin (podpis, odwołanie, rozprawa).</span>
      </label>
      </div>
      </React.Fragment> : <React.Fragment>
      <div className="qual-grid">
        <label>
          <span className="input-label">Imię i nazwisko</span>
          <input
            className={`input ${errors.name ? 'input-error' : ''}`}
            type="text"
            autoComplete="name"
            value={state.name}
            onChange={(e) => setState({ ...state, name: e.target.value })}
            placeholder="Jan Kowalski" />
          {errors.name && <div className="input-err">{errors.name}</div>}
        </label>
        <label>
          <span className="input-label">Telefon {contact === 'phone' ? '' : <span className="qual-opt">(opcjonalnie)</span>}</span>
          <input
            className={`input ${errors.phone ? 'input-error' : ''}`}
            type="tel"
            autoComplete="tel"
            value={state.phone}
            onChange={(e) => setState({ ...state, phone: e.target.value })}
            placeholder="+48 …" />
          {errors.phone && <div className="input-err">{errors.phone}</div>}
        </label>
      </div>

      <label className="qual-field">
        <span className="input-label">Adres e-mail</span>
        <input
          className={`input ${errors.email ? 'input-error' : ''}`}
          type="email"
          autoComplete="email"
          value={state.email}
          onChange={(e) => setState({ ...state, email: e.target.value })}
          placeholder="jan@example.com" />
        {errors.email && <div className="input-err">{errors.email}</div>}
      </label>

      <div className="qual-grid" style={{ marginTop: '1rem' }}>
        <label>
          <span className="input-label">Czego dotyczy sprawa? <span className="qual-opt">(opcjonalnie)</span></span>
          <select className="input" value={state.situation} onChange={(e) => setState({ ...state, situation: e.target.value })}>
            <option value="">Wybierz…</option>
            {SITUATION_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </label>
        <label>
          <span className="input-label">Numer księgi wieczystej <span className="qual-opt">(jeśli znasz)</span></span>
          <input
            className="input"
            type="text"
            value={state.kw}
            onChange={(e) => setState({ ...state, kw: e.target.value })}
            placeholder="np. LU1I/00012345/6" />
        </label>
      </div>

      <label className="qual-field">
        <span className="input-label">Opis sprawy</span>
        <textarea
          className={`textarea ${errors.message ? 'input-error' : ''}`}
          rows={compact ? 3 : 5}
          value={state.message}
          onChange={(e) => setState({ ...state, message: e.target.value })}
          maxLength={5000}
          placeholder={(preset && preset.placeholder) || 'Np. Kupuję mieszkanie od dewelopera i nie wiem, czy umowa jest dla mnie bezpieczna…'} />
        <div className="field-foot">
          {errors.message ? <div className="input-err">{errors.message}</div> : <span />}
          <span className={`char-count ${state.message.length > 4800 ? 'is-near' : ''}`}>{state.message.length} / 5000</span>
        </div>
        <p className="small qual-hint">Pomocne będą trzy rzeczy: na jakim etapie jest sprawa (przed podpisem czy po), jakie terminy Cię gonią i jakie dokumenty masz.</p>
      </label>

      {/* Załączniki — kilka plików, klik lub przeciągnij */}
      <div className="qual-field">
        <span className="input-label">Załączniki <span className="qual-opt">(opcjonalnie — umowa, KW, decyzja, protokół, zdjęcia)</span></span>
        <input
          ref={fileInput}
          type="file"
          multiple
          style={{ display: 'none' }}
          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.heic"
          onChange={(e) => { pickFiles(e.target.files); e.target.value = ''; }} />
        {files.length > 0 &&
        <div className="file-chips">
          {files.map((f, i) =>
          <div key={f.name + f.size} className="file-chip">
              <SvgIcon name="file-text" size={18} />
              <span className="file-chip-name">{f.name}</span>
              <button type="button" aria-label={`Usuń plik ${f.name}`} onClick={() => removeFile(i)}>
                <SvgIcon name="x" size={16} />
              </button>
            </div>
          )}
        </div>}
        {files.length < MAX_FILES &&
        <button
          type="button"
          className={`file-drop ${drag ? 'is-drag' : ''} ${files.length ? 'file-drop--more' : ''}`}
          onClick={() => fileInput.current && fileInput.current.click()}
          onDragOver={(e) => { e.preventDefault(); if (!drag) setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={onDrop}>
            <SvgIcon name="paperclip" size={18} />
            <span>{files.length ? 'Dodaj kolejny dokument' : 'Dodaj dokumenty lub zdjęcia — kliknij albo przeciągnij tutaj'}</span>
            <span className="file-drop-hint">PDF, DOCX, JPG, PNG · do {MAX_FILES} plików, każdy do {MAX_FILE_MB} MB, łącznie do {MAX_TOTAL_MB} MB</span>
          </button>}
        {errors.file && <div className="input-err">{errors.file}</div>}
        <p className="small qual-hint">Nie masz wszystkich dokumentów? Napisz, co masz. Do wstępnej analizy i oferty zwykle wystarczy kilka zdań i jeden dokument.</p>
      </div>

      <div className="qual-field">
        <span className="input-label">Jak mam się odezwać?</span>
        <div className="contact-pref" role="radiogroup" aria-label="Preferowany kontakt">
          <label className={contact === 'email' ? 'is-on' : ''}><input type="radio" name="contact-pref" checked={contact === 'email'} onChange={() => setContact('email')} />E-mailem</label>
          <label className={contact === 'phone' ? 'is-on' : ''}><input type="radio" name="contact-pref" checked={contact === 'phone'} onChange={() => setContact('phone')} />Zadzwoń do mnie</label>
        </div>
        {contact === 'phone' && <p className="small qual-hint">Oddzwonię w ciągu 24 h roboczych i powiem, co trzeba zrobić. Ofertę z ceną i terminem prześlę mailem. Wpisz numer w polu „Telefon” powyżej.</p>}
      </div>

      <label className="consent-row consent-row--plain">
        <input type="checkbox" checked={urgent} onChange={(e) => setUrgent(e.target.checked)} />
        <span>Sprawa jest pilna — goni mnie termin (podpis, odwołanie, rozprawa).</span>
      </label>

      </React.Fragment>}

      {/* Klauzula informacyjna RODO — bez checkboxa (odpowiedź na zapytanie nie wymaga odrębnej zgody) */}
      <p className="small qual-rodo">
        Wysyłając formularz, przekazujesz mi dane w celu odpowiedzi na sprawę. Administratorem danych jest adw. dr Maciej Muzyka — szczegóły w{' '}
        <a href="/polityka-prywatnosci" target="_blank" rel="noopener">polityce prywatności</a>. Sprawę obejmuje tajemnica adwokacka; kancelaria ma ubezpieczenie OC adwokata.
      </p>

      <button type="submit" className="btn btn-primary qual-submit" disabled={status === 'sending'}>
        {status === 'sending' ?
        <><SvgIcon name="loader-circle" size={16} style={{ animation: 'spin 0.8s linear infinite' }} /> Wysyłam…</> :

        <>{preset ? 'Wyślij zgłoszenie' : 'Wyślij sprawę do analizy'} <SvgIcon name="arrow-right" size={16} /></>
        }
      </button>

      {status === 'error' &&
      <p className="input-err" style={{ textAlign: 'center', marginTop: '0.75rem' }}>
          Nie udało się wysłać. Spróbuj ponownie albo napisz bezpośrednio na <a href={MAILTO_CASE}>{CONTACT_EMAIL}</a>.
          {errDetail && <span style={{ display: 'block', marginTop: '0.375rem', opacity: 0.75, fontSize: '0.8125rem' }}>Szczegóły: {errDetail}</span>}
        </p>
      }

      <p className="small qual-foot">
        <SvgIcon name="lock" size={13} style={{ color: 'var(--accent)' }} />
        {preset ? 'Odpowiedź w 24 h robocze. Dokumenty obejmuje tajemnica adwokacka.' : 'Analiza i oferta w 24 h robocze. Do akceptacji oferty nic nie płacisz.'}
      </p>
      <p className="small qual-alt">Wolisz mailem? Wyślij opis i dokumenty na <a href={MAILTO_CASE}>{CONTACT_EMAIL}</a>.</p>
    </form>);

}

/* ============================================================
   Google rating inline badge
   ============================================================ */
function GoogleBadge({ onDark = false }) {
  const { rating, count } = useGoogleRating();
  return (
    <a className={`google-badge ${onDark ? 'google-badge--dark' : ''}`} href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener noreferrer">
      <span className="google-badge-g">G</span>
      <span className="google-badge-stars">
        {Array.from({ length: 5 }).map((_, i) =>
        <LIcon key={i} name="star" size={15} style={{ color: 'var(--signal-star)', fill: 'var(--signal-star)' }} />
        )}
      </span>
      <span className="google-badge-text">
        <strong>{formatGoogleRating(rating)}</strong> · {count} {opinieLabel(count)} w Google
      </span>
    </a>);

}

/* Smooth-scroll helper (avoids scrollIntoView). Offsets for the sticky navbar. */
function lScrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return;
  if (id === 'formularz' && window.gtag) window.gtag('event', 'cta_scroll_form', { page: location.pathname });
  const top = el.getBoundingClientRect().top + window.pageYOffset - 100;
  window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
}

/* ============================================================
   „Twoja sytuacja" — chip selector that jumps to + highlights a service block
   ============================================================ */
const SITUATIONS = [
{ id: 'sprawdzenie-przed-zakupem', icon: 'shopping-cart', label: 'Kupuję' },
{ id: 'transakcje-umowy', icon: 'badge-dollar-sign', label: 'Sprzedaję' },
{ id: 'warunki-zabudowy-planowanie', icon: 'hard-hat', label: 'Buduję' },
{ id: 'najem', icon: 'key-round', label: 'Wynajmuję' },
{ id: 'roszczenia-deweloper', icon: 'gavel', label: 'Problem z deweloperem' },
{ id: 'sluzebnosci-odszkodowania', icon: 'zap', label: 'Słupy na działce' },
{ id: 'wspolwlasnosc-podzialy', icon: 'split', label: 'Spadek / podział' }];

function markPreselected(blockId) {
  document.querySelectorAll('.block-card.is-preselected').forEach((n) => n.classList.remove('is-preselected'));
  if (!blockId) return;
  const el = document.getElementById('block-' + blockId);
  if (el) el.classList.add('is-preselected');
}

function jumpToBlock(blockId) {
  const el = document.getElementById('block-' + blockId);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.pageYOffset - 110;
  window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  document.querySelectorAll('.block-card.is-highlight').forEach((n) => n.classList.remove('is-highlight'));
  window.setTimeout(() => {
    el.classList.add('is-highlight');
    window.setTimeout(() => el.classList.remove('is-highlight'), 2400);
  }, 520);
}

function SituationSelector() {
  const [active, setActive] = lUseState(() => {
    try {return sessionStorage.getItem('kn_situation') || '';} catch (e) {return '';}
  });

  lUseEffect(() => {
    // Re-apply a remembered choice's subtle highlight once the blocks exist.
    if (!active) return;
    const t = window.setTimeout(() => markPreselected(active), 300);
    return () => window.clearTimeout(t);
  }, [active]);

  const pick = (id) => {
    setActive(id);
    try {sessionStorage.setItem('kn_situation', id);} catch (e) {}
    markPreselected(id);
    jumpToBlock(id);
  };

  return (
    <div className="situation-bar">
      <div className="wrap">
        <div className="situation-inner">
          <span className="situation-lead"><LIcon name="compass" size={17} /> Twoja sytuacja</span>
          <div className="situation-chips" role="list" aria-label="Wybierz swoją sytuację">
            {SITUATIONS.map((s) =>
            <button
              key={s.id}
              type="button"
              role="listitem"
              className={`situation-chip ${active === s.id ? 'is-active' : ''}`}
              aria-pressed={active === s.id}
              onClick={() => pick(s.id)}>
              
                <LIcon name={s.icon} size={16} />
                <span>{s.label}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>);

}

/* ============================================================
   Mobile sticky CTA bar — hides at the form and while typing
   ============================================================ */
function MobileCTABar() {
  const [atForm, setAtForm] = lUseState(false);
  const [typing, setTyping] = lUseState(false);
  const [hasForm, setHasForm] = lUseState(true);

  lUseEffect(() => {
    const form = document.getElementById('formularz');
    setHasForm(!!form);
    let io;
    if (form && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(([e]) => setAtForm(e.isIntersecting), { threshold: 0.18 });
      io.observe(form);
    }
    const isField = (t) => t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT');
    const fin = (e) => {if (isField(e.target)) setTyping(true);};
    const fout = (e) => {if (isField(e.target)) setTyping(false);};
    document.addEventListener('focusin', fin);
    document.addEventListener('focusout', fout);
    return () => {
      if (io) io.disconnect();
      document.removeEventListener('focusin', fin);
      document.removeEventListener('focusout', fout);
    };
  }, []);

  const hidden = atForm || typing;
  if (!hasForm) return null;
  return (
    <div className={`mobile-cta-bar ${hidden ? 'is-hidden' : ''}`} aria-hidden={hidden}>
      <button className="btn btn-primary" tabIndex={hidden ? -1 : 0} onClick={() => lScrollToId('formularz')}>
        Opisz swoją sprawę <SvgIcon name="arrow-right" size={16} />
      </button>
    </div>);

}

/* ============================================================
   Signature widget — interactive „raport w trzech kolorach"
   ============================================================ */
const REPORT_FINDINGS = [
{ key: 'risk', label: 'Czerwone', badge: 'risk', tag: 'tag-risk', tagLabel: 'Ryzyko', icon: 'octagon-alert',
  entry: 'Hipoteka przymusowa w dziale IV — wymaga spłaty przed zakupem.',
  rec: 'Wstrzymaj podpisanie, dopóki hipoteka nie zostanie wykreślona albo jej spłata nie zostanie zabezpieczona z ceny w akcie.' },
{ key: 'warn', label: 'Żółte', badge: 'warn', tag: 'tag-warn', tagLabel: 'Do sprawdzenia', icon: 'triangle-alert',
  entry: 'Służebność przejazdu — do zweryfikowania przebieg i uciążliwość.',
  rec: 'Ustal dokładny przebieg na mapie i dopisz do umowy zapis zabezpieczający Twój sposób korzystania z działki.' },
{ key: 'ok', label: 'Zielone', badge: 'ok', tag: 'tag-ok', tagLabel: 'Bezpieczne', icon: 'circle-check',
  entry: 'Stan prawny zgodny z ewidencją — można bezpiecznie podpisywać.',
  rec: 'Brak przeszkód prawnych po tej stronie — możesz przejść do umowy.' }];

function ReportShowcase() {
  const [active, setActive] = lUseState('risk');
  const tabsRef = lUseRef(null);
  const idx = REPORT_FINDINGS.findIndex((x) => x.key === active);
  const f = REPORT_FINDINGS[idx];
  const onKey = (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const dir = e.key === 'ArrowRight' ? 1 : -1;
    const next = (idx + dir + REPORT_FINDINGS.length) % REPORT_FINDINGS.length;
    setActive(REPORT_FINDINGS[next].key);
    const btns = tabsRef.current ? tabsRef.current.querySelectorAll('[role="tab"]') : [];
    if (btns[next]) btns[next].focus();
  };
  return (
    <section className="section-py bg-light report-showcase" data-screen-label="00b Raport">
      <div className="wrap">
        <div className="report-showcase-grid">
          <div className="report-showcase-copy">
            <span className="eyebrow">Mój wyróżnik</span>
            <h2 className="display mt-4">
              Raport w trzech{' '}<br />
              <span className="italic" style={{ color: 'var(--text-body)' }}>kolorach.</span>
            </h2>
            <p className="lead mt-6" style={{ maxWidth: '34rem' }}>
              Zamiast opinii na dwadzieścia stron dostajesz czytelny raport: każde ryzyko oznaczam kolorem, opisuję konsekwencje i podaję konkretną rekomendację. Wiesz od razu, co jest bezpieczne, co wymaga uwagi, a czego lepiej nie podpisywać.
            </p>
            <ul className="report-legend mt-8">
              <li><span className="report-dot report-dot--risk" /> <span><strong>Czerwone</strong> — zatrzymaj się, poważne ryzyko.</span></li>
              <li><span className="report-dot report-dot--warn" /> <span><strong>Żółte</strong> — do sprawdzenia lub zabezpieczenia.</span></li>
              <li><span className="report-dot report-dot--ok" /> <span><strong>Zielone</strong> — czysto, można działać.</span></li>
            </ul>
            <div className="report-actions mt-8">
            <button className="btn btn-primary" onClick={() => lScrollToId('formularz')}>
              Opisz swoją sprawę <SvgIcon name="arrow-right" size={16} />
            </button>
              <a className="btn btn-secondary" href="/assets/przykladowy-raport-audyt-nieruchomosci.pdf" target="_blank" rel="noopener" download onClick={() => window.gtag && window.gtag('event', 'file_download', { file_name: 'przykladowy-raport-audyt-nieruchomosci.pdf' })}>
                <SvgIcon name="file-text" size={16} /> Pobierz przykładowy raport (PDF)
              </a>
            </div>
          </div>

          <div className="report-showcase-card">
            <div className="report">
              <div className="report-header">
                <div className="report-header-title">
                  <SvgIcon name="file-check" size={18} />
                  <span>Raport stanu prawnego</span>
                </div>
                <span className="tag tag-neutral">przykład poglądowy</span>
              </div>
              <div className="report-tabs" role="tablist" aria-label="Poziom ryzyka" ref={tabsRef} onKeyDown={onKey}>
                {REPORT_FINDINGS.map((x) =>
                <button
                  key={x.key}
                  role="tab"
                  id={'rtab-' + x.key}
                  aria-selected={active === x.key}
                  aria-controls="rpanel"
                  tabIndex={active === x.key ? 0 : -1}
                  className={`report-tab report-tab--${x.badge} ${active === x.key ? 'is-active' : ''}`}
                  onClick={() => setActive(x.key)}>
                  
                    <span className={`report-dot report-dot--${x.badge}`} />
                    {x.label}
                  </button>
                )}
              </div>
              <div className="report-finding report-finding--panel" id="rpanel" role="tabpanel" aria-labelledby={'rtab-' + f.key} key={f.key}>
                <span className={`finding-badge finding-badge--${f.badge}`}><LIcon name={f.icon} size={18} /></span>
                <div className="report-finding-body">
                  <div className="report-finding-top">
                    <p className="report-finding-entry">{f.entry}</p>
                    <span className={`tag ${f.tag}`}>{f.tagLabel}</span>
                  </div>
                  <p className="report-finding-rec"><strong>Rekomendacja:</strong> {f.rec}</p>
                </div>
              </div>
            </div>
            <p className="report-showcase-note">Fragment przykładowego raportu. W Twojej sprawie każdy wpis dotyczy realnych dokumentów Twojej nieruchomości.</p>
          </div>
        </div>
      </div>
    </section>);

}

/* ============================================================
   Landing intro — editorial brand statement (sits above the form)
   ============================================================ */
/* Zdjęcie Macieja jako panel sekcji (styl liberda.pl): na komputerze wypełnia połowę sekcji od jej górnej krawędzi
   do brzegu ekranu i przechodzi w granat tylko od strony tekstu; na telefonie stoi nad tekstem.
   fit="top" — naturalna wysokość, przypięte do góry sekcji (sekcja z formularzem jest wyższa niż zdjęcie). */
function SectionPhoto({ name, side, alt, fit, eager, children }) {
  return (
    <div className={`section-photo section-photo--${side}${fit === 'top' ? ' section-photo--top' : ''}`}>
      {/* AVIF (build: scripts/image-variants.py, ok. 40% wagi WebP) dla przeglądarek, które go obsługują; WebP jako zapas */}
      <picture>
        <source type="image/avif" srcSet={`/assets/maciej-muzyka-${name}-800.avif 800w, /assets/maciej-muzyka-${name}-1400.avif 1400w`} sizes="(min-width: 980px) 50vw, 100vw" />
        <img
          srcSet={`/assets/maciej-muzyka-${name}-800.webp 800w, /assets/maciej-muzyka-${name}-1400.webp 1400w`}
          sizes="(min-width: 980px) 50vw, 100vw"
          src={`/assets/maciej-muzyka-${name}-1400.webp`}
          alt={alt} width="1400" height={{ hero: 1974, telefon: 1555, smartfon: 1575, omnie: 1597 }[name]}
          loading={eager ? 'eager' : 'lazy'} fetchpriority={eager ? 'high' : undefined} decoding="async" />
      </picture>
      {children}
    </div>
  );
}

function LandingIntro({ setRoute }) {
  return (
    <section className="bg-dark landing-intro relative overflow-hidden" data-screen-label="00a Wstęp">
      <div className="orb" style={{ width: 640, height: 640, top: -240, right: -200, opacity: 'calc(0.16 * var(--ambient-on))' }} />
      <SectionPhoto name="hero" side="right" alt="adw. dr Maciej Muzyka" eager>
        <div className="photo-caption">
          <span className="photo-caption-name">adw. dr Maciej Muzyka</span>
          <span className="photo-caption-role">Adwokat · Doktor nauk prawnych</span>
        </div>
      </SectionPhoto>
      <div className="wrap relative" style={{ zIndex: 2 }}>
        <div className="landing-intro-grid">
          <div className="landing-intro-text">
            <h1 className="eyebrow on-dark landing-intro-eyebrow" style={{ marginBlock: 0 }}><span>Prawnik od nieruchomości w Lublinie<br />adwokat · doktor nauk prawnych</span></h1>
            <p className="display landing-intro-title mt-6" style={{ color: '#fff' }}>
              Nie musisz znać się na prawie,<br />
              żeby bezpiecznie<br />
              <span className="italic" style={{ color: 'var(--brand-primary-light)' }}>kupować i inwestować.</span>
            </p>
            <p className="lead landing-intro-lead">
              Od tego masz mnie.
              Sprawdzam umowy, wychwytuję ukryte ryzyka i reguluję stany prawne, zanim staną się Twoim problemem.
              Prowadzę sprawę od pierwszej oceny aż po ostateczny podpis.
              Zdalnie, prostym językiem, z ceną i terminem ustalonymi z góry.
              A zanim cokolwiek zlecisz, bezpłatnie powiem, co trzeba zrobić w Twojej sprawie, i od razu prześlę ofertę.
            </p>
            <div className="flex gap-3 mt-8" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
              <button className="btn btn-on-dark" onClick={() => lScrollToId('formularz')}>
                Opisz swoją sprawę <SvgIcon name="arrow-right" size={16} />
              </button>
              <button
                className="btn btn-secondary"
                style={{ background: 'transparent', color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}
                onClick={() => lScrollToId('obszary')}>
                
                Obszary praktyki
              </button>
            </div>
            <p className="small mt-4" style={{ color: 'var(--text-on-dark-3)' }}>
              Analiza i oferta w 24 h robocze. Do akceptacji oferty nic nie płacisz.
            </p>
          </div>

        </div>
      </div>
    </section>);

}

/* ============================================================
   Landing hero — headline + form side by side
   ============================================================ */
function LandingHero() {
  return (
    <section id="formularz" className="landing-hero relative overflow-hidden">
      <div className="orb" style={{ width: 620, height: 620, top: -260, left: -180, opacity: 'calc(0.10 * var(--ambient-on))' }} />
      <SectionPhoto name="telefon" side="left" fit="top" alt="adw. dr Maciej Muzyka podczas rozmowy telefonicznej z klientem" />
      <div className="wrap relative" style={{ zIndex: 2 }}>
        <div className="landing-hero-grid landing-hero-grid--photo">
          <div className="landing-hero-main">
          <div className="landing-hero-text">
            <span className="eyebrow">Bezpłatna wstępna analiza</span>
            <h2 className="display display--xl mt-6">
              Bezpłatnie<br />
              powiem, co<br />
              <span className="accent">trzeba zrobić.</span>
            </h2>
            <p className="lead mt-6" style={{ maxWidth: '32rem' }}>
              Kupujesz, sprzedajesz, inwestujesz albo masz spór o nieruchomość? Opisz sprawę. W ciągu 24 h roboczych odpiszę, co trzeba w niej zrobić — audyt, pismo czy sprawa sądowa — i od razu prześlę ofertę z ceną i terminem.
            </p>

            <div className="landing-hero-meta mt-8">
              <GoogleBadge />
              <ul className="trust-points">
                <li><LIcon name="shield-check" size={16} /> Tajemnica adwokacka</li>
                <li><LIcon name="map-pin" size={16} /> Lublin i cała Polska</li>
                <li><LIcon name="wallet" size={16} /> Oferta z ceną i terminem</li>
              </ul>
            </div>
          </div>

          <div className="landing-hero-form">
            <QualificationForm />
          </div>
          </div>
        </div>
      </div>
    </section>);

}

/* ============================================================
   Stats band — numbers count up from zero when scrolled into view
   ============================================================ */
function useInView(ref, threshold = 0.3) {
  const [seen, setSeen] = lUseState(false);
  lUseEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const check = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      if (r.top < vh * (1 - threshold) && r.bottom > 0) { setSeen(true); return true; }
      return false;
    };
    if (typeof IntersectionObserver === 'undefined') { setSeen(true); return; }
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { setSeen(true); obs.disconnect(); }
      });
    }, { threshold });
    obs.observe(el);
    // Fallback for wrapper scrollers where IO on the viewport may not fire:
    // check immediately, then on any scroll (capture phase catches nested scrollers).
    if (check()) { obs.disconnect(); return; }
    const onScroll = () => { if (check()) { obs.disconnect(); window.removeEventListener('scroll', onScroll, true); } };
    window.addEventListener('scroll', onScroll, { passive: true, capture: true });
    return () => { obs.disconnect(); window.removeEventListener('scroll', onScroll, true); };
  }, [seen]);
  return seen;
}

function CountUp({ value, duration = 1900, grouped = false, suffix = '', start = false }) {
  /* prerendered HTML (and crawlers) get the final number; the count-up runs only in a live browser */
  const [n, setN] = lUseState(() => window.__PRERENDER__ ? value : 0);
  lUseEffect(() => {
    if (!start || window.__PRERENDER__) return;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {setN(value);return;}
    let raf;
    const t0 = performance.now();
    const ease = (t) => 1 - Math.pow(1 - t, 3); // easeOutCubic
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      setN(Math.round(ease(p) * value));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [start, value, duration]);
  const text = grouped ? n.toLocaleString('pl-PL') : String(n);
  return <span>{text}{suffix}</span>;
}

function StatsBand() {
  const ref = lUseRef(null);
  const inView = useInView(ref);
  return (
    <section ref={ref} className="bg-dark stats-band relative overflow-hidden">
      <div className="orb" style={{ width: 460, height: 460, bottom: '-40%', right: '-8%', opacity: 'calc(0.22 * var(--ambient-on))' }} />
      <div className="wrap relative" style={{ zIndex: 2 }}>
        <div className="stats-band-grid">
          {LANDING_STATS.map((s, i) =>
          <div key={i} className="stat-cell">
              <div className="stat-num">
                <CountUp value={s.value} grouped={s.grouped} suffix={s.suffix} start={inView} />
              </div>
              <div className="stat-label">{s.l}</div>
            </div>
          )}
        </div>
      </div>
    </section>);

}

/* ============================================================
   How it works — vertical timeline, revealed on scroll
   ============================================================ */
function HowItWorks() {
  const timelineRef = lUseRef(null);
  const [fill, setFill] = lUseState(0);
  const [track, setTrack] = lUseState({ top: 0, height: 0 });
  const [visible, setVisible] = lUseState(() => HOW_STEPS.map(() => false));

  lUseEffect(() => {
    const el = timelineRef.current;
    if (!el) return;
    const steps = [...el.querySelectorAll('.how-step')];

    // line runs from the FIRST marker centre to the LAST marker centre only
    const measure = () => {
      const markers = steps.map((s) => s.querySelector('.how-step-marker'));
      if (!markers[0] || !markers[markers.length - 1]) return;
      const tTop = el.getBoundingClientRect().top;
      const first = markers[0].getBoundingClientRect();
      const last = markers[markers.length - 1].getBoundingClientRect();
      const c1 = first.top - tTop + first.height / 2;
      const cL = last.top - tTop + last.height / 2;
      setTrack({ top: c1, height: Math.max(0, cL - c1) });
    };

    let io;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const idx = steps.indexOf(e.target);
            if (idx >= 0) setVisible((v) => { if (v[idx]) return v; const n = v.slice(); n[idx] = true; return n; });
          }
        });
      }, { threshold: 0.4, rootMargin: '0px 0px -12% 0px' });
      steps.forEach((s) => io.observe(s));
    } else {
      setVisible(HOW_STEPS.map(() => true));
    }

    const onScroll = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const p = (vh * 0.5 - r.top) / (r.height || 1);
      setFill(Math.max(0, Math.min(1, p)));
    };
    const onResize = () => { measure(); onScroll(); };

    measure();
    onScroll();
    const raf = requestAnimationFrame(measure);
    const t = setTimeout(measure, 400);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      if (io) io.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(raf);
      clearTimeout(t);
    };
  }, []);

  return (
    <section className="section-py how-section">
      <div className="wrap">
        <div className="section-head">
          <span className="eyebrow">Jak to działa</span>
          <h2 className="h2 mt-4">
            Pięć kroków.<br />
            <span className="italic" style={{ color: 'var(--text-body)' }}>Bez niespodzianek.</span>
          </h2>
        </div>
        <div className="how-timeline mt-12" ref={timelineRef}>
          <div className="how-timeline-track" aria-hidden="true" style={{ top: track.top + 'px', height: track.height + 'px' }}>
            <div className="how-timeline-fill" style={{ height: (fill * 100) + '%' }} />
          </div>
          {HOW_STEPS.map((s, i) =>
          <div key={s.n} className={`how-step ${visible[i] ? 'is-visible' : ''}`} style={{ transitionDelay: (visible[i] ? Math.min(i, 1) * 80 : 0) + 'ms' }}>
              <div className="how-step-marker"><span>{s.n}</span></div>
              <div className="how-step-body">
                <h3 className="how-step-title">{s.t}</h3>
                <p className="body mt-2">{s.d}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>);

}

/* ============================================================
   Service search — replaces the „most popular” featured tiles
   ============================================================ */
function ServiceSearch({ setRoute }) {
  const [q, setQ] = lUseState('');
  const all = lUseRef(null);
  if (!all.current) {
    const out = [];
    (window.SERVICE_BLOCKS || []).forEach((b) =>
    (b.services || []).forEach((s) =>
    out.push({ slug: s.slug, title: s.title, desc: s.desc || '', icon: s.icon, blockTitle: b.title })));
    all.current = out;
  }
  const norm = (s) => (s || '').toString().toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const nq = norm(q.trim());
  const results = nq.length < 2 ? [] :
  all.current.filter((s) => norm(s.title).includes(nq) || norm(s.desc).includes(nq) || norm(s.blockTitle).includes(nq)).slice(0, 8);

  lUseEffect(() => {
    if (window.lucide) {const t = setTimeout(() => window.lucide.createIcons(), 10);return () => clearTimeout(t);}
  }, [q]);

  return (
    <div className="svc-search mt-10">
      <div className="svc-search-box">
        <LIcon name="search" size={20} />
        <input
          type="text"
          className="svc-search-input"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Szukaj usługi — np. zadatek, słupy, hipoteka, WZ…"
          aria-label="Szukaj usługi prawnej" />

        {q &&
        <button className="svc-search-clear" onClick={() => setQ('')} aria-label="Wyczyść wyszukiwanie">
            <LIcon name="x" size={18} />
          </button>}
      </div>
      {nq.length >= 2 &&
      <div className="svc-search-results">
          {results.length === 0 ?
        <div className="svc-search-empty">
              Brak dopasowań dla „{q.trim()}”.{' '}
              <button className="btn-link" onClick={() => lScrollToId('formularz')}>Opisz sprawę — wskażę kierunek</button>
            </div> :

        results.map((s) =>
        <window.NavLink key={s.slug} route="usluga" slug={s.slug} className="svc-search-item">
              <span className="svc-search-item-icon"><LIcon name={s.icon} size={18} /></span>
              <span className="svc-search-item-text">
                <span className="svc-search-item-title">{s.title}</span>
                <span className="svc-search-item-block">{s.blockTitle}</span>
              </span>
              <LIcon name="arrow-right" size={16} className="svc-search-item-arrow" />
            </window.NavLink>)}
        </div>}
    </div>);

}

/* ============================================================
   Practice areas (service search + block grid)
   ============================================================ */
function PracticeAreas({ setRoute }) {
  const { BlockCard } = window;
  return (
    <section id="obszary" className="section-py bg-light">
      <div className="wrap">
        <div className="section-head section-head--center">
          <span className="eyebrow">Usługi prawne</span>
          <h2 className="display mt-4">
            Z czym<br />
            <span className="italic" style={{ color: 'var(--text-body)' }}>mogę Ci pomóc.</span>
          </h2>
          <p className="lead mt-6">
            Od sprawdzenia nieruchomości przed zakupem, przez księgi wieczyste i warunki zabudowy, po spory i odszkodowania — wyłącznie prawo nieruchomości. Nie wiesz, gdzie pasuje Twoja sprawa? Wpisz ją poniżej albo przejrzyj obszary praktyki.
          </p>
        </div>

        <ServiceSearch setRoute={setRoute} />

        <div className="block-grid mt-12">
          {window.SERVICE_BLOCKS.map((b) =>
          <BlockCard key={b.id} block={b} route="blok" slug={b.id} setRoute={setRoute} />
          )}
          {/* 12. kafelek domyka siatkę 4 × 3: sprawa spoza 11 obszarów → formularz */}
          <button className="block-card block-card--cta" onClick={() => lScrollToId('formularz')}>
            <span className="block-card-photo" aria-hidden="true"><img src="/assets/foto-biurko-dokumenty-800.webp" alt="" width="800" height="450" loading="lazy" decoding="async" /></span>
            <span className="block-card-ic"><LIcon name="message-square-text" size={26} /></span>
            <h3 className="block-card-title">Inna sprawa z nieruchomością?</h3>
            <p className="block-card-tag">Nie wiesz, gdzie pasuje Twoja sprawa? Opisz ją — w 24 h odpiszę, co trzeba zrobić, i prześlę ofertę.</p>
            <span className="block-card-cta">
              Opisz swoją sprawę <SvgIcon name="arrow-right" size={14} />
            </span>
          </button>
        </div>
      </div>
    </section>);

}

/* ============================================================
   Poradniki na start — 10 linków do wpisów z głównych obszarów usług (linkowanie wewnętrzne)
   ============================================================ */
const HOME_GUIDES = [
  'zachowek-z-darowizny',
  'sluzebnosc-przesylu-co-to-jest',
  'droga-konieczna-jak-ustanowic',
  'zasiedzenie-nieruchomosci-po-ilu-latach',
  'jak-sprawdzic-czy-dostane-warunki-zabudowy',
  'plan-ogolny-gminy-co-to-jest',
  'co-sprawdzic-przed-zakupem-nieruchomosci',
  'eksmisja-lokatora-krok-po-kroku',
  'rekojmia-za-wady-mieszkania',
  'dzial-spadku',
];
function HomeGuides() {
  const posts = HOME_GUIDES.map((slug) => {
    const p = (window.BLOG || []).find((x) => x.slug === slug);
    if (!p) console.error('HOME_GUIDES: brak wpisu o slugu "' + slug + '"');
    return p;
  }).filter(Boolean);
  if (!posts.length) return null;
  return (
    <section className="section-py bg-light" id="poradniki">
      <div className="wrap">
        <div className="section-head section-head--center">
          <span className="eyebrow">Skarbnica wiedzy</span>
          <h2 className="h2 mt-4">Poradniki, od których warto zacząć.</h2>
        </div>
        <ul className="home-guides mt-12">
          {posts.map((p) =>
          <li key={p.slug}>
              <window.NavLink className="home-guide" route="blogpost" slug={p.slug}>
                <span className="home-guide-cat">{p.category}</span>
                <span className="home-guide-title">{p.title}</span>
                <span className="home-guide-arrow" aria-hidden="true"><SvgIcon name="arrow-right" size={16} /></span>
              </window.NavLink>
            </li>
          )}
        </ul>
        <div className="text-center mt-8">
          <window.NavLink className="btn-link" route="blog">
            Wszystkie poradniki <SvgIcon name="arrow-right" size={14} />
          </window.NavLink>
        </div>
      </div>
    </section>);

}

/* ============================================================
   Standards
   ============================================================ */
function Standards() {
  return (
    <section className="section-py">
      <div className="wrap">
        <div className="section-head section-head--center">
          <span className="eyebrow">Standardy współpracy</span>
          <h2 className="h2 mt-4">Jak ze mną pracujesz.</h2>
          <p className="lead mt-6" style={{ maxWidth: '40rem' }}>
            
          </p>
        </div>
        <div className="standards-grid mt-12">
          {STANDARDS.map((s, i) =>
          <div key={i} className="standard-cell">
              <span className="icon-tile icon-tile--info"><LIcon name={s.icon} size={22} /></span>
              <h3 className="font-bold mt-5" style={{ fontSize: '1.1875rem', color: 'var(--text-main)' }}>{s.t}</h3>
              <p className="body mt-3">{s.d}</p>
            </div>
          )}
        </div>
      </div>
    </section>);

}

/* ============================================================
   Reviews band — Google rating + testimonials reuse
   ============================================================ */
function ReviewsBand() {
  const reviews = window.TESTIMONIALS || [];
  const { count: reviewsCount } = useGoogleRating();
  /* pasek przewijający się w poziomie: lista podwójnie, druga kopia ukryta dla czytników ekranu; pauza po najechaniu */
  const card = (t, i, hidden) =>
    <figure key={(hidden ? 'b' : 'a') + i} className="card review-card review-card--strip" aria-hidden={hidden ? 'true' : undefined}>
      <div className="review-stars" aria-label={hidden ? undefined : '5 na 5 gwiazdek'}>★★★★★</div>
      <blockquote className="body review-text">„{t.text}”</blockquote>
      <figcaption className="review-meta">
        <span className="review-avatar">{t.name.charAt(0)}</span>
        <span><span className="font-bold" style={{ color: 'var(--text-main)', display: 'block' }}>{t.name}</span><span className="small">{t.role}</span></span>
      </figcaption>
    </figure>;
  return (
    <section className="bg-light reviews-band" id="opinie">
      <div className="wrap">
        <div className="reviews-band-head">
          <div>
            <span className="eyebrow">Opinie klientów</span>
            <h2 className="h2 mt-3">Co mówią klienci.</h2>
          </div>
          <GoogleBadge />
        </div>
      </div>
      <div className="reviews-marquee mt-8">
        <div className="reviews-track">
          {reviews.map((t, i) => card(t, i, false))}
          {reviews.map((t, i) => card(t, i, true))}
        </div>
      </div>
      <div className="wrap">
        <p className="small mt-6" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Wszystkie {reviewsCount} {opinieLabel(reviewsCount)} znajdziesz w <a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)', textDecoration: 'underline' }}>wizytówce Google</a>.</p>
      </div>
    </section>);

}

/* Trust pillars grid (same card/grid look as before; no stars, no names) */
function TrustPillars() {
  return (
    <div className="wrap" style={{ marginTop: '3rem' }}>
      <div className="grid" style={{ gap: 'var(--d-gap)', gridTemplateColumns: 'repeat(auto-fit, minmax(15rem, 1fr))' }}>
        {window.TRUST_PILLARS.map((p, i) =>
        <div key={i} className="card trust-pillar">
            <span className="icon-tile icon-tile--info"><LIcon name={p.icon} size={22} /></span>
            <h3 className="font-bold mt-5" style={{ fontSize: '1.1875rem', color: 'var(--text-main)' }}>{p.title}</h3>
            <p className="body mt-3">{p.text}</p>
          </div>
        )}
      </div>
      {/* Slot na przyszłość: prawdziwe, zebrane za zgodą klientów opinie (imię/inicjał · rola · treść).
          Renderują się automatycznie, gdy window.TESTIMONIALS przestanie być puste. Nie wypełniać zmyśloną treścią. */}
      {window.TESTIMONIALS && window.TESTIMONIALS.length > 0 &&
      <div className="grid grid-3" style={{ gap: 'var(--d-gap)', marginTop: 'var(--d-gap)' }}>
          {window.TESTIMONIALS.map((t, i) =>
        <div key={i} className="card">
              <p className="body" style={{ fontStyle: 'italic', color: 'var(--slate-700)', fontSize: '1.0625rem' }}>„{t.text}”</p>
              <div className="flex gap-4 items-center mt-8" style={{ paddingTop: '1.5rem', borderTop: '1px solid var(--slate-100)' }}>
                <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--tint)', color: 'var(--tint-fg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                  {t.name.charAt(0)}
                </div>
                <div>
                  <div className="font-bold" style={{ color: 'var(--text-main)' }}>{t.name}</div>
                  <div className="small">{t.role}</div>
                </div>
              </div>
            </div>
        )}
        </div>}
    </div>);

}

/* ============================================================
   Final CTA + map
   ============================================================ */
function FinalCTA() {
  return (
    <section className="section-py bg-dark relative overflow-hidden final-cta">
      <div className="orb" style={{ width: 520, height: 520, top: '10%', right: '-12%', opacity: 'calc(0.2 * var(--ambient-on))' }} />
      <SectionPhoto name="smartfon" side="left" alt="adw. dr Maciej Muzyka ze smartfonem" />
      <div className="wrap relative" style={{ zIndex: 2 }}>
        <div className="final-cta-grid">
          <div className="final-cta-text">
            <span className="eyebrow on-dark">Bezpłatnie · w 24 h</span>
            <h2 className="display mt-4" style={{ color: '#fff' }}>
              Lepiej zapytać teraz<br />
              <span style={{ color: 'var(--brand-primary-light)' }}>niż żałować po podpisie.</span>
            </h2>
            <p className="lead mt-6" style={{ color: 'var(--text-on-dark-2)' }}>
              Jeśli kupujesz, sprzedajesz albo coś Cię niepokoi w dokumentach — opisz sprawę. W ciągu 24 h roboczych odpiszę, co trzeba zrobić, i prześlę ofertę z ceną i terminem. Do jej akceptacji nic nie płacisz.
            </p>
            <div className="flex gap-3 mt-8" style={{ flexWrap: 'wrap' }}>
              <button className="btn btn-on-dark" onClick={() => lScrollToId('formularz')}>
                Opisz swoją sprawę <SvgIcon name="arrow-right" size={16} />
              </button>
              <a className="btn btn-secondary" href="mailto:maciej.muzyka@mecenasodnieruchomosci.pl" data-place="strona-glowna-zakonczenie" style={{ background: 'transparent', color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}>
                Napisz e-mail
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>);

}

function PolandMap() {
  const cities = [
  { name: 'Warszawa', role: 'spotkania', x: 575, y: 350 },
  { name: 'Lublin', role: 'siedziba', x: 700, y: 480 }];

  return (
    <div className="pl-map" role="img" aria-label="Mapa Polski — kancelaria w Lublinie (siedziba) i Warszawie (spotkania), sprawy z całej Polski">
      <svg viewBox="0 0 885 825" xmlns="http://www.w3.org/2000/svg">
        <path className="pl-map-shape" d="M60 150 L78 128 L96 150 L120 140 L175 120 L220 78 L262 62 L315 60 L360 58 L378 30 L398 24 L415 52 L400 92 L432 84 L452 60 L520 48 L565 44 L560 74 L600 72 L690 74 L762 78 L800 92 L778 100 L800 118 L842 175 L860 232 L828 258 L855 340 L822 358 L862 388 L852 460 L828 552 L858 600 L870 660 L862 690 L815 700 L800 748 L828 782 L762 742 L700 720 L648 752 L598 702 L548 718 L512 700 L470 716 L430 690 L372 704 L300 686 L250 636 L205 602 L168 572 L142 556 L122 588 L100 560 L82 578 L68 545 L46 470 L58 398 L30 350 L44 300 L12 288 L40 212 L34 178 Z" />
        {cities.map((c) =>
        <g key={c.name} className="pl-city">
            <circle className="pl-city-pulse" cx={c.x} cy={c.y} r="14" />
            <circle className="pl-city-dot" cx={c.x} cy={c.y} r="11" />
            <text className="pl-city-name" x={c.x} y={c.y + 48} textAnchor="middle">{c.name}</text>
            <text className="pl-city-role" x={c.x} y={c.y + 76} textAnchor="middle">{c.role}</text>
          </g>
        )}
      </svg>
    </div>);

}

function MapSection() {
  return (
    <section className="map-section">
      <div className="map-info">
        <span className="eyebrow">Kancelaria</span>
        <h3 className="h2 mt-4">Lublin i Warszawa —<br />sprawy z całej Polski</h3>
        <ul className="map-info-list mt-8">
          <li><LIcon name="map-pin" size={20} style={{ color: 'var(--accent)' }} /><span><span className="loc-label">Siedziba kancelarii</span>ul. Cicha 4/5<br />20-078 Lublin<br /><a href="https://maps.google.com/?cid=8576864712077445002" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)', fontWeight: 600 }}>Wizytówka w Mapach Google</a></span></li>
          <li><LIcon name="map-pin" size={20} style={{ color: 'var(--accent)' }} /><span><span className="loc-label">Spotkania osobiste — Warszawa</span>ul. Bracka 20/lok. 7A<br />00-028 Warszawa</span></li>
          <li><LIcon name="mail" size={20} style={{ color: 'var(--accent)' }} /><span style={{ wordBreak: 'break-all' }}>maciej.muzyka@mecenasodnieruchomosci.pl</span></li>
          <li><LIcon name="phone" size={20} style={{ color: 'var(--accent)' }} /><span>+48 884 784 984<br /><span className="small">Preferowany kontakt mailowy</span></span></li>
        </ul>
        <p className="small mt-6" style={{ color: 'var(--text-muted)', lineHeight: 1.6, maxWidth: '30rem' }}>
          Sprawy prowadzę zdalnie, w całej Polsce — kontakt przede wszystkim mailowo. Gdy sprawa wymaga osobistego spotkania, mam do dyspozycji lokal w Warszawie.
        </p>
      </div>
      <div className="map-embed map-embed--dual">
        <div className="map-embed-item">
          <div className="map-embed-label"><LIcon name="map-pin" size={16} /> Lublin — siedziba <span>ul. Cicha 4/5</span></div>
          <iframe
            title="Mapa — Lublin, ul. Cicha 4/5"
            src="https://www.google.com/maps?q=ul.+Cicha+4,+20-078+Lublin&output=embed"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade" />
          
        </div>
        <div className="map-embed-item">
          <div className="map-embed-label"><LIcon name="map-pin" size={16} /> Warszawa — spotkania <span>ul. Bracka 20/7A</span></div>
          <iframe
            title="Mapa — Warszawa, ul. Bracka 20"
            src="https://www.google.com/maps?q=ul.+Bracka+20,+00-028+Warszawa&output=embed"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade" />
          
        </div>
      </div>
    </section>);

}

/* ============================================================
   „Prawnik nieruchomości w Lublinie” (plan SEO 2.8, 18.11.2026): sekcja lokalna strony głównej zamiast osobnej
   strony /prawnik-nieruchomosci-lublin (strona główna ma już ten tytuł i H1, osobna strona konkurowałaby z nią).
   Fakty tylko z treści strony: bloki „W Lublinie” usług, /o-mnie, stopka, /faq. FAQ trafia też do JSON-LD
   strony głównej (app.jsx, buildJsonLd 'landing'), więc odpowiedzi to zwykły tekst.
   ============================================================ */
const LUBLIN_PLACES = [
  { b: 'Sąd Rejonowy Lublin-Wschód w Lublinie z siedzibą w Świdniku', t: 'wschodnia część Lublina, Świdnik oraz m.in. gminy Głusk, Niemce, Wólka i Łęczna. Jego V Wydział prowadzi księgi wieczyste dla tej części miasta i Świdnika.' },
  { b: 'Sąd Rejonowy Lublin-Zachód w Lublinie', t: 'pozostała część miasta oraz gminy Jastków i Konopnica.' },
  { b: 'Sąd Okręgowy w Lublinie', t: 'apelacje od wyroków sądów rejonowych i sprawy o ponad 100 000 zł, np. o zachowek albo o wynagrodzenie za słupy na działce. Od jego wyroków apelację rozpoznaje Sąd Apelacyjny w Lublinie.' },
  { b: 'Wojewódzki Sąd Administracyjny w Lublinie', t: 'skargi na decyzje SKO w Lublinie, np. w sprawie warunków zabudowy, i na uchwały gmin z województwa lubelskiego, w tym na plan ogólny.' },
  { b: 'Urząd Miasta Lublin i SKO w Lublinie', t: 'wnioski o warunki zabudowy (decyzję wydaje Prezydent Miasta Lublin), wypis i wyrys z planu miejscowego, odwołania od decyzji.' },
  { b: 'KOWR, Oddział Terenowy w Lublinie', t: 'wnioski o zgodę na nabycie ziemi rolnej; w Białej Podlaskiej działa jego sekcja zamiejscowa.' },
  { b: 'PGE Dystrybucja S.A. (siedziba w Lublinie)', t: 'wezwania o wynagrodzenie za słupy i linie na działce. Najpierw ustalam z dokumentów, czyje są urządzenia.' },
];
/* 10 usług: najwięcej wyświetleń w GSC (3 mies. do 18.11.2026) plus WZ i słupy, które mają blok „W Lublinie” */
const LUBLIN_SERVICES = ['audyt-stanu-prawnego-nieruchomosci', 'plan-ogolny', 'warunki-zabudowy', 'skarga-na-plan-miejscowy',
  'odszkodowanie-sluzebnosc-przesylu', 'droga-konieczna', 'eksmisja', 'uzytkowanie-wieczyste', 'zgoda-kowr', 'status-rolnika'];
const LUBLIN_GUIDES = ['plan-ogolny-lublin-i-gminy-wokol', 'warunki-zabudowy-2026-lublin', 'warunki-zabudowy-od-2027',
  'wezwanie-operatora-do-zaplaty-za-slupy-wzor', 'szerokosc-drogi-koniecznej', 'warunki-zabudowy-ile-wazne'];
const LUBLIN_FAQ = [
  { q: 'Czy prowadzisz sprawy z gmin wokół Lublina?', a: 'Tak, także ze Świdnika i gmin pod Lublinem. Najpierw ustalam właściwy sąd, bo nie każda gmina w okolicy podlega sądom lubelskim: Bełżyce i Wojciechów należą do Sądu Rejonowego w Opolu Lubelskim, Niedrzwica Duża i Borzechów do Sądu Rejonowego w Kraśniku, a Garbów do Sądu Rejonowego w Puławach. Na oględziny działki przez sąd i biegłego przyjeżdżam osobiście.' },
  { q: 'Który sąd w Lublinie rozpozna sprawę o moją nieruchomość?', a: 'To zależy od rodzaju sprawy i położenia nieruchomości. Zasiedzenie, drogę konieczną czy służebność przesyłu rozpoznaje sąd rejonowy położenia działki: Lublin-Wschód z siedzibą w Świdniku albo Lublin-Zachód, każdy dla swojej części miasta. Przy pozwie o ponad 100 000 zł, np. o wynagrodzenie za słupy na działce w Lublinie, pierwszą instancją jest Sąd Okręgowy w Lublinie. Właściwy sąd ustalam przed złożeniem pisma.' },
  { q: 'Szukam radcy prawnego od nieruchomości w Lublinie. Czy adwokat poprowadzi taką sprawę?', a: 'Tak. W sprawach o nieruchomości adwokat i radca prawny tak samo mogą reprezentować klienta przed sądami i urzędami, a różni ich samorząd zawodowy, do którego należą. Jestem adwokatem Lubelskiej Izby Adwokackiej (wpis nr LUB/ADW/1702).' },
  { q: 'Nie mieszkam w Lublinie. Czy poprowadzisz moją sprawę zdalnie?', a: 'Tak. Sprawy klientów spoza Lublina prowadzę zdalnie, w całej Polsce: kontakt i dokumenty wymieniamy przede wszystkim mailowo. Gdy Twoja sprawa toczy się w Lublinie, na rozprawach jestem jako Twój pełnomocnik.' },
  { q: 'Jak szybko odpowiadasz na opis sprawy z formularza?', a: 'W ciągu 24 h roboczych. Odpisuję, co trzeba w sprawie zrobić, np. audyt, pismo albo sprawa sądowa, i od razu wysyłam ofertę z ceną i terminem. Do akceptacji oferty nic nie płacisz. Wstępna analiza nie jest opinią prawną ani pełnym sprawdzeniem dokumentów.' },
  { q: 'Czy możemy spotkać się w kancelarii w Lublinie?', a: 'Tak, gdy sprawa wymaga spotkania. Na co dzień kontakt prowadzę przede wszystkim mailowo, a spotykamy się w kancelarii przy ul. Cichej 4/5 w Lublinie albo w Warszawie przy ul. Brackiej 20/7A.' },
];
function LublinSection() {
  const NL = window.NavLink, FAQAccordion = window.FAQAccordion;
  const services = LUBLIN_SERVICES.map((slug) => {
    const s = window.getService(slug);
    if (!s) console.error('LUBLIN_SERVICES: brak usługi o slugu "' + slug + '"');
    return s;
  }).filter(Boolean);
  const guides = LUBLIN_GUIDES.map((slug) => {
    const p = (window.BLOG || []).find((x) => x.slug === slug);
    if (!p) console.error('LUBLIN_GUIDES: brak wpisu o slugu "' + slug + '"');
    return p;
  }).filter(Boolean);
  return (
    <section className="section-py lublin-section" id="lublin" aria-labelledby="lublin-h2">
      <div className="wrap">
        <div className="section-head section-head--center">
          <span className="eyebrow">W Lublinie i okolicy</span>
          <h2 className="h2 mt-4" id="lublin-h2">Prawnik nieruchomości w Lublinie: sądy, urzędy i sprawy z regionu.</h2>
          <p className="lead mt-6">
            Kancelarię prowadzę w Lublinie, przy ul. Cichej 4/5, i zajmuję się wyłącznie prawem nieruchomości. Sprawy z Lublina i gmin wokół miasta prowadzę w lubelskich sądach i urzędach wymienionych niżej. Klientów z reszty Polski obsługuję zdalnie.
          </p>
        </div>

        <div className="lublin-grid">
          <div>
            <h3 className="lublin-h3">Gdzie prowadzę sprawy</h3>
            <ul className="check-list mt-6">
              {LUBLIN_PLACES.map((it, i) =>
              <li key={i}><LIcon name="map-pin" size={18} style={{ color: 'var(--accent)' }} /><span><strong style={{ color: 'var(--text-main)' }}>{it.b}</strong>: {it.t}</span></li>
              )}
            </ul>
          </div>
          <div>
            <h3 className="lublin-h3">Najczęstsze sprawy z Lublina i okolicy</h3>
            <ul className="lublin-links mt-6">
              {services.map((s) =>
              <li key={s.slug}><NL route="usluga" slug={s.slug}><span>{s.title}</span><SvgIcon name="arrow-right" size={14} /></NL></li>
              )}
            </ul>
            <div className="lublin-nap mt-8">
              <p className="font-bold" style={{ color: 'var(--text-main)' }}>Kancelaria Nieruchomości adw. dr Maciej Muzyka</p>
              <p className="small">Mecenas od Nieruchomości</p>
              <p className="mt-3">ul. Cicha 4/5, 20-078 Lublin</p>
              <p><a href="tel:+48884784984">+48 884 784 984</a></p>
              <p><a href="mailto:maciej.muzyka@mecenasodnieruchomosci.pl" style={{ wordBreak: 'break-all' }}>maciej.muzyka@mecenasodnieruchomosci.pl</a></p>
              <p className="mt-3"><a href="https://maps.google.com/?cid=8576864712077445002" target="_blank" rel="noopener noreferrer">Wizytówka w Mapach Google</a></p>
            </div>
          </div>
        </div>

        {guides.length > 0 &&
        <div className="lublin-block">
            <h3 className="lublin-h3 text-center">Poradniki dla mieszkańców Lublina i okolic</h3>
            <ul className="home-guides mt-8">
              {guides.map((p) =>
            <li key={p.slug}>
                  <NL className="home-guide" route="blogpost" slug={p.slug}>
                    <span className="home-guide-cat">{p.category}</span>
                    <span className="home-guide-title">{p.title}</span>
                    <span className="home-guide-arrow" aria-hidden="true"><SvgIcon name="arrow-right" size={16} /></span>
                  </NL>
                </li>
            )}
            </ul>
          </div>
        }

        <div className="lublin-block lublin-faq">
          <h3 className="lublin-h3 text-center">Pytania o współpracę w Lublinie i okolicy</h3>
          {FAQAccordion && <FAQAccordion items={LUBLIN_FAQ} />}
        </div>
      </div>
    </section>);

}

/* ============================================================
   LandingPage — assembles everything
   ============================================================ */
function LandingPage({ setRoute }) {
  return (
    <main id="main-content" data-screen-label="00 Landing">
      <LandingIntro setRoute={setRoute} />
      <LandingHero />
      <StatsBand />
      <HowItWorks />
      <PracticeAreas setRoute={setRoute} />
      <LAboutBlock />
      <HomeGuides />
      <Standards />
      <ReviewsBand />
      <LublinSection />
      <FinalCTA />
      <MobileCTABar />
    </main>);

}

Object.assign(window, { SectionPhoto, LandingPage, LUBLIN_FAQ, QualificationForm, GoogleBadge, ReportShowcase, MapSection, MobileCTABar, lScrollToId, ReviewsBand, FinalCTA });
