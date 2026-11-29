import { useLayoutEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
gsap.defaults({ ease: 'power3.out', duration: 0.9 });
ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollTrigger };

/** Media queries used with gsap.matchMedia() throughout the site. */
export const MQ = {
  motion: '(prefers-reduced-motion: no-preference)',
  desktopMotion: '(min-width: 900px) and (prefers-reduced-motion: no-preference)',
  mobileMotion: '(max-width: 899px) and (prefers-reduced-motion: no-preference)',
};

/**
 * Runs GSAP setup inside a gsap.context scoped to `scopeRef`, so every tween
 * and ScrollTrigger created inside is reverted automatically on unmount.
 * The callback receives a gsap.matchMedia instance; animations registered in
 * it only run when motion is allowed, so content stays fully visible otherwise.
 */
export function useGsap(scopeRef, setup, deps = []) {
  useLayoutEffect(() => {
    if (!scopeRef.current) return undefined;
    const mm = gsap.matchMedia(scopeRef.current);
    const ctx = gsap.context(() => setup(mm), scopeRef.current);
    return () => {
      mm.revert();
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
