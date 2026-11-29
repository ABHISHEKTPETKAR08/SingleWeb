import { useRef } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { gsap, useGsap, MQ } from '../animations/gsapConfig';
import { parallax, pointerTilt } from '../animations/parallax';
import HeroCloud from '../components/HeroCloud';
import Particles from '../components/Particles';
import MagneticButton from '../components/MagneticButton';
import SplitWords from '../components/SplitWords';

const floaters = [
  { label: 'git push', x: '8%', y: '22%', speed: 0.6 },
  { label: '</>', x: '86%', y: '18%', speed: 0.9 },
  { label: 'dist/', x: '12%', y: '70%', speed: 0.4 },
  { label: 'https://', x: '82%', y: '66%', speed: 0.7 },
  { label: 'npm run build', x: '70%', y: '84%', speed: 0.3 },
];

export default function HeroSection() {
  const ref = useRef(null);

  useGsap(ref, (mm) => {
    mm.add(MQ.motion, () => {
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
      tl.from('.hero-cloud', { autoAlpha: 0, scale: 0.86, y: 40, duration: 1.6 })
        .from('.hero-title .word > span', { yPercent: 110, duration: 1.2, stagger: 0.07 }, '-=1.1')
        .from('.hero-kicker, .hero-sub, .hero-actions', { autoAlpha: 0, y: 24, stagger: 0.12, duration: 1 }, '-=0.8')
        .from('.hero-floater', { autoAlpha: 0, scale: 0.8, stagger: 0.08, duration: 0.8 }, '-=0.8')
        .from('.scroll-indicator', { autoAlpha: 0, duration: 0.8 }, '-=0.4');

      // Cloud drifts up and recedes as you scroll out of the hero.
      gsap.to('.hero-cloud-wrap', {
        yPercent: -18,
        scale: 0.92,
        ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: 0.6 },
      });
      gsap.to('.hero-copy', {
        y: -60,
        autoAlpha: 0.2,
        ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'center center', end: 'bottom top', scrub: 0.6 },
      });
      parallax(ref.current, { trigger: ref.current, intensity: 0.8 });

      return pointerTilt(ref.current.querySelector('.hero-cloud-tilt'), { max: 10 });
    });
  });

  return (
    <section id="hero" className="section hero" ref={ref} aria-labelledby="hero-title">
      <div className="section-atmosphere hero-atmosphere" aria-hidden="true">
        <div className="glow glow-a" />
        <div className="glow glow-b" />
        <div className="hero-grid" />
      </div>
      <Particles />

      <div className="hero-floaters" aria-hidden="true">
        {floaters.map((f) => (
          <span key={f.label} className="hero-floater mono" style={{ left: f.x, top: f.y }} data-speed={f.speed}>
            {f.label}
          </span>
        ))}
      </div>

      <div className="container hero-stage">
        <div className="hero-cloud-wrap">
          <div className="hero-cloud-tilt">
            <HeroCloud />
          </div>
        </div>

        <div className="hero-copy">
          <p className="hero-kicker mono">
            <span className="pulse-dot" aria-hidden="true" /> One Commit. A World of Possibilities.
          </p>
          <h1 className="hero-title" id="hero-title">
            <SplitWords text="From Code to Cloud." />
            <br />
            <SplitWords text="Beyond Boundaries." className="text-gradient" />
          </h1>
          <p className="hero-sub">Discover the journey of a website from a developer&rsquo;s screen to the world.</p>
          <div className="hero-actions">
            <MagneticButton href="#code" variant="primary">
              Explore the journey <ArrowRight size={18} aria-hidden="true" />
            </MagneticButton>
            <MagneticButton href="#deploy" variant="ghost">
              See it live on Azure
            </MagneticButton>
          </div>
        </div>
      </div>

      <a href="#code" className="scroll-indicator" aria-label="Scroll to the next section">
        <span className="scroll-mouse" aria-hidden="true">
          <span className="scroll-wheel" />
        </span>
        <span className="mono">Scroll</span>
        <ArrowDown size={14} aria-hidden="true" />
      </a>
    </section>
  );
}
