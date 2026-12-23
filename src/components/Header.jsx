const NAV = [
  ['/', 'Inicio'],
  ['/repaso', 'Repaso'],
  ['/simulacro', 'Simulacro'],
  ['/tarjetas', 'Tarjetas'],
];

export default function Header({ path }) {
  return (
    <header className="header">
      <div className="header-inner">
        <a href="#/" className="logo" aria-label="AI Practitioner, inicio">
          <span className="logo-mark">AI</span>
          <span className="logo-text">
            practitioner<span className="logo-dot">.</span>
          </span>
          <span className="logo-sub">repaso AIF-C01</span>
        </a>
        <nav className="nav">
          {NAV.map(([p, label]) => (
            <a key={p} href={`#${p}`} className={`nav-link ${path === p ? 'is-active' : ''}`}>
              {label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
