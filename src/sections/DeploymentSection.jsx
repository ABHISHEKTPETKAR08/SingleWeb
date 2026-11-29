import Github from '../components/GithubIcon';
import { useEffect, useRef, useState } from 'react';
import {
  Workflow, Cloud, Globe2, Users, CheckCircle2, CircleDashed, ExternalLink, GitCommitHorizontal,
  ArrowUp, Lock, RefreshCw, Info,
} from 'lucide-react';
import { gsap, useGsap, MQ } from '../animations/gsapConfig';
import { revealHeadlines, revealOnScroll, sectionEntrance } from '../animations/scrollAnimations';
import { usePerformanceMetrics } from '../hooks/usePerformanceMetrics';
import SectionHeading from '../components/SectionHeading';
import MetricCard from '../components/MetricCard';
import MagneticButton from '../components/MagneticButton';
import Particles from '../components/Particles';
import { hosting, freePlanFacts } from '../data/cloudProviders';
import { buildInfo, commitUrl, runUrl, fetchLiveBuildInfo } from '../utils/buildInfo';
import { readPageSecurity } from '../utils/security';
import { formatBytes, formatMs, protocolLabel, NOT_AVAILABLE } from '../utils/performance';

const architecture = [
  { icon: Github, title: 'GitHub', sub: 'main branch' },
  { icon: Workflow, title: 'GitHub Actions', sub: 'npm ci · vite build' },
  { icon: Cloud, title: 'Azure Static Web Apps', sub: 'Free plan' },
  { icon: Globe2, title: 'Global distribution', sub: 'static content' },
  { icon: Users, title: 'Users', sub: 'over HTTPS' },
];

function InfoRow({ label, children }) {
  return (
    <div className="info-row">
      <dt className="mono">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export default function DeploymentSection() {
  const ref = useRef(null);
  const { vitals, navigation } = usePerformanceMetrics();
  const [page] = useState(readPageSecurity);
  const [live, setLive] = useState({ state: 'loading', data: null });

  useEffect(() => {
    const controller = new AbortController();
    fetchLiveBuildInfo(controller.signal)
      .then((data) => setLive({ state: 'ready', data }))
      .catch((e) => e.name !== 'AbortError' && setLive({ state: 'unavailable', data: null }));
    return () => controller.abort();
  }, []);

  useGsap(ref, (mm) => {
    mm.add(MQ.motion, () => {
      sectionEntrance(ref.current);
      revealHeadlines(ref.current);
      revealOnScroll(ref.current);
      gsap.from('.arch-node', {
        y: 30,
        autoAlpha: 0,
        stagger: 0.12,
        duration: 0.9,
        scrollTrigger: { trigger: '.arch-flow', start: 'top 85%', once: true },
      });
      gsap.from('.arch-link', {
        scaleX: 0,
        transformOrigin: 'left center',
        stagger: 0.12,
        duration: 0.8,
        delay: 0.2,
        scrollTrigger: { trigger: '.arch-flow', start: 'top 85%', once: true },
      });
    });
  });

  const onAzure = Boolean(page?.isAzureStaticWebApps);
  const deployedByCi = Boolean(buildInfo.ci && buildInfo.commitSha);
  const shortSha = buildInfo.commitSha ? buildInfo.commitSha.slice(0, 7) : null;
  const newerLive =
    live.state === 'ready' && live.data?.commitSha && buildInfo.commitSha && live.data.commitSha !== buildInfo.commitSha;

  let status;
  if (onAzure && deployedByCi && page?.isHttps) {
    status = {
      ok: true,
      title: 'Deployment live',
      text: `You are viewing commit ${shortSha}, built by GitHub Actions run #${buildInfo.runNumber} and served by Azure Static Web Apps over HTTPS.`,
    };
  } else if (deployedByCi) {
    status = {
      ok: null,
      title: 'CI build, not on Azure domain',
      text: `This bundle was built by GitHub Actions (commit ${shortSha}) but is not being served from an *.azurestaticapps.net host right now.`,
    };
  } else {
    status = {
      ok: null,
      title: 'Local build',
      text: 'This copy was built on a local machine, so there is no deployment information to show. Open the production URL to see the live deployment details.',
    };
  }

  return (
    <section id="deploy" className="section deploy-section" ref={ref} aria-labelledby="deploy-title">
      <div className="section-atmosphere" aria-hidden="true">
        <div className="glow glow-a" />
        <div className="glow glow-b" />
      </div>
      <div className="container">
        <SectionHeading
          id="deploy-title"
          index="06"
          eyebrow="The Destination"
          title="Deployed on"
          accent="Azure Static Web Apps."
          lead="This exact page is the final stop of the journey: built by GitHub Actions on every push to main, hosted on the Azure Static Web Apps Free plan and served worldwide over HTTPS."
          align="center"
        />

        <div className="azure-brand" data-reveal>
          <span className="azure-mark" aria-hidden="true">
            <Cloud size={22} />
          </span>
          <span>
            <strong>Microsoft Azure</strong> · Static Web Apps
          </span>
          <span className="plan-badge mono">{hosting.plan} plan</span>
        </div>

        {/* Architecture */}
        <div className="arch-flow" role="list" aria-label="Deployment architecture">
          {architecture.map(({ icon: Icon, title, sub }, i) => (
            <div className="arch-item" role="listitem" key={title}>
              <div className="arch-node glass">
                <Icon size={22} aria-hidden="true" />
                <strong>{title}</strong>
                <span className="mono">{sub}</span>
              </div>
              {i < architecture.length - 1 && <span className="arch-link" aria-hidden="true" />}
            </div>
          ))}
        </div>

        <div className="deploy-grid">
          {/* Deployment status */}
          <article className={`deploy-card glass status-card ${status.ok ? 'is-ok' : ''}`} data-reveal>
            <header className="card-head">
              {status.ok ? <CheckCircle2 size={22} aria-hidden="true" /> : <CircleDashed size={22} aria-hidden="true" />}
              <h3>{status.title}</h3>
            </header>
            <p className="card-text">{status.text}</p>
            <dl className="info-list">
              <InfoRow label="URL">
                {onAzure ? (
                  <a href={page.origin} className="mono">
                    {page.origin}
                  </a>
                ) : (
                  <span className="mono">{page?.origin ?? NOT_AVAILABLE}</span>
                )}
              </InfoRow>
              <InfoRow label="HTTPS">
                <span className={`mono ${page?.isHttps ? 'text-ok' : 'text-warn'}`}>
                  {page?.isHttps ? (
                    <>
                      <Lock size={13} aria-hidden="true" /> Active ({page.protocol})
                    </>
                  ) : (
                    `Not active (${page?.protocol ?? 'unknown'})`
                  )}
                </span>
              </InfoRow>
              <InfoRow label="Commit">
                {commitUrl() ? (
                  <a href={commitUrl()} target="_blank" rel="noreferrer" className="mono">
                    <GitCommitHorizontal size={13} aria-hidden="true" /> {shortSha}
                  </a>
                ) : (
                  <span className="mono muted">{NOT_AVAILABLE}</span>
                )}
              </InfoRow>
              <InfoRow label="Workflow run">
                {runUrl() ? (
                  <a href={runUrl()} target="_blank" rel="noreferrer" className="mono">
                    #{buildInfo.runNumber} ({buildInfo.event}) <ExternalLink size={12} aria-hidden="true" />
                  </a>
                ) : (
                  <span className="mono muted">{NOT_AVAILABLE}</span>
                )}
              </InfoRow>
              <InfoRow label="Branch">
                <span className="mono">{buildInfo.branch ?? NOT_AVAILABLE}</span>
              </InfoRow>
              <InfoRow label="Built at">
                <span className="mono">{buildInfo.builtAt ? new Date(buildInfo.builtAt).toUTCString() : NOT_AVAILABLE}</span>
              </InfoRow>
            </dl>
            {newerLive && (
              <p className="update-banner">
                <RefreshCw size={14} aria-hidden="true" /> A newer deployment ({live.data.commitSha.slice(0, 7)}) is live.{' '}
                <button type="button" onClick={() => window.location.reload()}>
                  Refresh
                </button>
              </p>
            )}
          </article>

          {/* CI/CD explanation */}
          <article className="deploy-card glass" data-reveal data-reveal-delay="0.1">
            <header className="card-head">
              <Workflow size={22} aria-hidden="true" />
              <h3>GitHub Actions CI/CD</h3>
            </header>
            <ol className="ci-steps">
              <li>
                A push to <code>main</code> (or a pull request targeting it) starts the workflow.
              </li>
              <li>
                The runner checks out the code, runs <code>npm ci</code> and verifies <code>npm run build</code>.
              </li>
              <li>
                <code>Azure/static-web-apps-deploy@v1</code> builds with <code>app_location: &quot;/&quot;</code>,{' '}
                <code>output_location: &quot;dist&quot;</code> and no API.
              </li>
              <li>
                The upload is authorised by the <code>AZURE_STATIC_WEB_APPS_API_TOKEN</code> repository secret – never stored in
                code.
              </li>
              <li>Pull requests get their own temporary preview URL, removed when the PR closes.</li>
            </ol>
            <a className="text-link mono" href={`${hosting.repositoryUrl}/blob/main/${hosting.workflowPath}`} target="_blank" rel="noreferrer">
              {hosting.workflowPath} <ExternalLink size={12} aria-hidden="true" />
            </a>
          </article>

          {/* Free plan */}
          <article className="deploy-card glass" data-reveal data-reveal-delay="0.2">
            <header className="card-head">
              <Cloud size={22} aria-hidden="true" />
              <h3>Free hosting plan</h3>
            </header>
            <dl className="info-list">
              {freePlanFacts.map((f) => (
                <InfoRow label={f.label} key={f.label}>
                  <span>{f.value}</span>
                </InfoRow>
              ))}
            </dl>
            <p className="fine-print">Plan quotas as published in Microsoft&rsquo;s Azure Static Web Apps documentation.</p>
          </article>
        </div>

        {/* Real performance metrics */}
        <div className="perf glass" data-reveal>
          <div className="live-head">
            <h3>
              <span className="live-dot" aria-hidden="true" /> Performance of this page view
            </h3>
            <p>Core Web Vitals measured by the web-vitals library in your browser. Values appear as the browser reports them.</p>
          </div>
          <div className="metric-grid">
            <MetricCard label="LCP" hint="Largest Contentful Paint" value={vitals.LCP?.value} rating={vitals.LCP?.rating} />
            <MetricCard label="FCP" hint="First Contentful Paint" value={vitals.FCP?.value} rating={vitals.FCP?.rating} />
            <MetricCard label="CLS" hint="Cumulative Layout Shift" value={vitals.CLS?.value} unit="cls" rating={vitals.CLS?.rating} />
            <MetricCard
              label="INP"
              hint="Interaction to Next Paint"
              value={vitals.INP?.value}
              rating={vitals.INP?.rating}
              pending="Interact to measure"
            />
            <MetricCard label="TTFB" hint="Time to First Byte" value={vitals.TTFB?.value} rating={vitals.TTFB?.rating} />
          </div>
          <dl className="nav-timing">
            <InfoRow label="DOM content loaded">{formatMs(navigation?.domContentLoaded)}</InfoRow>
            <InfoRow label="Page load complete">{formatMs(navigation?.loadComplete)}</InfoRow>
            <InfoRow label="Transferred">{formatBytes(navigation?.transferred)}</InfoRow>
            <InfoRow label="Resources">{navigation ? navigation.resourceCount : NOT_AVAILABLE}</InfoRow>
            <InfoRow label="Protocol">{protocolLabel(navigation?.protocol)}</InfoRow>
          </dl>
          <p className="fine-print">
            <Info size={14} aria-hidden="true" /> Some metrics are not supported in every browser (for example Safari does not
            report LCP or INP); unsupported values stay &ldquo;Not available&rdquo;.
          </p>
        </div>

        {/* Final CTA */}
        <div className="final-cta">
          <Particles density={0.00004} />
          <p className="eyebrow mono" data-reveal>
            The journey, complete
          </p>
          <h2 className="final-title" data-reveal>
            One Commit.
            <br />
            <span className="text-gradient">A World of Possibilities.</span>
          </h2>
          <div className="hero-actions" data-reveal>
            <MagneticButton href={hosting.repositoryUrl} target="_blank" rel="noreferrer" variant="primary">
              <Github size={18} aria-hidden="true" /> View the source
            </MagneticButton>
            <MagneticButton href="#hero" variant="ghost">
              <ArrowUp size={18} aria-hidden="true" /> Start again
            </MagneticButton>
          </div>
        </div>
      </div>
    </section>
  );
}
