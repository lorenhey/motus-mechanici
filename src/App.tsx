import { HashRouter, Routes, Route, Link } from 'react-router-dom';
import Catalog from './pages/Catalog';
import MechanismDetail from './pages/MechanismDetail';
import { useTheme, type ThemePreference } from './theme';

const THEME_OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
];

function App() {
  const { preference, setPreference } = useTheme();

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
                Kinematic reconstructions from Gardner D. Hiscox (1899 / 1921)
              </p>
            </div>

            <div className="header-controls">
              <nav aria-label="Primary">
                <Link to="/" className="nav-link">
                  Index
                </Link>
              </nav>

              <div className="theme-switcher" role="group" aria-label="Color theme">
                {THEME_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    className={`theme-btn ${preference === opt.value ? 'is-active' : ''}`}
                    aria-pressed={preference === opt.value}
                    onClick={() => setPreference(opt.value)}
                  >
                    {opt.label}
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
            <p>
              Historical descriptions adapted from Gardner D. Hiscox,{' '}
              <em>Mechanical Movements, Powers, Devices, and Appliances</em> (1899 / 1921, Public
              Domain).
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
          </div>
        </footer>
      </div>
    </HashRouter>
  );
}

export default App;
