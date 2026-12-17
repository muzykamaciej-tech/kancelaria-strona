/* tools.jsx — narzędzia leadowe: kalkulator wynagrodzenia za urządzenia przesyłowe
   i zapis na powiadomienie o planie ogólnym. Ładowane po service-pages.jsx, przed app.jsx. */
const { useState: tUseState } = React;
const TIcon = (props) => { const I = window.Icon; return I ? <I {...props} /> : null; };
/* Ten sam formularz Formspree co „Opisz swoją sprawę”. Dla alertów można podać osobny endpoint. */
const TOOLS_ENDPOINT = 'https://formspree.io/f/xjgqoaae';
const TOOLS_EMAIL = 'maciej.muzyka@mecenasodnieruchomosci.pl';

/* ============================================================
   Kalkulator — założenia metodyczne (uproszczone, jak w operatach)
   Współczynniki k: § 32 ust. 6 rozporządzenia MRiT z 5.09.2023 w sprawie wyceny nieruchomości (Dz.U. 2023 poz. 1832):
   podziemne ≤ 0,3, nadziemne ≤ 0,5, naziemne 1; wyższe tylko w szczególnych przypadkach (ust. 7). Zmiana 19.11.2026.
   ============================================================ */
const CALC_DEVICES = [
  { id: 'slup-nn', label: 'Słup lub linia niskiego napięcia (do 1 kV)', width: 4, k: [0.3, 0.5] },
  { id: 'slup-sn', label: 'Słup lub linia średniego napięcia (15–30 kV)', width: 7, k: [0.3, 0.5] },
  { id: 'linia-wn', label: 'Linia wysokiego napięcia (110 kV i więcej)', width: 20, k: [0.4, 0.5] },
  { id: 'gazociag', label: 'Gazociąg', width: 6, k: [0.2, 0.3] },
  { id: 'wodkan', label: 'Wodociąg, kanalizacja, ciepłociąg', width: 4, k: [0.2, 0.3] },
  { id: 'trafo', label: 'Stacja transformatorowa', area: 120, k: [1.0, 1.0] },
];
const CALC_LAND = [
  { id: 'budowlana', label: 'Budowlana / mieszkaniowa', price: 250 },
  { id: 'rolna', label: 'Rolna', price: 15 },
  { id: 'inna', label: 'Rekreacyjna, leśna, inna', price: 60 },
];
const CALC_RATE = 0.05; /* roczny udział w wartości pasa przy bezumownym korzystaniu */

/* Przykłady pod kalkulatorem: liczy je calcCompute, więc zawsze zgadzają się z narzędziem */
const CALC_EXAMPLES = [
  { name: 'Linia niskiego napięcia, działka budowlana', device: 'slup-nn', land: 'budowlana', length: 30, price: 200 },
  { name: 'Linia 15 kV, działka budowlana', device: 'slup-sn', land: 'budowlana', length: 40, price: 150 },
  { name: 'Linia 15 kV, pole', device: 'slup-sn', land: 'rolna', length: 100, price: 8 },
  { name: 'Linia 110 kV, pole', device: 'linia-wn', land: 'rolna', length: 150, price: 8 },
  { name: 'Gazociąg, działka budowlana', device: 'gazociag', land: 'budowlana', length: 40, price: 200 },
  { name: 'Wodociąg, działka budowlana', device: 'wodkan', land: 'budowlana', length: 25, price: 200 },
];
const CALC_FAQ = [
  { q: 'Ile wynosi odszkodowanie za słup energetyczny na działce?', a: 'Nie ma jednej stawki za słup. Kwota zależy od powierzchni pasa, wartości 1 m² gruntu i współczynnika korzystania (do 0,5 przy linii nad działką). Ta sama linia daje kilkanaście lub kilkadziesiąt razy więcej na działce budowlanej niż na polu.' },
  { q: 'Za ile lat wstecz mogę żądać zapłaty?', a: 'Co do zasady za 6 lat, a gdy roszczenie wiąże się z Twoją działalnością gospodarczą, za 3 lata (art. 118 k.c.). Termin kończy się 31 grudnia. Dotyczy to wynagrodzenia za korzystanie bez umowy, a nie zapłaty za ustanowienie służebności na przyszłość.' },
  { q: 'Czy ten kalkulator liczy też gazociąg i wodociąg?', a: 'Tak. Wybierz gazociąg albo wodociąg, kanalizację i ciepłociąg. Dla urządzeń w ziemi współczynnik jest niższy, do 0,3, a szerokość pasa kalkulator przyjmuje typową: 6 m dla gazociągu i 4 m dla pozostałych rur.' },
  { q: 'Czy mogę wpisać wynik z kalkulatora do wezwania?', a: 'Możesz potraktować go jako punkt wyjścia, ale podstaw prawdziwą długość, szerokość pasa i cenę gruntu z Twojej okolicy. Kwotę do umowy albo do sądu potwierdza operat rzeczoznawcy lub opinia biegłego.' },
];

function calcRound(v) { if (v < 1000) return Math.round(v / 50) * 50; if (v < 20000) return Math.round(v / 100) * 100; return Math.round(v / 500) * 500; }
function calcFmt(v) { return calcRound(v).toLocaleString('pl-PL') + ' zł'; }
function calcRange(a, b) { return calcRound(a) === calcRound(b) ? calcFmt(a) : calcFmt(a) + ' – ' + calcFmt(b); }
function calcCompute({ device, land, length, price, years, hasTitle }) {
  const d = CALC_DEVICES.find((x) => x.id === device);
  const l = CALC_LAND.find((x) => x.id === land);
  const area = d.area || Math.max(0, length) * d.width;
  const p = price > 0 ? price : l.price;
  const base = area * p;
  const serv = [base * d.k[0], base * d.k[1]];
  const y = Math.min(6, Math.max(0, years)); /* przedawnienie co do zasady 6 lat (art. 118 k.c.), weryfikacja LEX 2.10.2026 */
  const back = hasTitle ? [0, 0] : [base * d.k[0] * CALC_RATE * y, base * d.k[1] * CALC_RATE * y];
  return { device: d, land: l, area, price: p, serv, back, total: [serv[0] + back[0], serv[1] + back[1]], years: y, hasTitle };
}

function CalcResult({ r, setRoute }) {
  return (
    <div className="card calc-result anim-fade-up">
      <span className="eyebrow">Orientacyjny wynik</span>
      <div className="calc-total mt-4">
        <span className="calc-total-label">Łącznie możesz żądać około</span>
        <span className="calc-total-num">{calcRange(r.total[0], r.total[1])}</span>
      </div>
      <dl className="calc-rows mt-6">
        <div><dt>Służebność przesyłu — jednorazowo, na przyszłość</dt><dd>{calcRange(r.serv[0], r.serv[1])}</dd></div>
        <div><dt>Bezumowne korzystanie — {r.years} {r.years === 1 ? 'rok' : r.years < 5 ? 'lata' : 'lat'} wstecz</dt><dd>{r.hasTitle ? 'zwykle nie przysługuje' : calcRange(r.back[0], r.back[1])}</dd></div>
      </dl>
      {r.hasTitle && <p className="small calc-note mt-4">Skoro służebność jest już wpisana w księdze, kluczowe jest, czy była odpłatna i czy obejmuje faktyczny pas zajęty przez urządzenia. To sprawdzam w dokumentach — bywa, że wpis jest bez wynagrodzenia albo dotyczy innego przebiegu.</p>}
      <details className="calc-assume mt-6">
        <summary>Przyjęte założenia</summary>
        <ul>
          <li>Pas służebności: {r.device.area ? `${r.area} m² (typowa powierzchnia stacji z dojazdem)` : `${r.area.toLocaleString('pl-PL')} m² — długość × ${r.device.width} m typowej szerokości strefy`}.</li>
          <li>Wartość gruntu: {r.price.toLocaleString('pl-PL')} zł/m² ({r.land.label.toLowerCase()}).</li>
          <li>Współczynnik korzystania z pasa: {r.device.k[0] === r.device.k[1] ? r.device.k[0] : `${r.device.k[0]}–${r.device.k[1]}`} — w granicach z § 32 ust. 6 rozporządzenia o wycenie nieruchomości (urządzenia podziemne do 0,3, nadziemne do 0,5, naziemne 1). Wyższy współczynnik biegły może przyjąć tylko w szczególnych przypadkach (§ 32 ust. 7).</li>
          <li>Bezumowne korzystanie: przyjęte założenie ok. {Math.round(CALC_RATE * 100)}% wartości pasa rocznie (szacunek, nie norma prawna; w sprawie liczy to biegły), z uwzględnieniem współczynnika, co do zasady maks. 6 lat wstecz (art. 118 k.c.; przy roszczeniu związanym z działalnością gospodarczą może to być 3 lata).</li>
        </ul>
      </details>
      <p className="small calc-disclaimer mt-6">To orientacyjny przedział oparty na metodach stosowanych przez rzeczoznawców. Nie jest wyceną ani poradą prawną — ostateczna kwota zależy od operatu, stanu prawnego urządzeń (umowa, decyzja, zasiedzenie) i lokalnych cen. Wynik może różnić się w obie strony.</p>
      <button className="btn btn-primary mt-6" style={{ width: '100%' }} onClick={() => window.spScrollToForm && window.spScrollToForm()}>
        Bezpłatna wstępna analiza i oferta w 24 h <TIcon name="arrow-right" size={16} />
      </button>
      <window.NavLink route="blogpost" slug="sluzebnosc-przesylu-jak-obliczyc-wynagrodzenie" className="btn-link mt-4" style={{ display: 'inline-flex', width: '100%', justifyContent: 'center' }}>
        Jak liczą to rzeczoznawcy — artykuł <TIcon name="arrow-right" size={14} />
      </window.NavLink>
    </div>
  );
}

function KalkulatorSlupyPage({ setRoute }) {
  const [f, setF] = tUseState({ device: 'slup-sn', land: 'budowlana', length: '', price: '', years: '6', hasTitle: 'no' });
  const [res, setRes] = tUseState(null);
  const [err, setErr] = tUseState('');
  const Breadcrumb = window.Breadcrumb, Band = window.CaseFormBand, Strip = window.ServiceTrustStrip;
  const dev = CALC_DEVICES.find((x) => x.id === f.device);
  const land = CALC_LAND.find((x) => x.id === f.land);
  const up = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setErr(''); };
  function compute(e) {
    e.preventDefault();
    if (!dev.area && !(Number(f.length) > 0)) { setErr('Podaj długość urządzenia na działce w metrach.'); return; }
    const r = calcCompute({ device: f.device, land: f.land, length: Number(f.length) || 0, price: Number(f.price) || 0, years: Number(f.years) || 0, hasTitle: f.hasTitle === 'yes' });
    setRes(r);
    if (window.gtag) window.gtag('event', 'calculator_used', { device: f.device, land: f.land, total_high: Math.round(r.total[1]) });
  }
  return (
    <main id="main-content" data-screen-label="Kalkulator — słupy na działce">
      <section className="bg-light" style={{ paddingBlock: '3rem 4rem', borderBottom: '1px solid var(--slate-100)' }}>
        <div className="wrap">
          {Breadcrumb && <Breadcrumb trail={[
            { label: 'Start', route: 'landing' },
            { label: 'Służebności i odszkodowania', route: 'blok', slug: 'sluzebnosci-odszkodowania' },
            { label: 'Kalkulator' },
          ]} />}
          <div className="mt-8 section-head--center" style={{ maxWidth: '46rem', marginInline: 'auto' }}>
            <span className="eyebrow">Kalkulator</span>
            <h1 className="display mt-4">Kalkulator odszkodowania za słupy, linie i rury na działce</h1>
            <p className="lead mt-6">Podaj rodzaj urządzenia, jego długość i rodzaj działki. W kilka sekund zobaczysz orientacyjny przedział: ile za służebność przesyłu na przyszłość i ile za lata bez umowy. Bez podawania danych osobowych.</p>
          </div>
        </div>
      </section>

      <section className="section-py">
        <div className="wrap calc-grid">
          <form className="card calc-form" onSubmit={compute} noValidate>
            <label className="calc-field">
              <span className="input-label">Co stoi lub biegnie przez działkę?</span>
              <select className="input" value={f.device} onChange={up('device')}>
                {CALC_DEVICES.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
              </select>
            </label>
            {!dev.area &&
            <label className="calc-field">
              <span className="input-label">Długość urządzenia na działce (m)</span>
              <input className={`input ${err ? 'input-error' : ''}`} type="number" min="1" step="1" inputMode="numeric" value={f.length} onChange={up('length')} placeholder="np. 60" />
              {err ? <span className="input-err">{err}</span> : <span className="calc-hint">Od granicy do granicy. Zmierz na geoportalu albo oszacuj — wynik i tak jest przedziałem. Przyjmę typową szerokość strefy: {dev.width} m.</span>}
            </label>}
            <div className="calc-field">
              <span className="input-label">Rodzaj działki</span>
              <div className="calc-seg" role="radiogroup" aria-label="Rodzaj działki">
                {CALC_LAND.map((l) =>
                <label key={l.id} className={f.land === l.id ? 'is-on' : ''}>
                  <input type="radio" name="calc-land" checked={f.land === l.id} onChange={() => { setF({ ...f, land: l.id }); }} />{l.label}
                </label>)}
              </div>
            </div>
            <div className="calc-two calc-field">
              <label>
                <span className="input-label">Wartość 1 m² gruntu (zł) <span className="qual-opt">(opcjonalnie)</span></span>
                <input className="input" type="number" min="1" step="1" inputMode="numeric" value={f.price} onChange={up('price')} placeholder={`np. ${land.price}`} />
                <span className="calc-hint">Nie znasz? Przyjmę typową wartość dla tego rodzaju gruntu.</span>
              </label>
              <label>
                <span className="input-label">Od ilu lat bez umowy?</span>
                <select className="input" value={f.years} onChange={up('years')}>
                  {[1, 2, 3, 4, 5, 6].map((y) => <option key={y} value={String(y)}>{y === 6 ? '6 lat i więcej' : y === 1 ? '1 rok' : y < 5 ? `${y} lata` : `${y} lat`}</option>)}
                </select>
                <span className="calc-hint">Co do zasady roszczenie obejmuje maks. 6 lat wstecz (art. 118 k.c.).</span>
              </label>
            </div>
            <div className="calc-field">
              <span className="input-label">Czy firma ma wpisaną służebność w księdze wieczystej?</span>
              <div className="calc-seg" role="radiogroup" aria-label="Wpis w księdze wieczystej">
                <label className={f.hasTitle === 'no' ? 'is-on' : ''}><input type="radio" name="calc-title" checked={f.hasTitle === 'no'} onChange={() => setF({ ...f, hasTitle: 'no' })} />Nie albo nie wiem</label>
                <label className={f.hasTitle === 'yes' ? 'is-on' : ''}><input type="radio" name="calc-title" checked={f.hasTitle === 'yes'} onChange={() => setF({ ...f, hasTitle: 'yes' })} />Tak, jest wpis</label>
              </div>
            </div>
            <button type="submit" className="btn btn-primary mt-8" style={{ width: '100%' }}>
              Policz orientacyjną kwotę <TIcon name="calculator" size={16} />
            </button>
          </form>
          <div className="calc-result-col">
            {res ? <CalcResult r={res} setRoute={setRoute} /> :
            <div className="calc-empty">
              <span className="icon-tile icon-tile--info"><TIcon name="calculator" size={22} /></span>
              <p className="body">Wynik pojawi się tutaj. Wypełnij trzy pola po lewej — reszta jest opcjonalna.</p>
            </div>}
          </div>
        </div>
      </section>

      <section className="section-py bg-light">
        <div className="wrap">
          <div className="section-head--center">
            <span className="eyebrow">Jak to liczę</span>
            <h2 className="h2 mt-4">Trzy liczby, które decydują o kwocie.</h2>
          </div>
          <div className="calc-how mt-10">
            <div className="card"><span className="kicker-num">1</span><h3 className="font-bold mt-3" style={{ color: 'var(--text-main)' }}>Pas i jego wartość</h3><p className="body mt-2">Powierzchnia pasa potrzebnego firmie do korzystania z urządzenia razy wartość 1 m² Twojego gruntu. Działka budowlana to inna liga niż rolna.</p></div>
            <div className="card"><span className="kicker-num">2</span><h3 className="font-bold mt-3" style={{ color: 'var(--text-main)' }}>Współczynnik współkorzystania</h3><p className="body mt-2">Określa, jak bardzo urządzenie ogranicza Ciebie. Rozporządzenie o wycenie nieruchomości (§ 32 ust. 6) podaje: do 0,3 dla urządzeń podziemnych (np. gazociąg), do 0,5 dla nadziemnych (słupy, linie) i 1 dla naziemnych (np. stacja).</p></div>
            <div className="card"><span className="kicker-num">3</span><h3 className="font-bold mt-3" style={{ color: 'var(--text-main)' }}>Lata bez umowy</h3><p className="body mt-2">Za każdy rok bez tytułu prawnego należy się wynagrodzenie za bezumowne korzystanie, co do zasady do 6 lat wstecz (art. 118 k.c.). Firma, która twierdzi, że zasiedziała służebność, musi to udowodnić (art. 6 k.c.).</p></div>
          </div>
        </div>
      </section>

      <section className="section-py">
        <div className="wrap" style={{ maxWidth: '58rem' }}>
          <div className="section-head--center">
            <span className="eyebrow">Przykłady</span>
            <h2 className="h2 mt-4">Ile wychodzi za słupy, linię i gazociąg? Przykładowe wyniki.</h2>
            <p className="body mt-4">Przykłady są wymyślone i policzone tym samym kalkulatorem. Pokazują, jak mocno kwota zależy od rodzaju działki.</p>
          </div>
          <div className="prose prose-article mt-8" style={{ maxWidth: 'none' }}>
            <div className="prose-table-wrap">
              <table className="prose-table">
                <thead><tr><th scope="col">Urządzenie i działka</th><th scope="col">Pas i cena 1 m²</th><th scope="col">Służebność, jednorazowo</th><th scope="col">6 lat bez umowy</th></tr></thead>
                <tbody>{CALC_EXAMPLES.map((x) => { const r = calcCompute(Object.assign({ years: 6, hasTitle: false }, x)); return (
                  <tr key={x.name}><th scope="row">{x.name}</th><td>{x.length} m × {r.device.width} m = {r.area.toLocaleString('pl-PL')} m², po {r.price} zł</td><td>{calcRange(r.serv[0], r.serv[1])}</td><td>{calcRange(r.back[0], r.back[1])}</td></tr>); })}</tbody>
              </table>
            </div>
          </div>
          <p className="body mt-6">Wzór, szerokości pasa i kolejne przykłady opisuję w poradniku <window.NavLink route="blogpost" slug="sluzebnosc-przesylu-jak-obliczyc-wynagrodzenie">o obliczaniu wynagrodzenia za służebność przesyłu</window.NavLink>. Gotowe pismo do firmy znajdziesz w tekście <window.NavLink route="blogpost" slug="wezwanie-operatora-do-zaplaty-za-slupy-wzor">ze wzorem wezwania za słupy</window.NavLink>.</p>
        </div>
      </section>

      <section className="section-py bg-light">
        <div className="wrap" style={{ maxWidth: '52rem' }}>
          <div className="section-head--center">
            <span className="eyebrow">Najczęstsze pytania</span>
            <h2 className="h2 mt-4">Zanim wyślesz pismo do firmy.</h2>
          </div>
          <div className="mt-8">{window.FAQAccordion && <window.FAQAccordion items={CALC_FAQ} startOpen={0} />}</div>
        </div>
      </section>

      {Band && <Band eyebrow="Bezpłatna analiza" heading="Kalkulator pokazuje przedział. Ja powiem, co zrobić, żeby odzyskać pieniądze." lead="Prześlij zdjęcia urządzeń, numer działki i pisma od firmy przesyłowej, jeśli je masz. W ciągu 24 h roboczych odpiszę, co trzeba zrobić, żeby dochodzić zapłaty, i prześlę ofertę z ceną." />}
      {Strip && <Strip />}
    </main>
  );
}

/* Kafelek prowadzący do kalkulatora — filar i usługi „służebności”, wpisy o przesyle */
function KalkulatorTeaser({ setRoute }) {
  return (
    <section className="section-py">
      <div className="wrap">
        <div className="tool-teaser">
          <span className="tool-teaser-ic"><TIcon name="calculator" size={28} /></span>
          <div>
            <span className="eyebrow">Kalkulator</span>
            <h2 className="h2 mt-3" style={{ fontSize: 'clamp(1.4rem, 1rem + 1.4vw, 2rem)' }}>Ile należy Ci się za słupy i rury na działce?</h2>
            <p className="body mt-3">Rodzaj urządzenia, długość, rodzaj działki — w kilka sekund orientacyjny przedział wynagrodzenia za służebność i za lata bez umowy.</p>
          </div>
          <window.NavLink route="kalkulator" className="btn btn-primary">Policz kwotę <TIcon name="arrow-right" size={16} /></window.NavLink>
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   Powiadomienie o planie ogólnym w gminie
   ============================================================ */
function PlanAlertBand() {
  const [s, setS] = tUseState({ gmina: '', email: '', dzialka: '', hp: '' });
  const [status, setStatus] = tUseState('idle');
  const [err, setErr] = tUseState({});
  const up = (k) => (e) => { setS({ ...s, [k]: e.target.value }); setErr({}); };
  async function submit(e) {
    e.preventDefault();
    if (s.hp) { setStatus('sent'); return; }
    const er = {};
    if (!s.gmina.trim()) er.gmina = 'Podaj gminę, w której leży działka.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.email)) er.email = 'Adres e-mail wydaje się błędny.';
    if (Object.keys(er).length) { setErr(er); return; }
    setStatus('sending');
    try {
      const fd = new FormData();
      fd.append('Typ zgłoszenia', 'Powiadomienie o planie ogólnym');
      fd.append('Gmina', s.gmina.trim());
      fd.append('email', s.email.trim());
      fd.append('Numer działki', s.dzialka.trim() || '—');
      fd.append('Strona', location.href);
      fd.append('_subject', 'Alert plan ogólny: ' + s.gmina.trim() + ' — ' + s.email.trim());
      let r, okBody = true;
      if (window.APPS_SCRIPT_URL) {
        const fields = {}; for (const [k, v] of fd.entries()) if (k !== '_subject') fields[k] = v;
        r = await fetch(window.APPS_SCRIPT_URL, { method: 'POST', body: JSON.stringify({ subject: fd.get('_subject'), fields, files: [] }), headers: { 'Content-Type': 'text/plain;charset=utf-8' } });
        okBody = !!(await r.json().catch(() => ({}))).ok;
      } else r = await fetch(TOOLS_ENDPOINT, { method: 'POST', body: fd, headers: { Accept: 'application/json' } });
      if (r.ok && okBody) { setStatus('sent'); if (window.gtag) window.gtag('event', 'plan_alert_signup', { gmina: s.gmina.trim() }); } else setStatus('error');
    } catch (e2) { setStatus('error'); }
  }
  const mailto = `mailto:${TOOLS_EMAIL}?subject=${encodeURIComponent('Powiadomienie o planie ogólnym — gmina ' + s.gmina)}`;
  return (
    <section className="section-py bg-dark relative overflow-hidden" id="plan-alert">
      <div className="orb" style={{ width: 480, height: 480, top: '-30%', right: '-10%', opacity: 'calc(0.2 * var(--ambient-on))' }} />
      <div className="wrap plan-alert">
        <div>
          <span className="eyebrow on-dark">Plan ogólny w Twojej gminie</span>
          <h2 className="h2 mt-4" style={{ color: '#fff' }}>Powiadomię Cię, gdy Twoja gmina rozpocznie konsultacje projektu planu ogólnego.</h2>
          <p className="lead mt-6" style={{ color: 'var(--text-on-dark-2)' }}>Od 1 września 2026 r. o możliwości zabudowy działki przesądza plan ogólny. Uwagi do projektu można składać tylko w krótkim oknie, w czasie konsultacji społecznych — kto je przegapi, traci wpływ. Podaj gminę i e-mail: gdy pojawi się projekt albo zbliży się termin uwag, dostaniesz krótką wiadomość, co to znaczy dla Twojej działki i co zrobić.</p>
        </div>
        <div className="plan-alert-form">
          {status === 'sent' ?
          <div className="plan-alert-done">
            <span className="icon-tile icon-tile--info"><TIcon name="bell-ring" size={22} /></span>
            <div>
              <h3 className="font-bold" style={{ fontSize: '1.25rem', color: 'var(--text-main)' }}>Zapisane.</h3>
              <p className="body mt-2">Odezwę się, gdy w gminie {s.gmina.trim() || 'Twojej'} ruszy procedura planu ogólnego albo zbliży się termin uwag.</p>
              {document.getElementById('formularz') && <button className="btn-link mt-4" onClick={() => window.spScrollToForm && window.spScrollToForm()}>Masz działkę do sprawdzenia już teraz? Opisz sprawę <TIcon name="arrow-right" size={14} /></button>}
            </div>
          </div> :
          <form onSubmit={submit} noValidate>
            <input type="text" className="hp-field" tabIndex={-1} autoComplete="off" aria-hidden="true" name="company" value={s.hp} onChange={up('hp')} placeholder="Nie wypełniaj tego pola" />
            <label className="calc-field" style={{ marginTop: 0 }}>
              <span className="input-label">Gmina</span>
              <input className={`input ${err.gmina ? 'input-error' : ''}`} type="text" value={s.gmina} onChange={up('gmina')} placeholder="np. Konopnica, Niemce, Lublin" autoComplete="address-level2" />
              {err.gmina && <span className="input-err">{err.gmina}</span>}
            </label>
            <div className="calc-two calc-field">
              <label>
                <span className="input-label">E-mail</span>
                <input className={`input ${err.email ? 'input-error' : ''}`} type="email" value={s.email} onChange={up('email')} placeholder="jan@example.com" autoComplete="email" />
                {err.email && <span className="input-err">{err.email}</span>}
              </label>
              <label>
                <span className="input-label">Numer działki <span className="qual-opt">(opcjonalnie)</span></span>
                <input className="input" type="text" value={s.dzialka} onChange={up('dzialka')} placeholder="np. 123/4, obręb 5" />
              </label>
            </div>
            <button type="submit" className="btn btn-primary mt-6" style={{ width: '100%' }} disabled={status === 'sending'}>
              {status === 'sending' ? 'Zapisuję…' : <React.Fragment>Powiadom mnie <TIcon name="bell" size={16} /></React.Fragment>}
            </button>
            {status === 'error' && <p className="input-err" style={{ marginTop: '0.75rem', textAlign: 'center' }}>Nie udało się zapisać. Napisz na <a href={mailto}>{TOOLS_EMAIL}</a>.</p>}
            <p className="small plan-alert-note">Jedna, dwie wiadomości w roku — tylko o Twojej gminie. Zrezygnujesz jednym mailem. Administrator danych: adw. dr Maciej Muzyka — <a href="/polityka-prywatnosci" target="_blank" rel="noopener">polityka prywatności</a>.</p>
          </form>}
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   Kalkulator „ostatni dzień ważności WZ” — narzędzie we wpisie /blog/warunki-zabudowy-ile-wazne
   (blok ['tool', 'wz-waznosc'] w body wpisu → pages.jsx renderBlogBlock → window.BLOG_TOOLS).
   Zasady jak we wpisie (zweryfikowane w LEX 18.11.2026), bez nowych tez:
   - bez terminu (art. 62 ustawy z 7.07.2023, Dz.U. 2023 poz. 1688, w brzmieniu Dz.U. 2025 poz. 1668):
     wniosek wpłynął do urzędu przed 16.10.2025 ALBO decyzja stała się prawomocna przed 1.01.2026;
   - pozostałe WZ wygasają po 5 latach od dnia prawomocności (art. 64c u.p.z.p.): ostatni dzień to dzień z tą samą
     datą 5 lat później, a gdy takiego dnia nie ma (29 lutego) — ostatni dzień miesiąca (art. 112 k.c.);
     bezpieczniej dzień wcześniej (przykład we wpisie); termin nie przesuwa się z soboty ani święta;
   - wcześniejsze wygaśnięcie (art. 65 u.p.z.p.) kalkulator tylko sygnalizuje.
   Do GA idzie wyłącznie rodzaj wyniku, nigdy daty.
   ============================================================ */
const WZ_CUT_WNIOSEK = '2025-10-16';
const WZ_CUT_PRAWOMOCNA = '2026-01-01';
const WZ_DAYS = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'];
/* daty jako UTC północ: bez przesunięć strefy i zmiany czasu */
function wzParse(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
  if (!m) return null;
  const y = +m[1], mo = +m[2] - 1, d = +m[3];
  const dt = new Date(Date.UTC(y, mo, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo && dt.getUTCDate() === d && y >= 1995 && y <= 2100 ? dt : null;
}
const wzIso = (dt) => dt.toISOString().slice(0, 10);
const wzFmt = (dt) => wzIso(dt).split('-').reverse().join('.') + ' r.';
const wzDay = (dt) => WZ_DAYS[dt.getUTCDay()];
function wzPlusYears(dt, n) {
  const y = dt.getUTCFullYear() + n, mo = dt.getUTCMonth();
  const lastDay = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate(); /* art. 112 k.c.: brak takiego dnia → ostatni dzień miesiąca */
  return new Date(Date.UTC(y, mo, Math.min(dt.getUTCDate(), lastDay)));
}
const wzAddDays = (dt, n) => new Date(dt.getTime() + n * 86400000);
/* daty 'RRRR-MM-DD' (wartość <input type="date">) → { err: { wniosek?, prawomocna? } } albo { r: wynik } */
function wzCompute(fWniosek, fPrawomocna) {
  const err = {};
  const w = fWniosek ? wzParse(fWniosek) : null;
  const p = fPrawomocna ? wzParse(fPrawomocna) : null;
  if (fWniosek && !w) err.wniosek = 'Podaj pełną, poprawną datę: dzień, miesiąc i rok.';
  if (fPrawomocna && !p) err.prawomocna = 'Podaj pełną, poprawną datę: dzień, miesiąc i rok.';
  if (w && p && p < w) err.prawomocna = 'Decyzja nie mogła stać się prawomocna przed wpływem wniosku. Sprawdź obie daty.';
  if (Object.keys(err).length) return { err };
  if (w && wzIso(w) < WZ_CUT_WNIOSEK) return { r: { kind: 'bez', reason: 'wniosek' } };
  if (p && wzIso(p) < WZ_CUT_PRAWOMOCNA) return { r: { kind: 'bez', reason: 'prawomocna' } };
  if (!w) err.wniosek = 'Podaj dzień, w którym wniosek wpłynął do urzędu.';
  if (!p) err.prawomocna = 'Podaj dzień, od którego decyzja jest prawomocna.';
  if (Object.keys(err).length) return { err };
  const last = wzPlusYears(p, 5);
  const safe = wzAddDays(last, -1);
  const dow = safe.getUTCDay();
  const file = dow === 6 ? wzAddDays(safe, -1) : dow === 0 ? wzAddDays(safe, -2) : safe;
  return { r: { kind: '5lat', last, safe, file, leap: p.getUTCMonth() === 1 && p.getUTCDate() === 29 && last.getUTCDate() === 28 } };
}

function WzWaznoscResult({ r }) {
  if (r.kind === 'bez') return (
    <div className="wzk-res">
      <span className="wzk-res-label">Wynik</span>
      <p className="wzk-res-num">Bez terminu ważności</p>
      <p className="wzk-res-text">
        {r.reason === 'wniosek' ? 'Wniosek wpłynął do urzędu przed 16 października 2025 r.' : 'Decyzja stała się prawomocna przed 1 stycznia 2026 r.'}{' '}
        Taka WZ nie wygasa po 5 latach. Wystarczy jeden z tych dwóch warunków: wniosek przed 16.10.2025 r. albo prawomocność przed 1.01.2026 r. (art. 62 ustawy z 7 lipca 2023 r., Dz.U. 2023 poz. 1688, w brzmieniu ustawy Dz.U. 2025 poz. 1668).
      </p>
    </div>
  );
  const shifted = wzIso(r.file) !== wzIso(r.safe);
  return (
    <div className="wzk-res">
      <span className="wzk-res-label">Ostatni dzień ważności WZ</span>
      <p className="wzk-res-num">{wzFmt(r.last)} <span className="wzk-res-day">({wzDay(r.last)})</span></p>
      <p className="wzk-res-text">
        WZ wygasa po 5 latach od dnia, w którym stała się prawomocna (art. 64c u.p.z.p.). Ostatni dzień to dzień z tą samą datą 5 lat później (art. 112 k.c.), a następnego dnia decyzja już nie obowiązuje. Gdy ten dzień wypada w sobotę albo w święto, termin nie przesuwa się na dzień roboczy.
        {r.leap && ' Decyzja jest prawomocna od 29 lutego: 5 lat później nie ma 29 lutego, więc termin kończy się 28 lutego.'}
      </p>
      <dl className="calc-rows">
        <div><dt>Bezpieczniej przyjmij jako ostatni dzień</dt><dd>{wzFmt(r.safe)}</dd></div>
        <div><dt>Wniosek o pozwolenie na budowę niech dotrze do urzędu najpóźniej</dt><dd>{wzFmt(r.file)} ({wzDay(r.file)})</dd></div>
      </dl>
      {shifted && <p className="wzk-res-text">{wzFmt(r.safe)} to {wzDay(r.safe)}. Termin ważności WZ nie przesuwa się na dzień roboczy, więc wniosek złóż najpóźniej w piątek.</p>}
      <p className="wzk-res-text">Jeszcze bezpieczniej złóż wniosek kilka miesięcy wcześniej: do wniosku potrzebny jest projekt budowlany.</p>
    </div>
  );
}

function WzWaznoscCalc() {
  const [f, setF] = tUseState({ wniosek: '', prawomocna: '' });
  const [err, setErr] = tUseState({});
  const [res, setRes] = tUseState(null);
  const up = (k) => (e) => { setF({ ...f, [k]: e.target.value }); if (err[k]) setErr({ ...err, [k]: undefined }); };
  function compute(e) {
    e.preventDefault();
    const out = wzCompute(f.wniosek, f.prawomocna);
    if (out.err) {
      setErr(out.err); setRes(null);
      const first = document.getElementById(out.err.wniosek ? 'wzk-wniosek' : 'wzk-prawomocna');
      if (first) first.focus();
      return;
    }
    setErr({}); setRes(out.r);
    if (window.gtag) window.gtag('event', 'tool_use', { tool: 'wz-waznosc', tool_result: out.r.kind === 'bez' ? 'bez-terminu-' + out.r.reason : '5-lat', page_path: location.pathname });
  }
  const field = (k, label, hint) => (
    <div className="calc-field">
      <label className="input-label" htmlFor={'wzk-' + k}>{label}</label>
      <input id={'wzk-' + k} name={'wzk-' + k} className={'input' + (err[k] ? ' input-error' : '')} type="date" min="1995-01-01" max="2100-12-31"
        value={f[k]} onChange={up(k)} aria-invalid={err[k] ? 'true' : undefined} aria-describedby={(err[k] ? 'wzk-' + k + '-err ' : '') + 'wzk-' + k + '-hint'} />
      {err[k] && <span className="input-err" id={'wzk-' + k + '-err'}>{err[k]}</span>}
      <span className="calc-hint" id={'wzk-' + k + '-hint'}>{hint}</span>
    </div>
  );
  return (
    <section className="wzk card" aria-labelledby="wzk-title" data-place="kalkulator-wz">
      <div className="wzk-head">
        <span className="tool-teaser-ic wzk-ic" aria-hidden="true"><TIcon name="calendar-clock" size={24} /></span>
        <div>
          <span className="eyebrow">Kalkulator</span>
          <h3 className="wzk-title" id="wzk-title">Policz ostatni dzień ważności swojej WZ</h3>
        </div>
      </div>
      <form className="wzk-form" onSubmit={compute} noValidate>
        <div className="calc-two">
          {field('wniosek', 'Dzień wpływu wniosku do urzędu', 'Z pieczątki wpływu, z UPO albo z akt sprawy. Nie dzień nadania na poczcie.')}
          {field('prawomocna', 'Dzień, od którego decyzja jest prawomocna', 'Z klauzuli „prawomocna z dniem…”, z akt albo z zaświadczenia urzędu.')}
        </div>
        <button type="submit" className="btn btn-primary wzk-btn">Policz termin <TIcon name="calculator" size={16} /></button>
      </form>
      <div className="wzk-out" aria-live="polite">
        {res ? <WzWaznoscResult r={res} /> :
        <p className="wzk-rule"><strong>Zasada:</strong> WZ z wniosku, który wpłynął do urzędu 16 października 2025 r. lub później, wygasa po 5 latach od dnia, w którym stała się prawomocna, jeżeli stało się to 1 stycznia 2026 r. lub później (art. 64c u.p.z.p.). Ostatni dzień ważności to dzień z tą samą datą 5 lat później. Pozostałe WZ nie mają terminu ważności (art. 62 ustawy z 7 lipca 2023 r.). Podaj obie daty, a kalkulator pokaże wynik dla Twojej decyzji.</p>}
      </div>
      <p className="wzk-note">
        <TIcon name="info" size={16} />
        <span>Kalkulator nie uwzględnia wcześniejszego wygaśnięcia: każda WZ, także bezterminowa, może wygasnąć np. po uchwaleniu planu miejscowego z innymi ustaleniami albo gdy pozwolenie na budowę uzyska inny wnioskodawca (art. 65 u.p.z.p.). Wyroków o liczeniu 5-letniego terminu jeszcze nie ma. Datę prawomocności sprawdź w decyzji i w urzędzie. Wynik nie jest poradą prawną.</span>
      </p>
      <div className="wzk-cta">
        <p className="wzk-cta-text">Chcesz, żebym policzył termin z akt sprawy i sprawdził, czy gmina nie przygotowuje planu miejscowego?</p>
        <a href="#formularz" className="btn btn-primary post-cta-btn" data-cta="kalkulator-wz" onClick={(e) => { if (window.goToForm) window.goToForm(e); }}>
          Opisz sprawę w formularzu <TIcon name="arrow-right" size={16} />
        </a>
      </div>
    </section>
  );
}
window.BLOG_TOOLS = Object.assign(window.BLOG_TOOLS || {}, { 'wz-waznosc': WzWaznoscCalc });

/* ============================================================
   Pływające skróty: telefon + WhatsApp (prawy dolny róg, wszystkie strony)
   ============================================================ */
const QC_PHONE = '+48884784984';
const QC_PHONE_LABEL = '+48 884 784 984';
const QC_WA_TEXT = 'Dzień dobry, piszę ze strony mecenasodnieruchomosci.pl w sprawie nieruchomości.';
function QuickContact() {
  return (
    <div className="quick-contact" aria-label="Szybki kontakt" data-place="plywajace-przyciski">
      <a className="qc-btn qc-btn--wa" href={`https://wa.me/${QC_PHONE.replace('+', '')}?text=${encodeURIComponent(QC_WA_TEXT)}`} target="_blank" rel="noopener noreferrer" aria-label="Napisz na WhatsApp">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35zM12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.57.94.95-3.48-.22-.36a9.43 9.43 0 0 1-1.45-5.03c0-5.2 4.24-9.44 9.45-9.44 2.52 0 4.9.99 6.68 2.77a9.37 9.37 0 0 1 2.76 6.68c0 5.21-4.24 9.44-9.45 9.44zm8.04-17.48A11.3 11.3 0 0 0 12.05.7C5.78.7.68 5.8.68 12.07c0 2 .52 3.96 1.52 5.68L.58 23.3l5.69-1.49a11.34 11.34 0 0 0 5.78 1.47h.01c6.27 0 11.37-5.1 11.37-11.37 0-3.04-1.18-5.9-3.34-8.04z"/></svg>
        <span className="qc-tip">WhatsApp</span>
      </a>
      <a className="qc-btn qc-btn--tel" href={`tel:${QC_PHONE}`} aria-label={`Zadzwoń: ${QC_PHONE_LABEL}`}>
        <TIcon name="phone" size={22} />
        <span className="qc-tip">{QC_PHONE_LABEL}</span>
      </a>
    </div>
  );
}

Object.assign(window, { CALC_FAQ, KalkulatorSlupyPage, KalkulatorTeaser, PlanAlertBand, QuickContact, WzWaznoscCalc, wzCompute });
