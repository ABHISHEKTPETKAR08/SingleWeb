import { useRef } from 'react';
import { Lock, LockOpen, Laptop, Server, CheckCircle2, XCircle, MinusCircle, Info, KeyRound, FileKey2 } from 'lucide-react';
import { useGsap, MQ } from '../animations/gsapConfig';
import { parallax } from '../animations/parallax';
import { revealHeadlines, revealOnScroll, sectionEntrance } from '../animations/scrollAnimations';
import { useInView } from '../hooks/useInView';
import { useSecurityStatus } from '../hooks/useSecurityStatus';
import SectionHeading from '../components/SectionHeading';
import SecurityShield from '../components/SecurityShield';
import { SECURITY_HEADERS } from '../utils/security';
import { protocolLabel, readNavigationTiming } from '../utils/performance';

const handshake = [
  { dir: 'right', label: 'ClientHello', detail: 'Supported TLS versions, cipher suites and a key share' },
  { dir: 'left', label: 'ServerHello + Certificate', detail: 'Chosen cipher, key share and the site’s certificate' },
  { dir: 'right', label: 'Verify & Finished', detail: 'Browser checks the certificate against trusted authorities' },
  { dir: 'both', label: 'Encrypted HTTP', detail: 'Every request and response now travels encrypted' },
];

function StatusRow({ label, value, ok, note }) {
  const Icon = ok === true ? CheckCircle2 : ok === false ? XCircle : MinusCircle;
  return (
    <div className={`status-row ${ok === true ? 'ok' : ok === false ? 'bad' : 'neutral'}`}>
      <Icon size={16} aria-hidden="true" />
      <span className="status-label">{label}</span>
      <span className="status-value mono">{value}</span>
      {note && <span className="status-note">{note}</span>}
    </div>
  );
}

export default function SecuritySection() {
  const ref = useRef(null);
  const shieldRef = useRef(null);
  const shieldInView = useInView(shieldRef, { rootMargin: '-20% 0px', once: true });
  const { page, headers } = useSecurityStatus();
  const nav = readNavigationTiming();
  const locked = Boolean(page?.isHttps) && shieldInView;

  useGsap(ref, (mm) => {
    mm.add(MQ.motion, () => {
      sectionEntrance(ref.current);
      revealHeadlines(ref.current);
      revealOnScroll(ref.current);
      parallax(ref.current, { intensity: 0.5 });
    });
  });

  return (
    <section id="security" className="section security-section" ref={ref} aria-labelledby="security-title">
      <div className="section-atmosphere" aria-hidden="true">
        <div className="glow glow-center" />
      </div>
      <div className="container">
        <SectionHeading
          id="security-title"
          index="05"
          eyebrow="The Protection"
          title="Every byte travels"
          accent="sealed and verified."
          lead="HTTPS wraps ordinary HTTP inside TLS (Transport Layer Security). It encrypts traffic so nobody on the network can read or alter it, and it proves the browser is really talking to this site."
          align="center"
        />

        <div className="security-grid">
          <div className="security-visual" ref={shieldRef} data-speed="0.2">
            <SecurityShield locked={locked} />
            <p className={`lock-caption mono ${page?.isHttps ? 'ok' : 'warn'}`}>
              {page?.isHttps ? <Lock size={14} aria-hidden="true" /> : <LockOpen size={14} aria-hidden="true" />}
              {page?.isHttps ? 'This page was loaded over HTTPS' : 'This page was loaded over plain HTTP'}
            </p>
          </div>

          <div className="security-explain">
            <article className="explain-card glass" data-reveal>
              <span className="concept-icon">
                <KeyRound size={20} aria-hidden="true" />
              </span>
              <div>
                <h3>HTTPS</h3>
                <p>
                  HTTP over an encrypted TLS connection. Browsers show a padlock, block mixed insecure content and unlock
                  modern features (service workers, clipboard, geolocation) only on secure origins.
                </p>
              </div>
            </article>
            <article className="explain-card glass" data-reveal data-reveal-delay="0.1">
              <span className="concept-icon">
                <FileKey2 size={20} aria-hidden="true" />
              </span>
              <div>
                <h3>SSL / TLS certificates</h3>
                <p>
                  SSL is the retired predecessor of TLS; the name stuck. A certificate binds a domain name to a public key and is
                  signed by a trusted certificate authority. Azure App Service serves every
                  *.azurewebsites.net site with a Microsoft-managed wildcard certificate, at no cost.
                </p>
              </div>
            </article>

            <div className="handshake glass" data-reveal data-reveal-delay="0.2" aria-label="Simplified TLS handshake">
              <div className="handshake-ends">
                <span>
                  <Laptop size={18} aria-hidden="true" /> Browser
                </span>
                <span>
                  Server <Server size={18} aria-hidden="true" />
                </span>
              </div>
              <ol className="handshake-steps">
                {handshake.map((h, i) => (
                  <li key={h.label} className={`hs-${h.dir}`} style={{ '--i': i }}>
                    <span className="hs-line" aria-hidden="true">
                      <span className="hs-packet" />
                    </span>
                    <span className="hs-label mono">{h.label}</span>
                    <span className="hs-detail">{h.detail}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        <div className="live-security glass" data-reveal aria-labelledby="live-security-title">
          <div className="live-head">
            <h3 id="live-security-title">
              <span className="live-dot" aria-hidden="true" /> Live check of this page
            </h3>
            <p>Measured right now in your browser. Nothing on this panel is hard-coded.</p>
          </div>
          <div className="live-cols">
            <div className="status-list">
              <StatusRow label="Page protocol" value={page?.protocol ?? 'Not available'} ok={page ? page.isHttps : null} />
              <StatusRow
                label="Secure context"
                value={page ? (page.isSecureContext ? 'Yes' : 'No') : 'Not available'}
                ok={page ? page.isSecureContext : null}
                note={page?.isLocalhost ? 'localhost is treated as secure by browsers' : undefined}
              />
              <StatusRow label="HTTP version" value={protocolLabel(nav?.protocol)} ok={null} />
              <StatusRow label="Host" value={page?.hostname ?? 'Not available'} ok={null} />
            </div>
            <div className="status-list">
              <p className="status-sub mono">
                Response headers {headers.state === 'ready' ? `(HTTP ${headers.data.status})` : ''}
              </p>
              {headers.state === 'loading' && <p className="status-sub">Requesting headers…</p>}
              {headers.state === 'error' && <p className="status-sub">Not available ({headers.error})</p>}
              {headers.state === 'ready' &&
                SECURITY_HEADERS.map((h) => {
                  const v = headers.data.headers[h.name];
                  return (
                    <div className={`header-row ${v ? 'ok' : 'neutral'}`} key={h.name} title={v || 'Not present in the response'}>
                      {v ? <CheckCircle2 size={15} aria-hidden="true" /> : <MinusCircle size={15} aria-hidden="true" />}
                      <span className="mono header-name">{h.label}</span>
                      <span className="header-purpose">{v ? h.purpose : 'Not present on this server'}</span>
                    </div>
                  );
                })}
            </div>
          </div>
          <p className="fine-print">
            <Info size={14} aria-hidden="true" /> JavaScript cannot read the TLS certificate chain, issuer or cipher suite. To
            inspect the certificate, click the padlock (site information) icon in your browser&rsquo;s address bar.
          </p>
        </div>
      </div>
    </section>
  );
}
