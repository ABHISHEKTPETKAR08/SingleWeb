import { useRef, useState } from 'react';
import { Info, Terminal } from 'lucide-react';
import { ScrollTrigger, useGsap, MQ } from '../animations/gsapConfig';
import { revealHeadlines, revealOnScroll } from '../animations/scrollAnimations';
import SectionHeading from '../components/SectionHeading';
import { pipelineStages } from '../data/pipelineStages';
import { hosting } from '../data/cloudProviders';

const LAST = pipelineStages.length - 1;

export default function PipelineSection() {
  const ref = useRef(null);
  const trackRef = useRef(null);
  const triggerRef = useRef(null);
  const lastIdx = useRef(0);
  const [active, setActive] = useState(0);

  useGsap(ref, (mm) => {
    const drive = (self) => {
      const p = self.progress;
      trackRef.current?.style.setProperty('--progress', p.toFixed(4));
      const idx = Math.min(LAST, Math.floor(p * LAST + 0.15));
      if (idx !== lastIdx.current) {
        lastIdx.current = idx;
        setActive(idx);
      }
    };

    mm.add(MQ.motion, () => {
      revealHeadlines(ref.current);
      revealOnScroll(ref.current);
    });

    // Desktop: pin the section and scrub through the stages horizontally.
    mm.add(MQ.desktopMotion, () => {
      triggerRef.current = ScrollTrigger.create({
        trigger: ref.current,
        start: 'top top',
        end: () => `+=${window.innerHeight * 1.6}`,
        pin: true,
        scrub: 0.5,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: drive,
      });
      return () => {
        triggerRef.current = null;
      };
    });

    // Mobile: no pinning; the vertical line fills as the list scrolls past.
    mm.add(MQ.mobileMotion, () => {
      ScrollTrigger.create({
        trigger: trackRef.current,
        start: 'top 65%',
        end: 'bottom 55%',
        scrub: 0.4,
        onUpdate: drive,
      });
    });
  });

  const select = (i) => {
    const st = triggerRef.current;
    if (st) {
      // While pinned, jump the scroll position to the chosen stage so the
      // timeline, the progress bar and the panel stay in sync.
      const y = st.start + (i / LAST) * (st.end - st.start) - (i === 0 ? 0 : 1);
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
    lastIdx.current = i;
    setActive(i);
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      select(Math.min(LAST, active + 1));
      document.getElementById(`stage-${pipelineStages[Math.min(LAST, active + 1)].id}`)?.focus();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      select(Math.max(0, active - 1));
      document.getElementById(`stage-${pipelineStages[Math.max(0, active - 1)].id}`)?.focus();
    }
  };

  const stage = pipelineStages[active];
  const StageIcon = stage.icon;

  return (
    <section id="pipeline" className="section pipeline-section" ref={ref} aria-labelledby="pipeline-title">
      {/* The glow is a background on the section itself: a separate full-screen
          layer inside a pinned element is reported as a layout shift. */}
      <div className="container pipeline-inner">
        <SectionHeading
          id="pipeline-title"
          index="03"
          eyebrow="The Journey"
          title="One commit sets"
          accent="everything in motion."
          lead="Continuous integration and continuous deployment turn a git push into a live website, with no manual uploads. Scroll or select a stage to follow it."
          align="center"
        />

        <div
          className="pipeline-track"
          ref={trackRef}
          style={{ '--active-progress': (active / LAST).toFixed(4) }}
          role="tablist"
          aria-label="CI/CD pipeline stages"
          onKeyDown={onKeyDown}
        >
          <div className="pipeline-rail" aria-hidden="true">
            <div className="pipeline-rail-fill" />
            <div className="pipeline-packet-track">
              <div className="pipeline-packet" />
            </div>
          </div>
          {pipelineStages.map((s, i) => {
            const Icon = s.icon;
            const state = i < active ? 'is-done' : i === active ? 'is-active' : '';
            return (
              <button
                key={s.id}
                id={`stage-${s.id}`}
                type="button"
                role="tab"
                aria-selected={i === active}
                aria-controls="pipeline-panel"
                tabIndex={i === active ? 0 : -1}
                className={`pipeline-node ${state}`}
                onClick={() => select(i)}
              >
                <span className="node-orb">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <span className="node-step mono">0{i + 1}</span>
                <span className="node-label">{s.label}</span>
              </button>
            );
          })}
        </div>

        <div className="pipeline-panel glass" id="pipeline-panel" role="tabpanel" aria-live="polite" aria-labelledby={`stage-${stage.id}`}>
          <div className="panel-icon">
            <StageIcon size={26} aria-hidden="true" />
          </div>
          <div className="panel-body">
            <p className="mono panel-step">
              Stage {active + 1} of {pipelineStages.length}
            </p>
            <h3>{stage.title}</h3>
            <p>{stage.description}</p>
            <p className="panel-command mono">
              <Terminal size={14} aria-hidden="true" /> {stage.command}
            </p>
          </div>
        </div>

        <p className="pipeline-note">
          <Info size={15} aria-hidden="true" />
          <span>
            This pipeline is an educational illustration. The real deployments of this site are run by the GitHub Actions workflow in{' '}
            <a href={`${hosting.repositoryUrl}/blob/main/${hosting.workflowPath}`} target="_blank" rel="noreferrer" className="mono">
              {hosting.workflowPath}
            </a>
            , whose actual results are shown in the Azure section below.
          </span>
        </p>
      </div>
    </section>
  );
}
