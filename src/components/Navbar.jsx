import Github from './GithubIcon';
import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import Logo from './Logo';
import { hosting } from '../data/cloudProviders';

export default function Navbar({ sections, active, scrolled }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const onResize = () => window.innerWidth >= 900 && setOpen(false);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    document.body.classList.add('menu-open');
    return () => {
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
      document.body.classList.remove('menu-open');
    };
  }, [open]);

  return (
    <header className={`navbar ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''}`}>
      <nav className="navbar-inner" aria-label="Primary">
        <a href="#hero" className="brand" onClick={() => setOpen(false)}>
          <Logo />
          <span className="brand-name">EdgeFlow</span>
        </a>

        <ul className="nav-links" id="nav-links">
          {sections.map((s, i) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                className={active === s.id ? 'is-active' : ''}
                aria-current={active === s.id ? 'true' : undefined}
                onClick={() => setOpen(false)}
              >
                <span className="nav-index">0{i + 1}</span>
                {s.label}
              </a>
            </li>
          ))}
          <li className="nav-mobile-only">
            <a href={hosting.repositoryUrl} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>
              <Github size={16} aria-hidden="true" /> Source on GitHub
            </a>
          </li>
        </ul>

        <div className="nav-actions">
          <a className="nav-github" href={hosting.repositoryUrl} target="_blank" rel="noreferrer" aria-label="Source code on GitHub">
            <Github size={18} aria-hidden="true" />
          </a>
          <button
            type="button"
            className="nav-toggle"
            aria-expanded={open}
            aria-controls="nav-links"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </nav>
    </header>
  );
}
