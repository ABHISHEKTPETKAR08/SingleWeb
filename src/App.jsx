import { useEffect } from 'react';
import { ScrollTrigger } from './animations/gsapConfig';
import Navbar from './components/Navbar';
import ScrollProgress from './components/ScrollProgress';
import CustomCursor from './components/CustomCursor';
import Footer from './components/Footer';
import HeroSection from './sections/HeroSection';
import CodeSection from './sections/CodeSection';
import PipelineSection from './sections/PipelineSection';
import EdgeSection from './sections/EdgeSection';
import SecuritySection from './sections/SecuritySection';
import DeploymentSection from './sections/DeploymentSection';
import { useScrollProgress } from './hooks/useScrollProgress';

const SECTIONS = [
  { id: 'hero', label: 'Cloud' },
  { id: 'code', label: 'Code' },
  { id: 'pipeline', label: 'Pipeline' },
  { id: 'edge', label: 'Edge' },
  { id: 'security', label: 'HTTPS' },
  { id: 'deploy', label: 'Azure' },
];
const IDS = SECTIONS.map((s) => s.id);

export default function App() {
  const { progress, active, scrolled } = useScrollProgress(IDS);

  useEffect(() => {
    // Fonts change text metrics; recalculate trigger positions once they load.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    // Honour a deep link such as /#security after layout and pinning settle.
    if (window.location.hash) {
      const el = document.getElementById(window.location.hash.slice(1));
      if (el) setTimeout(() => el.scrollIntoView(), 150);
    }
  }, []);

  return (
    <>
      <a className="skip-link" href="#code">
        Skip to content
      </a>
      <ScrollProgress progress={progress} />
      <CustomCursor />
      <Navbar sections={SECTIONS} active={active} scrolled={scrolled} />
      <main>
        <HeroSection />
        <CodeSection />
        <PipelineSection />
        <EdgeSection />
        <SecuritySection />
        <DeploymentSection />
      </main>
      <Footer />
    </>
  );
}
