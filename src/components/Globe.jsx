import { useEffect, useRef } from 'react';
import { isLand } from '../data/landMask';
import { edgeNodes, originNode } from '../data/edgeNodes';
import { prefersReducedMotion } from '../hooks/useReducedMotion';

const DEG = Math.PI / 180;
const TILT = -18 * DEG; // tip the north pole slightly toward the viewer

function toVec(lat, lon) {
  const la = lat * DEG;
  const lo = lon * DEG;
  return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)];
}

function buildLandDots() {
  const dots = [];
  const step = 2.2;
  for (let lat = -84; lat <= 84; lat += step) {
    const ring = Math.max(1, Math.round((360 * Math.cos(lat * DEG)) / step));
    for (let i = 0; i < ring; i++) {
      const lon = -180 + (i * 360) / ring;
      if (isLand(lat, lon)) dots.push(toVec(lat, lon));
    }
  }
  return dots;
}

/** Great-circle arc lifted above the surface, sampled into points. */
function buildArc(a, b, segments = 48) {
  const va = toVec(a.lat, a.lon);
  const vb = toVec(b.lat, b.lon);
  const dot = Math.min(1, Math.max(-1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2]));
  const omega = Math.acos(dot);
  const lift = Math.min(0.16, 0.05 + omega * 0.05);
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const s = Math.sin(omega) || 1;
    const k1 = Math.sin((1 - t) * omega) / s;
    const k2 = Math.sin(t * omega) / s;
    const h = 1 + lift * Math.sin(Math.PI * t);
    pts.push([(k1 * va[0] + k2 * vb[0]) * h, (k1 * va[1] + k2 * vb[1]) * h, (k1 * va[2] + k2 * vb[2]) * h]);
  }
  return pts;
}

export default function Globe() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const reduced = prefersReducedMotion();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const land = buildLandDots();
    const nodes = edgeNodes.map((n) => ({ ...n, v: toVec(n.lat, n.lon) }));
    const origin = { ...originNode, v: toVec(originNode.lat, originNode.lon) };
    const arcs = nodes.map((n, i) => ({ pts: buildArc(originNode, n), offset: i * 0.13, speed: 0.00012 + (i % 3) * 0.00003 }));

    let size = 0;
    let rotation = -originNode.lon * DEG + 0.35; // start with the origin in view
    let drag = null;
    let frame = 0;
    let visible = false;
    let last = 0;
    const cosT = Math.cos(TILT);
    const sinT = Math.sin(TILT);

    const project = (v, cosR, sinR) => {
      // rotate around Y (spin), then around X (tilt)
      const x1 = v[0] * cosR + v[2] * sinR;
      const z1 = -v[0] * sinR + v[2] * cosR;
      const y2 = v[1] * cosT - z1 * sinT;
      const z2 = v[1] * sinT + z1 * cosT;
      return [x1, y2, z2];
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      size = rect.width;
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(performance.now());
    };

    function draw(t) {
      const c = size / 2;
      const R = size * 0.4;
      const cosR = Math.cos(rotation);
      const sinR = Math.sin(rotation);
      ctx.clearRect(0, 0, size, size);

      // Atmosphere
      const atm = ctx.createRadialGradient(c, c, R * 0.92, c, c, R * 1.22);
      atm.addColorStop(0, 'rgba(59,130,246,0.35)');
      atm.addColorStop(1, 'rgba(59,130,246,0)');
      ctx.fillStyle = atm;
      ctx.beginPath();
      ctx.arc(c, c, R * 1.22, 0, Math.PI * 2);
      ctx.fill();

      // Ocean body, lit from the upper left
      const body = ctx.createRadialGradient(c - R * 0.35, c - R * 0.4, R * 0.1, c, c, R);
      body.addColorStop(0, '#13306b');
      body.addColorStop(0.6, '#0b1a3d');
      body.addColorStop(1, '#071026');
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(c, c, R, 0, Math.PI * 2);
      ctx.fill();

      // Land dots (front hemisphere only)
      const dotSize = Math.max(1.2, size / 420);
      for (let i = 0; i < land.length; i++) {
        const p = project(land[i], cosR, sinR);
        if (p[2] <= 0.02) continue;
        const a = 0.3 + p[2] * 0.7;
        ctx.fillStyle = `rgba(96,165,250,${a.toFixed(3)})`;
        ctx.fillRect(c + p[0] * R - dotSize / 2, c - p[1] * R - dotSize / 2, dotSize, dotSize);
      }

      // Rim light
      ctx.strokeStyle = 'rgba(147,197,253,0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(c, c, R, 0, Math.PI * 2);
      ctx.stroke();

      // Delivery arcs and travelling packets
      ctx.lineWidth = 1.2;
      for (const arc of arcs) {
        ctx.beginPath();
        let pen = false;
        const proj = arc.pts.map((v) => project(v, cosR, sinR));
        for (const p of proj) {
          if (p[2] > -0.05) {
            const x = c + p[0] * R;
            const y = c - p[1] * R;
            if (pen) ctx.lineTo(x, y);
            else ctx.moveTo(x, y);
            pen = true;
          } else pen = false;
        }
        ctx.strokeStyle = 'rgba(34,211,238,0.35)';
        ctx.stroke();

        const tt = reduced ? 0.6 : (t * arc.speed + arc.offset) % 1;
        const idx = Math.floor(tt * (proj.length - 1));
        const p = proj[idx];
        if (p[2] > -0.05) {
          const x = c + p[0] * R;
          const y = c - p[1] * R;
          const g = ctx.createRadialGradient(x, y, 0, x, y, 7);
          g.addColorStop(0, 'rgba(240,249,255,1)');
          g.addColorStop(0.4, 'rgba(34,211,238,0.8)');
          g.addColorStop(1, 'rgba(34,211,238,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x, y, 7, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Location markers
      const fontPx = Math.max(9, Math.round(size / 52));
      ctx.font = `500 ${fontPx}px "JetBrains Mono Variable", ui-monospace, monospace`;
      ctx.textBaseline = 'middle';
      const pulse = reduced ? 0.5 : (t * 0.0008) % 1;
      const drawMarker = (n, isOrigin) => {
        const p = project(n.v, cosR, sinR);
        if (p[2] <= 0.05) return;
        const x = c + p[0] * R;
        const y = c - p[1] * R;
        const base = isOrigin ? 5 : 3.2;
        ctx.strokeStyle = isOrigin ? `rgba(248,250,252,${1 - pulse})` : `rgba(34,211,238,${(1 - pulse) * 0.9})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(x, y, base + pulse * (isOrigin ? 16 : 10), 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = isOrigin ? '#F8FAFC' : '#22D3EE';
        ctx.beginPath();
        ctx.arc(x, y, base, 0, Math.PI * 2);
        ctx.fill();
        if (p[2] > 0.3) {
          ctx.fillStyle = `rgba(226,232,240,${Math.min(1, (p[2] - 0.3) * 2.5)})`;
          ctx.fillText(isOrigin ? 'ORIGIN' : n.name, x + base + 6, y);
        }
      };
      nodes.forEach((n) => drawMarker(n, false));
      drawMarker(origin, true);
    }

    const loop = (t) => {
      const dt = last ? Math.min(64, t - last) : 16;
      last = t;
      if (!drag) rotation += dt * 0.00008;
      draw(t);
      frame = requestAnimationFrame(loop);
    };
    const start = () => {
      if (reduced || frame || !visible || document.hidden) return;
      last = 0;
      frame = requestAnimationFrame(loop);
    };
    const stop = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };

    // Drag to rotate (horizontal only, so vertical page scrolling still works on touch).
    const onDown = (e) => {
      drag = { x: e.clientX, r: rotation };
      canvas.setPointerCapture?.(e.pointerId);
    };
    const onMove = (e) => {
      if (!drag) return;
      rotation = drag.r + (e.clientX - drag.x) * 0.006;
      if (reduced) draw(performance.now());
    };
    const onUp = () => {
      drag = null;
    };
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(canvas);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVis);
    document.fonts?.ready.then(() => draw(performance.now()));

    resize();
    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      className="globe-canvas"
      role="img"
      aria-label="Rotating digital globe with an origin node sending content along glowing paths to edge locations on every continent. Drag to rotate."
    />
  );
}
