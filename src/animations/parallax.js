import { gsap } from './gsapConfig';

/**
 * Scroll-linked parallax for elements with [data-speed].
 * speed > 0 moves the element up faster than the page, < 0 lags behind.
 * Values are kept small for a balanced, non-dizzying effect.
 */
export function parallax(root = document, { trigger, intensity = 1 } = {}) {
  gsap.utils.toArray('[data-speed]', root).forEach((el) => {
    const speed = Number(el.dataset.speed) * intensity;
    gsap.fromTo(
      el,
      { y: () => speed * 120 },
      {
        y: () => speed * -120,
        ease: 'none',
        scrollTrigger: {
          trigger: trigger || el.closest('section') || el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      },
    );
  });
}

/** Pointer-driven tilt for a "3D" object, using quickTo for smoothness. */
export function pointerTilt(el, { max = 8 } = {}) {
  if (!el || !window.matchMedia('(pointer: fine)').matches) return () => {};
  const rx = gsap.quickTo(el, 'rotationX', { duration: 0.8, ease: 'power3' });
  const ry = gsap.quickTo(el, 'rotationY', { duration: 0.8, ease: 'power3' });
  const onMove = (e) => {
    const nx = e.clientX / window.innerWidth - 0.5;
    const ny = e.clientY / window.innerHeight - 0.5;
    ry(nx * max);
    rx(-ny * max);
  };
  window.addEventListener('pointermove', onMove, { passive: true });
  return () => window.removeEventListener('pointermove', onMove);
}
