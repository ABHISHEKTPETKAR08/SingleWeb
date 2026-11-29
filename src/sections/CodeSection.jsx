import { useRef } from 'react';
import { FileCode2, MonitorPlay, GitBranch, TestTube2 } from 'lucide-react';
import { gsap, useGsap, MQ } from '../animations/gsapConfig';
import { parallax, pointerTilt } from '../animations/parallax';
import { revealHeadlines, revealOnScroll, sectionEntrance } from '../animations/scrollAnimations';
import SectionHeading from '../components/SectionHeading';
import CodeEditor from '../components/CodeEditor';

const symbols = [
  { label: 'HTML', glyph: '</>', cls: 'sym-html', speed: 0.9, style: { left: '-4%', top: '8%' } },
  { label: 'CSS', glyph: '{ }', cls: 'sym-css', speed: 0.5, style: { right: '-3%', top: '2%' } },
  { label: 'JS', glyph: 'JS', cls: 'sym-js', speed: 1.1, style: { right: '2%', bottom: '14%' } },
  { label: 'Git', glyph: null, cls: 'sym-git', speed: 0.7, style: { left: '2%', bottom: '4%' } },
];

const steps = [
  { icon: FileCode2, title: 'Write', text: 'Build components in HTML, CSS and JavaScript with React.' },
  { icon: MonitorPlay, title: 'Preview', text: 'The Vite dev server reloads the browser on every save.' },
  { icon: TestTube2, title: 'Verify', text: 'Run a production build locally to catch errors early.' },
  { icon: GitBranch, title: 'Commit', text: 'Git captures each change as a versioned snapshot.' },
];

export default function CodeSection() {
  const ref = useRef(null);

  useGsap(ref, (mm) => {
    mm.add(MQ.motion, () => {
      sectionEntrance(ref.current);
      revealHeadlines(ref.current);
      revealOnScroll(ref.current);
      parallax(ref.current, { intensity: 0.6 });
      gsap.from('.laptop', {
        rotateX: 28,
        y: 80,
        autoAlpha: 0,
        duration: 1.4,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.laptop', start: 'top 85%', once: true },
      });
      return pointerTilt(ref.current.querySelector('.laptop-tilt'), { max: 6 });
    });
  });

  return (
    <section id="code" className="section code-section" ref={ref} aria-labelledby="code-title">
      <div className="section-atmosphere" aria-hidden="true">
        <div className="glow glow-left" />
      </div>
      <div className="container split">
        <div className="split-copy">
          <SectionHeading
            id="code-title"
            index="02"
            eyebrow="The Beginning"
            title="Every journey starts"
            accent="with a single line."
            lead="Before anything reaches the cloud, a developer builds the application on their own machine: writing components, previewing them instantly in a local dev server and shaping every detail until it feels right."
          />
          <ol className="step-list">
            {steps.map(({ icon: Icon, title, text }, i) => (
              <li key={title} data-reveal data-reveal-delay={0.08 * i}>
                <span className="step-icon">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="split-visual">
          <div className="laptop-scene">
            {symbols.map((s) => (
              <span key={s.label} className={`code-symbol ${s.cls}`} style={s.style} data-speed={s.speed} aria-hidden="true">
                {s.glyph ? (
                  <b className="mono">{s.glyph}</b>
                ) : (
                  <GitBranch size={22} />
                )}
                <small className="mono">{s.label}</small>
              </span>
            ))}
            <div className="laptop-tilt">
              <div className="laptop">
                <div className="laptop-screen">
                  <div className="laptop-camera" aria-hidden="true" />
                  <CodeEditor />
                </div>
                <div className="laptop-base" aria-hidden="true">
                  <div className="laptop-notch" />
                </div>
              </div>
              <div className="laptop-shadow" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
