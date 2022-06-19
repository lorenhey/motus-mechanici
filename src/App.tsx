import { HashRouter, Routes, Route, Link } from 'react-router-dom';
import Catalog from './pages/Catalog';
import MechanismDetail from './pages/MechanismDetail';
import { useTheme, type ThemePreference } from './theme';
import { LanguageProvider, useLang, type Lang } from './i18n';

const THEME_OPTIONS: { value: ThemePreference; labelEs: string; labelEn: string }[] = [
  { value: 'system', labelEs: 'Sistema', labelEn: 'System' },
  { value: 'dark', labelEs: 'Oscuro', labelEn: 'Dark' },
  { value: 'light', labelEs: 'Claro', labelEn: 'Light' },
];

const LANG_OPTIONS: { value: Lang; label: string }[] = [
  { value: 'es', label: 'ES' },
  { value: 'en', label: 'EN' },
];

function AppShell() {
  const { preference, setPreference } = useTheme();
  const { lang, setLang } = useLang();

  return (
    <HashRouter>
      <div className="site-shell">
        <header className="site-header">
          <div className="site-header-inner">
            <div className="masthead-brand">
              <h1 className="site-title">
                <Link to="/">MOTUS MECHANICI</Link>
              </h1>
              <p className="site-subtitle">
                {lang === 'es'
                  ? 'Reconstrucciones cinemáticas de Gardner D. Hiscox (1899 / 1921)'
                  : 'Kinematic reconstructions from Gardner D. Hiscox (1899 / 1921)'}
              </p>
            </div>

            <div className="header-controls">
              <nav aria-label={lang === 'es' ? 'Navegación principal' : 'Primary'}>
                <Link to="/" className="nav-link">
                  {lang === 'es' ? 'Índice' : 'Index'}
                </Link>
              </nav>

              <div
                className="theme-switcher"
                role="group"
                aria-label={lang === 'es' ? 'Idioma' : 'Language'}
              >
                {LANG_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    className={`theme-btn ${lang === opt.value ? 'is-active' : ''}`}
                    aria-pressed={lang === opt.value}
                    onClick={() => setLang(opt.value)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div
                className="theme-switcher"
                role="group"
                aria-label={lang === 'es' ? 'Tema de color' : 'Color theme'}
              >
                {THEME_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    className={`theme-btn ${preference === opt.value ? 'is-active' : ''}`}
                    aria-pressed={preference === opt.value}
                    onClick={() => setPreference(opt.value)}
                  >
                    {lang === 'es' ? opt.labelEs : opt.labelEn}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </header>

        <main className="site-main">
          <Routes>
            <Route path="/" element={<Catalog />} />
            <Route path="/mechanisms/:id" element={<MechanismDetail />} />
          </Routes>
        </main>

        <footer className="site-footer">
          <div className="site-footer-inner">
            {lang === 'es' ? (
              <>
                <p>
                  Descripciones históricas adaptadas de Gardner D. Hiscox,{' '}
                  <em>Mechanical Movements, Powers, Devices, and Appliances</em> (1899 / 1921,
                  Dominio Público).
                </p>
                <p>
                  Código original, motor cinemático e interfaz web dedicados al{' '}
                  <a
                    href="https://creativecommons.org/publicdomain/zero/1.0/"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Dominio Público — CC0 1.0 Universal
                  </a>{' '}
                  (
                  <a
                    href="https://github.com/lorenhey/motus-mechanici/blob/master/LICENSE"
                    target="_blank"
                    rel="noreferrer"
                  >
                    LICENSE
                  </a>
                  ). Las bibliotecas externas conservan sus licencias originales.{' '}
                  <a
                    href="https://github.com/lorenhey/motus-mechanici"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Repositorio fuente
                  </a>
                  .
                </p>
              </>
            ) : (
              <>
                <p>
                  Historical descriptions adapted from Gardner D. Hiscox,{' '}
                  <em>Mechanical Movements, Powers, Devices, and Appliances</em> (1899 / 1921,
                  Public Domain).
                </p>
                <p>
                  Original code, kinematic engine, and web interface dedicated to the{' '}
                  <a
                    href="https://creativecommons.org/publicdomain/zero/1.0/"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Public Domain — CC0 1.0 Universal
                  </a>{' '}
                  (
                  <a
                    href="https://github.com/lorenhey/motus-mechanici/blob/master/LICENSE"
                    target="_blank"
                    rel="noreferrer"
                  >
                    LICENSE
                  </a>
                  ). External runtime libraries retain their original licenses.{' '}
                  <a
                    href="https://github.com/lorenhey/motus-mechanici"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Source repository
                  </a>
                  .
                </p>
              </>
            )}
          </div>
        </footer>
      </div>
    </HashRouter>
  );
}

function App() {
  return (
    <LanguageProvider>
      <AppShell />
    </LanguageProvider>
  );
}

export default App;
