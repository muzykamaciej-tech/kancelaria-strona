/* pages.jsx — page-level routes for v2 site. Loaded after sections.jsx. */

const { Icon, ServiceTile, Hero, AboutBlock, Testimonials, ContactBlock, CredibilityStrip } = window;
const { useState, useEffect, useMemo } = React;

/* ============================================================
   HomePage
   ============================================================ */
/* LEGACY — nie używać: komponent niepodpięty do routingu (app.jsx), stary model „wyceny”. Model pierwszego kontaktu: CLAUDE.md. */
function HomePage({ setRoute, tweaks }) {
  const featured = window.FEATURED_IDS.map((id) => window.SERVICES.find((s) => s.id === id));
  const rest = window.SERVICES.filter((s) => !window.FEATURED_IDS.includes(s.id));

  return (
    <main id="main-content" data-screen-label="01 Home">
      <Hero setRoute={setRoute} variant={tweaks.heroVariant} />
      <CredibilityStrip />

      {/* Services — featured 4 + rest */}
      <section className="section-py" id="uslugi-home">
        <div className="wrap">
          <div className="services-head">
            <div>
              <span className="eyebrow">Usługi prawne</span>
              <h2 className="display mt-4" style={{ fontSize: 'clamp(2rem, 1rem + 4vw, 4.5rem)' }}>
                11 obszarów,<br />
                <span className="italic" style={{ color: 'var(--text-body)' }}>w których pomagam.</span>
              </h2>
            </div>
            <div className="services-head-side">
              <p className="lead">
                Każda usługa to konkretny zakres prac, jasna procedura współpracy i wycena indywidualna ustalana przed rozpoczęciem.
              </p>
              <window.NavLink className="btn-link mt-4" route="uslugi">
                Zobacz pełną listę <Icon name="arrow-right" size={14} />
              </window.NavLink>
            </div>
          </div>

          <div className="services-featured mt-12">
            {featured.map((s) => (
              <ServiceTile key={s.id} service={s} route="usluga" slug={s.id} large />
            ))}
          </div>

          <div className="services-rest mt-6">
            {rest.map((s) => (
              <window.NavLink
                key={s.id}
                className="service-row"
                route="usluga"
                slug={s.id}
              >
                <span className="service-row-num">{s.n}</span>
                <span className="service-row-icon"><Icon name={s.icon} size={18} /></span>
                <span className="service-row-title">{s.title}</span>
                <span className="service-row-desc">{s.short}</span>
                <span className="service-row-arrow"><Icon name="arrow-right" size={16} /></span>
              </window.NavLink>
            ))}
          </div>
        </div>
      </section>

      <AboutBlock />

      <Testimonials />

      <BlogTeaser setRoute={setRoute} />

      <FAQTeaser setRoute={setRoute} />

      <ContactBlock />
    </main>
  );
}

/* ============================================================
   Uslugi index page
   ============================================================ */
/* LEGACY — nie używać: komponent niepodpięty do routingu (app.jsx), stary model „wyceny”. Model pierwszego kontaktu: CLAUDE.md. */
function UslugiPage({ setRoute }) {
  return (
    <main id="main-content" data-screen-label="02 Uslugi index">
      <section className="bg-light" style={{ paddingBlock: '3rem 5rem' }}>
        <div className="wrap">
          <window.NavLink className="btn-link" route="landing">
            <Icon name="arrow-left" size={16} /> Strona główna
          </window.NavLink>
          <div className="mt-8" style={{ maxWidth: '46rem', marginInline: 'auto' }}>
            <span className="eyebrow">Usługi prawne · pełna lista</span>
            <h1 className="display mt-4">
              Jedenaście<br />
              <span className="italic">obszarów</span><br />
              <span className="accent">praktyki.</span>
            </h1>
            <p className="lead mt-6">
              Każda usługa to oddzielny zakres prac, jasna procedura i indywidualna wycena. Wybierz interesujący Cię obszar, żeby zobaczyć szczegóły — albo napisz, jeśli nie wiesz, do której kategorii pasuje Twoja sprawa.
            </p>
          </div>
        </div>
      </section>

      <section className="section-py">
        <div className="wrap">
          <div className="services-grid">
            {window.SERVICES.map((s) => (
              <ServiceTile key={s.id} service={s} route="usluga" slug={s.id} />
            ))}
          </div>
        </div>
      </section>

      <section className="section-py bg-dark relative overflow-hidden">
        <div className="orb" style={{ width: 500, height: 500, top: '20%', left: '-10%', opacity: 'calc(0.2 * var(--ambient-on))' }} />
        <div className="wrap relative text-center" style={{ zIndex: 2, textAlign: 'center', maxWidth: '46rem' }}>
          <span className="eyebrow on-dark" style={{ justifyContent: 'center' }}>Nie wiesz, którą wybrać?</span>
          <h2 className="display mt-4" style={{ color: '#fff', fontSize: 'clamp(2rem, 1rem + 3vw, 3.5rem)' }}>
            Napisz<br /><span style={{ color: 'var(--brand-primary-light)' }}>krótko o sprawie.</span>
          </h2>
          <p className="lead mt-6" style={{ color: 'var(--text-on-dark-2)' }}>
            Wystarczy kilka zdań mailem — odpiszę z propozycją usługi, wyceną i terminem. Bez konsultacji wstępnych.
          </p>
          <window.NavLink className="btn btn-on-dark mt-8" route="kontakt">
            Skontaktuj się <Icon name="arrow-right" size={16} />
          </window.NavLink>
        </div>
      </section>
    </main>
  );
}

/* ============================================================
   Service detail page
   ============================================================ */
/* LEGACY — nie używać: komponent niepodpięty do routingu (app.jsx), stary model „wyceny”. Model pierwszego kontaktu: CLAUDE.md. */
function ServiceDetailPage({ serviceId, setRoute }) {
  const service = window.SERVICES.find((s) => s.id === serviceId) || window.SERVICES[0];

  return (
    <main id="main-content" data-screen-label={`03 Usluga — ${service.title}`}>
      {/* Hero */}
      <section className="bg-light" style={{ paddingBlock: '3rem 4rem', borderBottom: '1px solid var(--slate-100)' }}>
        <div className="wrap">
          <nav className="breadcrumb">
            <window.NavLink route="landing">Start</window.NavLink>
            <Icon name="chevron-right" size={14} />
            <window.NavLink route="uslugi">Usługi prawne</window.NavLink>
            <Icon name="chevron-right" size={14} />
            <span>{service.title}</span>
          </nav>

          <div className="service-detail-head mt-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="icon-tile icon-tile--lg" style={{ width: 56, height: 56 }}>
                  <Icon name={service.icon} size={26} />
                </span>
                <span className="eyebrow">Usługa {service.n}</span>
              </div>
              <h1 className="display">
                {service.title}.
              </h1>
              <p className="lead mt-6" style={{ maxWidth: '38rem' }}>{service.teaser}</p>
              <div className="flex gap-3 mt-8" style={{ flexWrap: 'wrap' }}>
                <window.NavLink className="btn btn-primary" route="kontakt" subject={service.title}>
                  Zamów wycenę <Icon name="arrow-right" size={16} />
                </window.NavLink>
                <window.NavLink className="btn btn-secondary" route="uslugi">
                  Wszystkie usługi
                </window.NavLink>
              </div>
            </div>

            <aside className="service-detail-aside">
              <div className="aside-row">
                <span className="eyebrow">Komu pomagam</span>
                <ul className="aside-audience mt-3">
                  {service.audience.map((a, i) => (
                    <li key={i}>
                      <Icon name="check" size={16} style={{ color: 'var(--accent)' }} />
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="aside-row">
                <span className="eyebrow">Wycena</span>
                <p className="font-bold mt-2" style={{ color: 'var(--text-main)', fontSize: '1.125rem' }}>Indywidualnie</p>
                <p className="small mt-1">Wycenę otrzymujesz mailem przed rozpoczęciem pracy.</p>
              </div>
              <div className="aside-row">
                <span className="eyebrow">Forma kontaktu</span>
                <p className="font-bold mt-2" style={{ color: 'var(--text-main)', fontSize: '1.125rem' }}>Mailowo · zdalnie</p>
                <p className="small mt-1">Bez konsultacji wstępnych telefonicznych.</p>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Na czym polega */}
      <section className="section-py">
        <div className="wrap">
          <div className="service-section-grid">
            <div className="service-section-side">
              <span className="kicker-num kicker-num--ghost">1</span>
              <span className="eyebrow mt-4" style={{ display: 'inline-flex' }}>Na czym polega</span>
            </div>
            <div className="service-section-body">
              <h2 className="h2" style={{ fontSize: 'clamp(1.75rem, 1rem + 2.5vw, 2.75rem)' }}>{service.intro.split('.').slice(0, 1)[0]}.</h2>
              <p className="lead mt-6">{service.intro}</p>
              <p className="lead mt-4">{service.body}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Co dostajesz */}
      <section className="section-py bg-light">
        <div className="wrap">
          <div className="service-section-grid">
            <div className="service-section-side">
              <span className="kicker-num kicker-num--ghost">2</span>
              <span className="eyebrow mt-4" style={{ display: 'inline-flex' }}>Co dostajesz</span>
            </div>
            <div className="service-section-body">
              <h2 className="h2" style={{ fontSize: 'clamp(1.75rem, 1rem + 2.5vw, 2.75rem)' }}>
                Konkretny zakres prac.
              </h2>
              <ul className="deliverables mt-8">
                {service.deliverables.map((d, i) => (
                  <li key={i}>
                    <span className="deliverable-num">{String(i + 1)}</span>
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Jak działam */}
      <section className="section-py">
        <div className="wrap">
          <div className="service-section-grid">
            <div className="service-section-side">
              <span className="kicker-num kicker-num--ghost">3</span>
              <span className="eyebrow mt-4" style={{ display: 'inline-flex' }}>Jak działam</span>
            </div>
            <div className="service-section-body">
              <h2 className="h2" style={{ fontSize: 'clamp(1.75rem, 1rem + 2.5vw, 2.75rem)' }}>
                Proces w {service.process.length} krokach.
              </h2>
              <ol className="process-list mt-8">
                {service.process.map((p, i) => (
                  <li key={i}>
                    <div className="process-list-num">{String(i + 1)}</div>
                    <div>
                      <div className="font-bold" style={{ color: 'var(--text-main)', fontSize: '1.125rem' }}>{p.t}</div>
                      <p className="body mt-2">{p.d}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section-py bg-light">
        <div className="wrap">
          <div className="service-section-grid">
            <div className="service-section-side">
              <span className="kicker-num kicker-num--ghost">4</span>
              <span className="eyebrow mt-4" style={{ display: 'inline-flex' }}>FAQ</span>
            </div>
            <div className="service-section-body">
              <h2 className="h2" style={{ fontSize: 'clamp(1.75rem, 1rem + 2.5vw, 2.75rem)' }}>
                Najczęściej zadawane pytania.
              </h2>
              <FAQAccordion items={service.faq} startOpen={0} />
            </div>
          </div>
        </div>
      </section>

      {/* Related services */}
      {service.related && service.related.length > 0 && (
        <section className="section-py">
          <div className="wrap">
            <span className="eyebrow">Powiązane usługi</span>
            <h2 className="h2 mt-4" style={{ fontSize: 'clamp(1.75rem, 1rem + 2.5vw, 2.75rem)' }}>
              Może to też Cię zainteresuje?
            </h2>
            <div className="services-related mt-8">
              {service.related.map((rid) => {
                const r = window.SERVICES.find((s) => s.id === rid);
                if (!r) return null;
                return <ServiceTile key={r.id} service={r} route="usluga" slug={r.id} />;
              })}
            </div>
          </div>
        </section>
      )}

      <ContactBlock heading={`Zamów: ${service.title}`} source={service.title} />
    </main>
  );
}

/* Real lead form (Formspree) + trust strip — same band as service pages.
   Resolved at render time: CaseFormBand lives in service-pages.jsx, loaded later. */
/* variant="post" (wpis bloga): pola opcjonalne zwinięte na telefonie, pod formularzem jedna linia wiarygodności zamiast paska */
const POST_CRED_LINE = 'adw. dr Maciej Muzyka · wyłącznie prawo nieruchomości · autor monografii (Wolters Kluwer 2023) · wpis LUB/ADW/1702';
function LeadFormBand({ variant }) {
  const Band = window.CaseFormBand, Strip = window.ServiceTrustStrip;
  if (!Band) return null;
  if (variant === 'post') return <Band cred={POST_CRED_LINE} collapseOptional />;
  return (<React.Fragment><Band />{Strip && <Strip />}</React.Fragment>);
}

/* ============================================================
   Blog index + post
   ============================================================ */
/* Skarbnica wiedzy: kategorie = rodzaje spraw (zdjęcia obszarów usług, assets/foto-<photo>-800|1600.webp).
   Wpis trafia do kategorii po polu `category`; wpis bez kategorii zatrzymuje prerender (scripts/prerender.mjs). */
const BLOG_CATEGORIES = [
  { id: 'warunki-zabudowy', title: 'Warunki zabudowy i plan ogólny', desc: 'WZ, plan ogólny, plan miejscowy i odszkodowanie za plan, skarga, podział działki, opłata adiacencka.', photo: 'warunki-zabudowy-planowanie', cats: ['Planowanie przestrzenne', 'Warunki zabudowy'] },
  { id: 'slupy-i-przesyl', title: 'Słupy, linie i rury na działce', desc: 'Służebność przesyłu, wynagrodzenie, linia a budowa domu, art. 124 u.g.n., wywłaszczenie pod drogę.', photo: 'sluzebnosci-odszkodowania', cats: ['Służebność przesyłu'] },
  { id: 'droga-konieczna', title: 'Droga konieczna i służebności', desc: 'Droga konieczna krok po kroku, szerokość, wynagrodzenie, zasiedzenie, bezumowne korzystanie, granice.', photo: 'droga-konieczna', cats: ['Służebności'] },
  { id: 'najem', title: 'Najem, eksmisja i wspólnoty', desc: 'Umowy najmu, wypowiedzenie, zaległy czynsz, kaucja, lokal użytkowy, podatek, wspólnota i zarządca.', photo: 'najem', cats: ['Najem', 'Wspólnoty mieszkaniowe'] },
  { id: 'budowa', title: 'Budowa, samowole i nadzór', desc: 'Pozwolenie czy zgłoszenie, dom do 70 m², spory z wykonawcą, samowola, nakaz rozbiórki, wejście na działkę.', photo: 'proces-budowlany', cats: ['Proces budowlany'] },
  { id: 'zakup-i-umowy', title: 'Zakup nieruchomości i umowy', desc: 'Co sprawdzić przed zakupem, koszty, umowa deweloperska i prospekt, zadatek, pośrednik, flip mieszkania.', photo: 'transakcje-umowy', cats: ['Zakup nieruchomości'] },
  { id: 'zakup-i-ksiegi', title: 'Księgi wieczyste, stan prawny i podatki', desc: 'Księgi wieczyste i ich uzgodnienie, spółdzielcze prawo do lokalu, zasiedzenie, użytkowanie wieczyste.', photo: 'ksiegi-wieczyste-stan-prawny', cats: ['Księgi wieczyste', 'Zasiedzenie', 'Użytkowanie wieczyste', 'Podatki', 'Rynek nieruchomości', 'Podatek od nieruchomości'] },
  { id: 'deweloper', title: 'Spory z deweloperem', desc: 'Odbiór mieszkania, opóźnienie i kary, usterki, klauzule niedozwolone, gwarancja i odszkodowanie.', photo: 'roszczenia-deweloper', cats: ['Spory z deweloperem'] },
  { id: 'grunty-rolne-oze', title: 'Grunty rolne i OZE', desc: 'Dom na działce rolnej, zgoda KOWR, status rolnika, sprzedaż gospodarstwa, dzierżawa pod fotowoltaikę.', photo: 'grunty-rolne-oze', cats: ['Grunty rolne i OZE', 'Odpowiedzialność właściciela'] },
  { id: 'wspolwlasnosc', title: 'Współwłasność, spadki i podział majątku', desc: 'Spadek i dział spadku, zachowek, darowizna i jej odwołanie, dożywocie, kredyt po rozwodzie, współwłasność.', photo: 'wspolwlasnosc-podzialy', cats: ['Podział majątku', 'Współwłasność i spadki'] },
];
function getBlogCategory(id) { return BLOG_CATEGORIES.find((c) => c.id === id) || null; }
function blogCategoryOfPost(post) { return BLOG_CATEGORIES.find((c) => c.cats.indexOf(post.category) !== -1) || null; }
function postsInCategory(cat) { return window.BLOG.filter((p) => cat.cats.indexOf(p.category) !== -1); }
/* najnowsze najpierw; ten sam dzień — kolejność z danych */
function blogByNewest(posts) {
  return posts.map((p, i) => [p, i]).sort((a, b) => (b[0].iso || '').localeCompare(a[0].iso || '') || a[1] - b[1]).map((x) => x[0]);
}
function blogNewest(n) { return blogByNewest(window.BLOG).slice(0, n); }
/* alt okładki: pole `coverAlt` wpisu (z pliku md, „Alt okładki”), a bez niego tytuł wpisu */
function blogCoverAlt(post) { return post.coverAlt || 'Okładka wpisu: ' + post.title; }
/* okładka /assets/blog-<slug>.jpg: build (scripts/image-variants.py) tworzy WebP 640 i 1200 px oraz 64 px do rozmytego tła;
   JPG zostaje jako src (og:image, JSON-LD, RSS i przeglądarki bez srcset). Inne ścieżki: bez wariantów. */
const coverBase = (cover) => (/^\/assets\/(blog-[a-z0-9-]+)\.jpg$/.exec(cover || '') || [])[1];
function coverImg(cover, sizes) {
  const b = coverBase(cover);
  return b ? { srcSet: `/assets/${b}-640.webp 640w, /assets/${b}-1200.webp 1200w`, sizes: sizes, src: cover } : { src: cover }; /* srcset przed src: obraz tworzony w JS nie pobiera najpierw JPG */
}
function coverBg(cover) { const b = coverBase(cover); return b ? `/assets/${b}-bg.webp` : cover; }
const COVER_SIZES_CARD = '(min-width: 640px) 50vw, 100vw';
function wpisy(n) {
  const d = n % 10, dd = n % 100;
  return n + (n === 1 ? ' wpis' : (d >= 2 && d <= 4 && (dd < 12 || dd > 14)) ? ' wpisy' : ' wpisów');
}

function BlogPage({ setRoute }) {
  return (
    <main id="main-content" data-screen-label="04 Blog">
      <section className="bg-light" style={{ paddingBlock: '3rem 4rem' }}>
        <div className="wrap">
          <window.NavLink className="btn-link" route="landing">
            <Icon name="arrow-left" size={16} /> Strona główna
          </window.NavLink>
          <div className="mt-8" style={{ maxWidth: '46rem', marginInline: 'auto' }}>
            <span className="eyebrow">Skarbnica wiedzy · prawo nieruchomości</span>
            <h1 className="display mt-4">
              Skarbnica<br />
              <span className="italic" style={{ color: 'var(--text-body)' }}>wiedzy.</span>
            </h1>
            <p className="lead mt-6">
              Krótkie teksty o tym, co zmienia się w prawie nieruchomości i co ma znaczenie dla osób, które kupują, sprzedają lub wynajmują. Bez prawniczego żargonu — z konkretami, które można zastosować w praktyce.
            </p>
          </div>
        </div>
      </section>

      <section className="section-py" style={{ paddingBottom: '2rem' }}>
        <div className="wrap">
          <span className="eyebrow">Najnowsze</span>
          <h2 className="h2 mt-4">Ostatnio dodane poradniki.</h2>
          <div className="blog-newest mt-8">
            {blogNewest(3).map((post) => (
              <window.NavLink key={post.slug} className="blog-newest-card" route="blogpost" slug={post.slug}>
                <span className="blog-newest-photo"><img {...coverImg(post.cover, COVER_SIZES_CARD)} alt="" width="1200" height="654" loading="eager" decoding="async" /></span>
                <span className="blog-newest-body">
                  <span className="tag tag-info">{post.category}</span>
                  <span className="blog-newest-title">{post.title}</span>
                  <span className="blog-card-meta"><span>{post.date}</span><span>·</span><span>{post.readTime} czytania</span></span>
                </span>
              </window.NavLink>
            ))}
          </div>
        </div>
      </section>

      <section className="section-py">
        <div className="wrap">
          <span className="eyebrow">Kategorie</span>
          <h2 className="h2 mt-4">Wybierz rodzaj sprawy.</h2>
          <div className="blog-cat-grid mt-8">
            {BLOG_CATEGORIES.map((c) => {
              const n = postsInCategory(c).length;
              if (!n) return null;
              return (
                <window.NavLink key={c.id} className="blog-cat-tile" route="blogcat" slug={c.id}>
                  <img src={`/assets/foto-${c.photo}-800.webp`} alt="" width="800" height="450" loading="lazy" decoding="async" />
                  <span className="blog-cat-tile-body">
                    <span className="blog-cat-tile-count">{wpisy(n)}</span>
                    <span className="blog-cat-tile-title">{c.title}</span>
                    <span className="blog-cat-tile-desc">{c.desc}</span>
                  </span>
                  <span className="blog-cat-tile-arrow"><Icon name="arrow-up-right" size={16} /></span>
                </window.NavLink>
              );
            })}
          </div>
        </div>
      </section>

      {/* pełna lista poradników: zwykłe linki w prerenderowanym HTML (linkowanie wewnętrzne, każdy wpis 1 klik od /blog) */}
      <section className="section-py bg-light">
        <div className="wrap">
          <span className="eyebrow">Wszystkie poradniki · {wpisy(window.BLOG.length)}</span>
          <h2 className="h2 mt-4">Pełna lista według rodzaju sprawy.</h2>
          <div className="blog-all mt-8">
            {BLOG_CATEGORIES.map((c) => {
              const posts = blogByNewest(postsInCategory(c));
              if (!posts.length) return null;
              return (
                <div key={c.id} className="blog-all-group">
                  <h3 className="blog-all-cat">
                    <window.NavLink route="blogcat" slug={c.id}>{c.title}</window.NavLink>
                    <span className="blog-all-count">{wpisy(posts.length)}</span>
                  </h3>
                  <ul className="blog-all-list">
                    {posts.map((post) => (
                      <li key={post.slug}><window.NavLink route="blogpost" slug={post.slug}>{post.title}</window.NavLink></li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <LeadFormBand />
    </main>
  );
}

function BlogCategoryPage({ catId, setRoute }) {
  const cat = getBlogCategory(catId) || BLOG_CATEGORIES[0];
  const posts = postsInCategory(cat);
  const others = BLOG_CATEGORIES.filter((c) => c.id !== cat.id && postsInCategory(c).length);
  return (
    <main id="main-content" data-screen-label={`Blog — ${cat.title}`}>
      <section className="bg-light relative overflow-hidden" style={{ paddingBlock: '3rem 4rem' }}>
        {window.PhotoBg && <window.PhotoBg name={cat.photo} eager />}
        <div className="wrap relative" style={{ zIndex: 2 }}>
          {window.Breadcrumb && <window.Breadcrumb trail={[
            { label: 'Start', route: 'landing' },
            { label: 'Skarbnica wiedzy', route: 'blog' },
            { label: cat.title },
          ]} />}
          <div className="mt-8" style={{ maxWidth: '44rem', marginInline: 'auto' }}>
            <span className="eyebrow">Skarbnica wiedzy · {wpisy(posts.length)}</span>
            <h1 className="display mt-4">{cat.title}</h1>
            <p className="lead mt-6">{cat.desc}</p>
          </div>
        </div>
      </section>

      <section className="section-py">
        <div className="wrap">
          <ul className="blog-list">
            {posts.map((post) => (
              <li key={post.slug} className="blog-card-wrap">
                <window.NavLink className="blog-card blog-card--photo" route="blogpost" slug={post.slug}>
                  <div className="blog-card-aside">
                    <img className="blog-card-img" {...coverImg(post.cover, COVER_SIZES_CARD)} alt="" width="1200" height="654" loading="lazy" decoding="async" />
                  </div>
                  <div className="blog-card-body">
                    <div className="blog-card-meta">
                      <span>{post.date}</span>
                      <span>·</span>
                      <span>{post.readTime} czytania</span>
                    </div>
                    <h2 className="blog-card-title mt-3">{post.title}</h2>
                    <p className="body mt-4">{post.excerpt}</p>
                    <div className="blog-card-foot mt-6">
                      <span className="btn-link">
                        Przeczytaj <Icon name="arrow-right" size={14} />
                      </span>
                      <div className="blog-card-tags">
                        {post.tags.map((t) => (
                          <span key={t} className="chip" style={{ fontSize: '0.6875rem', padding: '0.25rem 0.625rem' }}>{t}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </window.NavLink>
              </li>
            ))}
          </ul>

          <div className="blog-cat-others mt-12">
            <span className="eyebrow">Inne kategorie</span>
            <div className="flex mt-4" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
              {others.map((c) => (
                <window.NavLink key={c.id} className="chip" route="blogcat" slug={c.id}>{c.title}</window.NavLink>
              ))}
            </div>
          </div>
        </div>
      </section>

      <LeadFormBand />
    </main>
  );
}

/* „Czytaj dalej”: dwa wpisy z tej samej kategorii Skarbnicy, najbliższe datą (Poprzedni = starszy, Następny = nowszy).
   Na skraju kategorii druga pozycja to kolejny najbliższy wpis z tej samej strony; kategoria z jednym wpisem → sąsiedzi
   z całego bloga według daty. */
function postNeighbours(post) {
  const cat = blogCategoryOfPost(post);
  let list = blogByNewest(cat ? postsInCategory(cat) : window.BLOG);
  if (list.length < 3) list = blogByNewest(window.BLOG);
  const i = list.indexOf(post);
  const newer = list.slice(0, i).reverse(), older = list.slice(i + 1);
  const prev = older[0] || newer[1] || null, next = newer[0] || older[1] || null;
  return { prev, next };
}

function BlogPostPage({ slug, setRoute }) {
  const post = window.BLOG.find((p) => p.slug === slug) || window.BLOG[0];
  /* treść wpisu (body, faq) spoza app.js: app.jsx contentReady / loadContent */
  const ready = window.contentReady('blog', post.slug);
  const { prev, next } = postNeighbours(post);

  return (
    <main id="main-content" data-screen-label={`05 Blog post — ${post.title}`}>
      <section className={'bg-light' + (post.cover ? ' post-hero' : '')} style={{ paddingBlock: '3rem 4rem' }}>
        {/* tło: rozmyta, przyciemniona okładka na całą szerokość ekranu */}
        {post.cover && <div className="post-hero-bg" aria-hidden="true" style={{ backgroundImage: `url(${coverBg(post.cover)})` }} />}
        <div className="wrap relative" style={{ zIndex: 1 }}>
          <nav className="breadcrumb">
            <window.NavLink route="landing">Start</window.NavLink>
            <Icon name="chevron-right" size={14} />
            <window.NavLink route="blog">Skarbnica wiedzy</window.NavLink>
            <Icon name="chevron-right" size={14} />
            <span>{post.category}</span>
          </nav>
          <div className="mt-8" style={{ maxWidth: '48rem', marginInline: 'auto' }}>
            <span className="eyebrow">{post.category}</span>
            <h1 className="display mt-4" style={{ lineHeight: 1.02 }}>
              {post.title}
            </h1>
            <div className="blog-post-meta mt-6">
              <div className="flex items-center gap-3">
                <div className="author-avatar">MM</div>
                <div>
                  <window.NavLink route="o-mnie" className="font-bold" style={{ color: 'var(--text-main)', display: 'block', textDecoration: 'none' }}>adw. dr Maciej Muzyka</window.NavLink>
                  <div className="small">{post.date} · {post.readTime} czytania{post.updated ? ` · zaktualizowano ${post.updated}` : ''}</div>
                </div>
              </div>
            </div>
          </div>
          {/* okładka na pełną szerokość treści (bez przycinania — ma wpisany tytuł) */}
          {post.cover && <img className="post-hero-cover" {...coverImg(post.cover, '(min-width: 1280px) 1200px, 100vw')} alt={blogCoverAlt(post)} width="1200" height="654" fetchpriority="high" decoding="async" />}
        </div>
      </section>

      <article className="section-py">
        <div className="wrap" style={{ maxWidth: '46rem' }}>
          {ready ? <BlogBody blocks={post.body} service={relatedServicesFor(post)[0]} selfSlug={post.slug} cta={postCtaText(post)} />
            /* treść jeszcze się wczytuje: pusta kolumna zamiast skoku stopki pod nagłówek */
            : <div className="prose prose-article" aria-busy="true" data-content-loading="" style={{ minHeight: '100vh' }}>
                {window.contentFailed('blog', post.slug) && <window.ContentLoadError />}
              </div>}
        </div>
      </article>

      {/* formularz zaraz za treścią: czytelnik nie musi przewijać przez usługi i „Czytaj dalej” */}
      <LeadFormBand variant="post" />

      {(() => { const t = [post.category].concat(post.tags || []).join(' '); return (
        <React.Fragment>
          {window.KalkulatorTeaser && /przesy|słup|bezumowne|wynagrodzenie/i.test(t) && <window.KalkulatorTeaser setRoute={setRoute} />}
          {window.PlanAlertBand && /plan og|\bWZ\b|planowanie/i.test(t) && <window.PlanAlertBand />}
        </React.Fragment>); })()}
      {relatedServicesFor(post).length > 0 && <BlogRelatedServices slugs={relatedServicesFor(post)} setRoute={setRoute} />}

      <section className="section-py bg-light">
        <div className="wrap">
          <span className="eyebrow">Czytaj dalej</span>
          <div className="grid grid-2 mt-6" style={{ gap: '1.5rem' }}>
            {prev && <window.NavLink className="related-post" route="blogpost" slug={prev.slug}>
              <Icon name="arrow-left" size={18} />
              <div>
                <div className="small uppercase tracking-widest font-bold">{prev.iso <= post.iso ? 'Poprzedni' : 'Nowszy'}</div>
                <div className="font-bold mt-2" style={{ color: 'var(--text-main)' }}>{prev.title}</div>
              </div>
            </window.NavLink>}
            {next && <window.NavLink className="related-post related-post-next" route="blogpost" slug={next.slug}>
              <div>
                <div className="small uppercase tracking-widest font-bold">{next.iso >= post.iso ? 'Następny' : 'Starszy'}</div>
                <div className="font-bold mt-2" style={{ color: 'var(--text-main)' }}>{next.title}</div>
              </div>
              <Icon name="arrow-right" size={18} />
            </window.NavLink>}
          </div>
        </div>
      </section>
    </main>
  );
}

/* Inline **bold** → <strong> */
/* Tytuły innych wpisów wpisane w treści (jak w pakietach md) stają się linkami do tych wpisów.
   Wyrażenie budowane raz; najdłuższe tytuły pierwsze, żeby krótszy nie „zjadł” dłuższego. */
let BLOG_TITLE_RE = null, BLOG_BY_TITLE = null, BLOG_SELF = null;
function blogTitleRe() {
  if (BLOG_TITLE_RE !== null) return BLOG_TITLE_RE;
  BLOG_BY_TITLE = {};
  const titles = (window.BLOG || []).filter((p) => p.title && p.title.length >= 20).map((p) => { BLOG_BY_TITLE[p.title] = p.slug; return p.title; });
  titles.sort((a, b) => b.length - a.length);
  BLOG_TITLE_RE = titles.length ? new RegExp('(' + titles.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')') : false;
  return BLOG_TITLE_RE;
}
/* fraza „kalkulator odszkodowania za słupy” w treści wpisu → link do /kalkulator-slupy (17.12.2026; wcześniej sam adres bez linku) */
const BLOG_CALC_RE = /(kalkulator odszkodowania za słupy)/i;
function blogLinkify(text, key) {
  const c = String(text).split(BLOG_CALC_RE);
  if (c.length > 1) return c.map((s, i) => i % 2 === 1
    ? <window.NavLink key={key + '-k' + i} route="kalkulator">{s}</window.NavLink>
    : <React.Fragment key={key + '-k' + i}>{blogTitleLinks(s, key + 'k' + i)}</React.Fragment>);
  return blogTitleLinks(text, key);
}
function blogTitleLinks(text, key) {
  const re = blogTitleRe();
  if (!re) return text;
  const parts = String(text).split(re);
  if (parts.length === 1) return text;
  return parts.map((s, i) => {
    const slug = i % 2 === 1 ? BLOG_BY_TITLE[s] : null;
    if (!slug || slug === BLOG_SELF) return s;
    return <window.NavLink key={key + '-' + i} route="blogpost" slug={slug}>{s}</window.NavLink>;
  });
}
/* Linki zewnętrzne w treści (plan SEO 2.7): zapis markdown [tekst](https://adres), tylko domeny urzędowych baz prawa
   i orzeczeń; inny adres → sam tekst. Najpierw linki, potem tytuły wpisów (blogLinkify) w tekście między nimi.
   Sekcje „Źródła” linkuje scripts/link-sources.mjs. Informację „otwiera się w nowej karcie” czytnik ekranu bierze
   z jednego ukrytego elementu #ext-link-info w BlogBody (aria-describedby), żeby nie powtarzać jej w tekście strony. */
const EXT_LINK_RE = /\[([^\]\n]+)\]\((https:\/\/[^\s()]+)\)/g;
const EXT_HOSTS = new Set(['eli.gov.pl', 'isap.sejm.gov.pl', 'dziennikustaw.gov.pl', 'monitorpolski.gov.pl', 'saos.org.pl', 'www.saos.org.pl',
  'sn.pl', 'www.sn.pl', 'orzeczenia.nsa.gov.pl', 'orzeczenia.ms.gov.pl', 'trybunal.gov.pl', 'otk.trybunal.gov.pl', 'edziennik.lublin.uw.gov.pl']);
function extLinkOk(u) {
  let x; try { x = new URL(u); } catch (e) { return false; }
  if (x.protocol !== 'https:' || x.username || x.password || x.port) return false;
  const h = x.hostname.toLowerCase();
  return EXT_HOSTS.has(h) || /^orzeczenia\.[a-z0-9-]+\.(so|sa|sr)\.gov\.pl$/.test(h);
}
function blogLinks(text, key) {
  const s = String(text);
  if (s.indexOf('](https://') < 0) return blogLinkify(s, key);
  const out = []; let last = 0, n = 0;
  for (const m of s.matchAll(EXT_LINK_RE)) {
    if (m.index > last) out.push(<React.Fragment key={key + 'x' + n}>{blogLinkify(s.slice(last, m.index), key + 'x' + n)}</React.Fragment>);
    out.push(extLinkOk(m[2])
      ? <a key={key + 'a' + n} href={m[2]} rel="noopener" target="_blank" className="ext-link" aria-describedby="ext-link-info">{m[1]}</a>
      : <React.Fragment key={key + 'a' + n}>{m[1]}</React.Fragment>);
    last = m.index + m[0].length; n++;
  }
  if (last < s.length) out.push(<React.Fragment key={key + 'x' + n}>{blogLinkify(s.slice(last), key + 'x' + n)}</React.Fragment>);
  return out;
}
function blogInline(text) {
  const parts = String(text).split('**');
  if (parts.length === 1) return blogLinks(text, 't');
  return parts.map((s, i) => (i % 2 === 1 ? <strong key={i}>{blogLinks(s, 's' + i)}</strong> : <React.Fragment key={i}>{blogLinks(s, 'p' + i)}</React.Fragment>));
}

/* ============================================================
   CTA we wpisie (1.2 planu SEO, 18.11.2026): po leadzie, w ok. 40% treści i zamiast końcowego
   „Masz podobną sytuację?”. Tekst: pole `cta` wpisu, a bez niego tekst kategorii (BLOG_CATEGORIES).
   Przycisk przewija do formularza (#formularz) i wysyła cta_click (app.jsx) z nazwą miejsca z data-cta.
   ============================================================ */
const BLOG_CTA_DEFAULT = {
  'warunki-zabudowy': 'Gmina odmawia warunków zabudowy albo plan ogólny zmienia przeznaczenie działki? Opisz sprawę – w 24 h roboczych odpiszę, co możesz zrobić i ile to kosztuje.',
  'slupy-i-przesyl': 'Na działce stoi słup albo biegnie rura? Opisz sprawę – w 24 h roboczych odpiszę, czego możesz żądać od operatora i ile kosztuje prowadzenie sprawy.',
  'droga-konieczna': 'Sąsiad nie zgadza się na przejazd? Opisz sprawę – w 24 h roboczych odpiszę, co możesz zrobić i ile to kosztuje.',
  'najem': 'Najemca nie płaci albo nie chce się wyprowadzić? Opisz sprawę – w 24 h roboczych odpiszę, co możesz zrobić i ile to kosztuje.',
  'budowa': 'Masz spór z wykonawcą, urzędem albo nadzorem budowlanym? Opisz sprawę – w 24 h roboczych odpiszę, co możesz zrobić i ile to kosztuje.',
  'zakup-i-umowy': 'Kupujesz nieruchomość albo masz umowę do podpisu? Opisz sprawę – w 24 h roboczych odpiszę, co trzeba sprawdzić i ile to kosztuje.',
  'zakup-i-ksiegi': 'Coś się nie zgadza w księdze wieczystej albo w stanie prawnym działki? Opisz sprawę – w 24 h roboczych odpiszę, co możesz zrobić i ile to kosztuje.',
  'deweloper': 'Deweloper spóźnia się z odbiorem albo nie usuwa wad? Opisz sprawę – w 24 h roboczych odpiszę, co możesz zrobić i ile to kosztuje.',
  'grunty-rolne-oze': 'Kupujesz, sprzedajesz albo dzierżawisz grunt rolny? Opisz sprawę – w 24 h roboczych odpiszę, co trzeba zrobić i ile to kosztuje.',
  'wspolwlasnosc': 'Nie możecie się porozumieć co do spadku albo wspólnej nieruchomości? Opisz sprawę – w 24 h roboczych odpiszę, co możesz zrobić i ile to kosztuje.',
};
const BLOG_CTA_FALLBACK = 'Masz podobną sprawę? Opisz ją – w 24 h roboczych odpiszę, co możesz zrobić i ile to kosztuje.';
function postCtaText(post) {
  if (post.cta) return post.cta;
  const c = blogCategoryOfPost(post);
  return (c && BLOG_CTA_DEFAULT[c.id]) || BLOG_CTA_FALLBACK;
}
/* pierwsze zdanie (pytanie o problem) do krótkiego CTA po leadzie */
function ctaQuestion(t) { const m = /^[^?]*\?/.exec(t); return m ? m[0] : t; }
function goToForm(e) {
  e.preventDefault();
  const form = document.querySelector('#formularz .qual-card') || document.getElementById('formularz');
  if (!form) return;
  const top = form.getBoundingClientRect().top + window.pageYOffset - 88;
  window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
}
function PostCta({ place, text, button, short, children }) {
  return (
    <div className={'post-cta' + (short ? ' post-cta--short' : '')}>
      <p className="post-cta-text">{text}</p>
      <a href="#formularz" className="btn btn-primary post-cta-btn" data-cta={place} onClick={goToForm}>
        {button} <Icon name="arrow-right" size={16} />
      </a>
      {children}
    </div>
  );
}
const CLOSING_RE = /^Masz podobną sytuację\?/;
function blockText(b) { const v = b && b[1]; if (b && b[0] === 'download') return ''; return (Array.isArray(v) ? v.flat(2).join(' ') : String(v || '')).replace(EXT_LINK_RE, '$1'); }
/* miejsce na CTA w ok. 40% tekstu: przed najbliższym nagłówkiem H2 (nie przed FAQ), a gdy go nie ma do 75% tekstu,
   po pierwszym akapicie za progiem 40%; -1 = bez CTA (krótki wpis albo za blisko CTA końcowego) */
function midCtaIndex(blocks, closingAt) {
  const len = blocks.map((b) => blockText(b).length);
  const total = len.reduce((s, x) => s + x, 0);
  if (total < 2500) return -1;
  const end = closingAt >= 0 ? closingAt : blocks.length;
  let cum = 0, para = -1;
  for (let i = 0; i < end; i++) {
    const share = cum / total;
    const [t, v] = blocks[i];
    if (i >= 2 && share >= 0.4 && share <= 0.75 && t === 'h2' && !/Najczęstsze pytania/i.test(v)) return i;
    if (para < 0 && i >= 2 && share >= 0.4 && share <= 0.75 && i > 0 && blocks[i - 1][0] === 'p') para = i;
    if (t === 'h2' && /Najczęstsze pytania/i.test(v)) break;
    cum += len[i];
  }
  return para > 0 && para < end - 1 ? para : -1;
}

/* Article body from block list — see blog-data.jsx for the format */
function BlogBody({ blocks, service, selfSlug, cta }) {
  BLOG_SELF = selfSlug || null;
  blocks = blocks || [];
  const svc = service && window.getService ? window.getService(service) : null;
  const text = cta || BLOG_CTA_FALLBACK;
  const closingAt = blocks.findIndex((b) => b && (b[0] === 'p' || b[0] === 'quote') && CLOSING_RE.test(String(b[1])));
  const midAt = midCtaIndex(blocks, closingAt);
  /* po leadzie: pytanie z CTA + przycisk; pod nim odnośnik do głównej usługi (czytelnik trafia do usługi, zanim opuści stronę) */
  const leadCta = (
    <PostCta key="cta-lead" place="wpis-po-leadzie" text={ctaQuestion(text)} button="Opisz sprawę" short>
      {svc && <p className="post-cta-svc" data-svc-callout="">Jak prowadzę takie sprawy: <window.NavLink route="usluga" slug={svc.slug}>{svc.title}</window.NavLink>.</p>}
    </PostCta>
  );
  return (
    <div className="prose prose-article">
      {blocks.flatMap((b, i) => {
        if (i === closingAt) return [<PostCta key="cta-end" place="wpis-koniec" text={blogInline(b[1])} button="Przejdź do formularza" />];
        const el = renderBlogBlock(b, i);
        if (i === midAt) return [<PostCta key="cta-mid" place="wpis-40" text={text} button="Opisz sprawę w formularzu" />, el];
        return i === 0 ? [el, leadCta] : [el];
      })}
      <span id="ext-link-info" hidden>otwiera się w nowej karcie</span>
    </div>
  );
}
/* Listy kontrolne PDF do pobrania bez rejestracji (assets/pobierz/, generuje ręcznie scripts/build-checklists.mjs).
   Rozmiar `size` po każdym ponownym wygenerowaniu PDF: skrypt ostrzega, gdy nie zgadza się z plikiem.
   Wpis: blok ['download', '<id>'] (albo ['download', { href, title, size }]); usługa: `downloads: ['<id>']` w SERVICE_CONTENT.
   GA4: bez własnego zdarzenia. Pomiar zaawansowany GA4 sam wysyła file_download (z file_name) dla linków do .pdf;
   własne zdarzenie liczyłoby każde pobranie dwa razy. data-download-id pozwala odróżnić listę w GTM/GA4. */
const DOWNLOADS = {
  'lista-wz-przed-2027': { href: '/assets/pobierz/lista-wz-przed-2027.pdf', title: 'Warunki zabudowy przed 1.01.2027 – lista kontrolna', size: '125 KB' },
  'lista-slup-linia-rura': { href: '/assets/pobierz/lista-slup-linia-rura-na-dzialce.pdf', title: 'Słup, linia albo rura na działce – lista dokumentów i kroków', size: '125 KB' },
  'lista-odwolanie-od-wz': { href: '/assets/pobierz/lista-odwolanie-od-wz-14-dni.pdf', title: 'Odwołanie od warunków zabudowy – lista kontrolna 14 dni', size: '125 KB' },
};
function getDownload(d) {
  const item = typeof d === 'string' ? DOWNLOADS[d] : d;
  if (!item) console.error('download: brak pliku "' + d + '" w DOWNLOADS (pages.jsx)');
  return item ? { id: typeof d === 'string' ? d : item.href.split('/').pop().replace(/\.pdf$/, ''), ...item } : null;
}
function DownloadLink({ d, children }) {
  const item = getDownload(d);
  if (!item) return null;
  return <a href={item.href} download rel="noopener" data-download-id={item.id} type="application/pdf">{children || item.title}</a>;
}
function DownloadBox({ d }) {
  const item = getDownload(d);
  if (!item) return null;
  return (
    <aside className="post-download" aria-label="Lista kontrolna do pobrania">
      <Icon name="download" size={22} className="post-download-icon" />
      <div>
        <p className="post-download-eyebrow">Pobierz listę kontrolną (PDF, bez rejestracji)</p>
        <p className="post-download-title"><DownloadLink d={d} /></p>
        <p className="post-download-meta">PDF · {item.size} · do wydruku i odhaczania, bez podawania e-maila</p>
      </div>
    </aside>
  );
}
function renderBlogBlock(b, i) {
  const [t, v] = b;
  if (t === 'lead') return <p key={i} className="lead">{blogInline(v)}</p>;
  if (t === 'h2') return <h2 key={i}>{blogInline(v)}</h2>;
  if (t === 'h3') return <h3 key={i}>{blogInline(v)}</h3>;
  if (t === 'ul') return <ul key={i}>{v.map((li, k) => <li key={k}>{blogInline(li)}</li>)}</ul>;
  if (t === 'ol') return <ol key={i}>{v.map((li, k) => <li key={k}>{blogInline(li)}</li>)}</ol>;
  if (t === 'quote') return <blockquote key={i}>{blogInline(v)}</blockquote>;
  if (t === 'note') return <p key={i} className="prose-note">{blogInline(v)}</p>;
  /* narzędzie osadzone w treści: ['tool', '<id>'] → komponent z window.BLOG_TOOLS (tools.jsx), np. kalkulator ważności WZ */
  if (t === 'tool') { const Tool = (window.BLOG_TOOLS || {})[v]; return Tool ? <Tool key={i} /> : null; }
  /* lista kontrolna PDF: ['download', '<id z DOWNLOADS>'] */
  if (t === 'download') return <DownloadBox key={i} d={v} />;
  if (t === 'wzor') return <div key={i} className="prose-wzor" role="group" aria-label="Wzór pisma">{v.map((line, k) => <p key={k}>{blogInline(line)}</p>)}</div>;
  if (t === 'table') return (
    <div key={i} className="prose-table-wrap">
      <table className="prose-table">
        <thead><tr>{v[0].map((c, k) => <th key={k} scope="col">{blogInline(c)}</th>)}</tr></thead>
        <tbody>{v.slice(1).map((row, r) => <tr key={r}>{row.map((c, k) => k === 0 ? <th key={k} scope="row">{blogInline(c)}</th> : <td key={k}>{blogInline(c)}</td>)}</tr>)}</tbody>
      </table>
    </div>);
  return <p key={i}>{blogInline(v)}</p>;
}

/* Usługi powiązane z wpisem: ręczna lista wpisu (related) plus usługi, które polecają ten wpis (guides), najwyżej 4 */
function relatedServicesFor(post) {
  const out = [...(post.related || [])];
  const sc = window.SERVICE_CONTENT || {};
  Object.keys(sc).forEach((slug) => { if ((sc[slug].guides || []).includes(post.slug) && !out.includes(slug)) out.push(slug); });
  return out.filter((s) => window.getService && window.getService(s)).slice(0, 4);
}

/* Services related to the article — leads readers from the text to the right service page */
function BlogRelatedServices({ slugs, setRoute }) {
  const Card = window.SvcCard;
  const items = slugs.map((s) => window.getService && window.getService(s)).filter(Boolean);
  if (!Card || items.length === 0) return null;
  return (
    <section className="section-py bg-light">
      <div className="wrap">
        <div className="section-head--center">
          <span className="eyebrow">Powiązane usługi</span>
          <h2 className="h2 mt-4">Dotyczy Cię ten temat?</h2>
        </div>
        <div className="svc-grid mt-8" style={{ justifyContent: 'center' }}>
          {items.map((s) => <Card key={s.slug} service={s} route="usluga" slug={s.slug} />)}
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   FAQ page (grouped accordion)
   ============================================================ */
/* LEGACY — nie używać: komponent niepodpięty do routingu (app.jsx), stary model „wyceny”. Model pierwszego kontaktu: CLAUDE.md. */
function FAQPage({ setRoute }) {
  return (
    <main id="main-content" data-screen-label="06 FAQ">
      <section className="bg-light" style={{ paddingBlock: '3rem 5rem' }}>
        <div className="wrap">
          <window.NavLink className="btn-link" route="landing">
            <Icon name="arrow-left" size={16} /> Strona główna
          </window.NavLink>
          <div className="mt-8" style={{ maxWidth: '46rem', marginInline: 'auto' }}>
            <span className="eyebrow">FAQ · pytania, które usłyszysz tu pierwszy raz</span>
            <h1 className="display mt-4">
              Najczęściej<br />
              <span className="accent">zadawane pytania.</span>
            </h1>
            <p className="lead mt-6">
              Zbiór odpowiedzi na pytania, które klienci zadają mi najczęściej — pogrupowane według tematu. Jeżeli nie znajdziesz tu swojego pytania, napisz mailem.
            </p>
          </div>
        </div>
      </section>

      <section className="section-py">
        <div className="wrap" style={{ maxWidth: '56rem' }}>
          {window.FAQ_GROUPS.map((g, i) => (
            <div key={i} className="faq-group">
              <div className="faq-group-head">
                <span className="icon-tile" style={{ width: 48, height: 48 }}>
                  <Icon name={g.icon} size={22} />
                </span>
                <h2 className="h2" style={{ fontSize: 'clamp(1.5rem, 1rem + 1.5vw, 2.25rem)' }}>{g.title}</h2>
              </div>
              <FAQAccordion items={g.items} startOpen={i === 0 ? 0 : -1} />
            </div>
          ))}
        </div>
      </section>

      <ContactBlock heading="Nie ma tu Twojego pytania?" subheading="Napisz krótko — najpóźniej w ciągu dnia roboczego odpisuję z konkretną odpowiedzią." />
    </main>
  );
}

/* ============================================================
   Reusable FAQ accordion
   ============================================================ */
function FAQAccordion({ items, startOpen = -1 }) {
  const [open, setOpen] = useState(startOpen);
  const uid = React.useId(); /* unique panel ids when a page has several accordions */
  return (
    <div className="faq-acc mt-6 flex-col gap-3">
      {items.map((f, i) => (
        <div
          key={i}
          className="faq-acc-item"
          data-open={open === i}
        >
          <button
            onClick={() => setOpen(open === i ? -1 : i)}
            aria-expanded={open === i}
            aria-controls={`faq-panel-${uid}-${i}`}>
            <span>{f.q}</span>
            <span className="faq-acc-icon" aria-hidden="true">
              <Icon name="plus" size={18} />
            </span>
          </button>
          {/* every answer stays in the HTML (crawlers, AI, find-in-page); closed ones are hidden */}
          <div className="anim-fade-up faq-acc-body" id={`faq-panel-${uid}-${i}`} hidden={open !== i}>{f.a}</div>
        </div>
      ))}
    </div>
  );
}

/* ============================================================
   Blog teaser (home)
   ============================================================ */
function BlogTeaser({ setRoute }) {
  return (
    <section className="section-py bg-light">
      <div className="wrap">
        <div className="services-head">
          <div>
            <span className="eyebrow">Skarbnica wiedzy</span>
            <h2 className="display mt-4">
              Z notatnika kancelarii.
            </h2>
          </div>
          <div className="services-head-side">
            <p className="lead">Krótkie teksty o tym, co zmienia się w prawie nieruchomości i co ma znaczenie dla osób, które kupują, sprzedają lub wynajmują.</p>
            <window.NavLink className="btn-link mt-4" route="blog">
              Zobacz wszystkie <Icon name="arrow-right" size={14} />
            </window.NavLink>
          </div>
        </div>
        <div className="grid grid-3 mt-12" style={{ gap: 'var(--d-gap)' }}>
          {window.BLOG.map((post) => <BlogTeaserCard key={post.slug} post={post} />)}
        </div>
      </div>
    </section>
  );
}

/* One blog card: home teaser and the „Poradniki” module on service and pillar pages (service-pages.jsx) */
function BlogTeaserCard({ post }) {
  return (
    <window.NavLink className={'card card-hover blog-teaser-card' + (post.cover ? ' blog-teaser-card--photo' : '')} route="blogpost" slug={post.slug} style={{ textAlign: 'left' }}>
      {post.cover && <span className="blog-teaser-photo" aria-hidden="true"><img {...coverImg(post.cover, COVER_SIZES_CARD)} alt="" width="1200" height="654" loading="lazy" decoding="async" /></span>}
      <span className="tag tag-info">{post.category}</span>
      <h3 className="font-bold mt-4" style={{ color: 'var(--text-main)', fontSize: '1.125rem', lineHeight: 1.3 }}>{post.title}</h3>
      <div className="small mt-4 flex items-center gap-2">
        <span>{post.date}</span>
        <span>·</span>
        <span>{post.readTime} czytania</span>
      </div>
      <div className="blog-teaser-arrow">
        <Icon name="arrow-up-right" size={16} />
      </div>
    </window.NavLink>
  );
}

/* ============================================================
   FAQ teaser (home) — first group only
   ============================================================ */
function FAQTeaser({ setRoute }) {
  const group = window.FAQ_GROUPS[0];
  return (
    <section className="section-py">
      <div className="wrap">
        <div className="faq-teaser-grid">
          <div>
            <span className="eyebrow">FAQ</span>
            <h2 className="display mt-4" style={{ fontSize: 'clamp(2rem, 1rem + 3vw, 3.5rem)' }}>
              Pytania,<br />
              <span className="italic" style={{ color: 'var(--text-body)' }}>na które od razu odpowiadam.</span>
            </h2>
            <p className="lead mt-6">
              Krótkie odpowiedzi na pytania, które słyszę najczęściej. Pełna lista — w sekcji FAQ.
            </p>
            <window.NavLink className="btn-link mt-6" route="faq">
              Wszystkie pytania <Icon name="arrow-right" size={14} />
            </window.NavLink>
          </div>
          <div>
            <FAQAccordion items={group.items.slice(0, 4)} startOpen={0} />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   Kontakt page (standalone)
   ============================================================ */
function KontaktPage({ setRoute }) {
  return (
    <main id="main-content" data-screen-label="07 Kontakt">
      <section className="bg-light relative overflow-hidden" style={{ paddingBlock: '3rem 2.5rem' }}>
        {window.PhotoBg && <window.PhotoBg name="kontakt-lublin" eager />}
        <div className="wrap relative" style={{ zIndex: 2 }}>
          <window.NavLink className="btn-link" route="landing">
            <Icon name="arrow-left" size={16} /> Strona główna
          </window.NavLink>
          <div className="mt-8" style={{ maxWidth: '48rem', marginInline: 'auto' }}>
            <span className="eyebrow">Kontakt</span>
            <h1 className="display mt-4">Napisz — odpiszę<br /><span className="italic" style={{ color: 'var(--text-body)' }}>w ciągu 24 h roboczych.</span></h1>
            <p className="lead mt-6">Kontakt prowadzę przede wszystkim mailowo, w pełni zdalnie. Najprościej opisać sprawę w formularzu „Wstępna analiza sprawy”: w ciągu 24 h roboczych odpiszę, co trzeba zrobić, i prześlę ofertę z ceną i terminem.</p>
            <div className="flex gap-3 mt-8" style={{ flexWrap: 'wrap' }}>
              <button className="btn btn-primary" onClick={() => window.spScrollToForm && window.spScrollToForm()}>
                Opisz swoją sprawę <Icon name="arrow-right" size={16} />
              </button>
              <a className="btn btn-secondary" href="mailto:maciej.muzyka@mecenasodnieruchomosci.pl" data-place="kontakt">
                Napisz e-mail
              </a>
            </div>
          </div>
        </div>
      </section>
      <LeadFormBand />
      {window.MapSection && <window.MapSection />}
    </main>
  );
}

Object.assign(window, {
  HomePage, UslugiPage, ServiceDetailPage,
  BlogPage, BlogPostPage, BlogCategoryPage,
  BLOG_CATEGORIES, getBlogCategory, blogCategoryOfPost, postsInCategory, blogByNewest, blogCoverAlt,
  FAQPage, FAQAccordion,
  KontaktPage, LeadFormBand, BlogTeaserCard, goToForm,
  DOWNLOADS, DownloadLink,
});
