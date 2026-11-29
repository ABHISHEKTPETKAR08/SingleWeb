import { lazy, Suspense, useRef } from 'react';
import { Zap, Network, ShieldCheck, Info } from 'lucide-react';
import { useGsap, MQ } from '../animations/gsapConfig';
import { parallax } from '../animations/parallax';
import { revealHeadlines, revealOnScroll, sectionEntrance } from '../animations/scrollAnimations';
import { useInView } from '../hooks/useInView';
import SectionHeading from '../components/SectionHeading';

// The globe (and its land-mask data) is only downloaded when the section approaches.
const Globe = lazy(() => import('../components/Globe'));

const concepts = [
  {
    icon: Network,
    title: 'Content Delivery Network',
    text: 'A CDN keeps copies of static files – HTML, CSS, JavaScript, fonts – on servers spread around the world, so each visitor downloads them from somewhere nearby instead of one distant origin.',
  },
  {
    icon: Zap,
    title: 'Edge computing',
    text: 'The “edge” is the part of the network closest to users. Serving and processing requests there cuts round-trip latency, which makes pages appear faster everywhere.',
  },
  {
    icon: ShieldCheck,
    title: 'Resilience by distribution',
    text: 'With many delivery points, traffic spikes are spread out and a single location going down does not take the whole site offline.',
  },
];

export default function EdgeSection() {
  const ref = useRef(null);
  const globeHost = useRef(null);
  const near = useInView(globeHost, { rootMargin: '600px 0px', once: true });

  useGsap(ref, (mm) => {
    mm.add(MQ.motion, () => {
      sectionEntrance(ref.current);
      revealHeadlines(ref.current);
      revealOnScroll(ref.current);
      parallax(ref.current, { intensity: 0.5 });
    });
  });

  return (
    <section id="edge" className="section edge-section" ref={ref} aria-labelledby="edge-title">
      <div className="section-atmosphere" aria-hidden="true">
        <div className="glow glow-right" />
      </div>
      <div className="container split split-reverse">
        <div className="split-visual">
          <div className="globe-wrap" ref={globeHost} data-speed="-0.25">
            <div className="globe-halo" aria-hidden="true" />
            {near ? (
              <Suspense fallback={<div className="globe-placeholder" aria-hidden="true" />}>
                <Globe />
              </Suspense>
            ) : (
              <div className="globe-placeholder" aria-hidden="true" />
            )}
            <span className="globe-chip chip-a mono" aria-hidden="true">
              <i /> edge node
            </span>
            <span className="globe-chip chip-b mono" aria-hidden="true">
              <i className="is-origin" /> origin
            </span>
          </div>
          <p className="visual-note">
            <Info size={14} aria-hidden="true" /> Educational visualization. Locations are illustrative and do not represent
            live Azure data-centre or edge locations.
          </p>
        </div>

        <div className="split-copy">
          <SectionHeading
            id="edge-title"
            index="04"
            eyebrow="The World"
            title="Closer to every"
            accent="user on Earth."
            lead="A website served from one data centre is fast for people nearby and slower for everyone else. Edge delivery copies its files around the world so a visitor in Bengaluru, Berlin or Boston gets them from a nearby point."
          />
          <div className="concept-list">
            {concepts.map(({ icon: Icon, title, text }, i) => (
              <article className="concept glass" key={title} data-reveal data-reveal-delay={0.1 * i}>
                <span className="concept-icon">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </article>
            ))}
          </div>
          <p className="fine-print" data-reveal>
            Honest note: this project runs on a single Azure App Service Free (F1) instance in Central India and does{' '}
            <strong>not</strong> use a CDN. Azure Front Door or Azure CDN would add real edge delivery, but they are paid
            services, so they are explained here rather than used.
          </p>
        </div>
      </div>
    </section>
  );
}
