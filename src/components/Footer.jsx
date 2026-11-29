import Github from './GithubIcon';
import { ArrowUp } from 'lucide-react';
import Logo from './Logo';
import { hosting } from '../data/cloudProviders';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <a href="#hero" className="brand">
            <Logo size={26} />
            <span className="brand-name">EdgeFlow</span>
          </a>
          <p>One Commit. A World of Possibilities.</p>
        </div>
        <p className="footer-note">
          Built with React, Vite and GSAP. Hosted on {hosting.service} ({hosting.plan}, {hosting.region}), deployed by GitHub Actions.
          Pipeline and globe visuals are educational illustrations; live values on this page are measured in your browser.
        </p>
        <div className="footer-links">
          <a href={hosting.repositoryUrl} target="_blank" rel="noreferrer">
            <Github size={16} aria-hidden="true" /> Repository
          </a>
          <a href="#hero">
            <ArrowUp size={16} aria-hidden="true" /> Back to top
          </a>
        </div>
      </div>
      <div className="container footer-bottom">
        <span className="mono">© {new Date().getFullYear()} EdgeFlow · Cloud Computing Task 1</span>
      </div>
    </footer>
  );
}
