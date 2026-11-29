import { gsap } from './gsapConfig';

/**
 * Fades and lifts every [data-reveal] element inside the current context
 * when it scrolls into view. Elements are visible by default in CSS; this only
 * animates FROM a hidden state, so nothing is lost with motion disabled.
 */
export function revealOnScroll(root = document) {
  const items = gsap.utils.toArray('[data-reveal]', root);
  items.forEach((el) => {
    const delay = Number(el.dataset.revealDelay || 0);
    gsap.from(el, {
      y: 36,
      autoAlpha: 0,
      duration: 1,
      delay,
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });
}

/** Word-by-word headline reveal for elements marked [data-split]. */
export function revealHeadlines(root = document) {
  gsap.utils.toArray('[data-split]', root).forEach((el) => {
    const words = el.querySelectorAll('.word > span');
    if (!words.length) return;
    gsap.from(words, {
      yPercent: 110,
      duration: 1.1,
      ease: 'power4.out',
      stagger: 0.06,
      scrollTrigger: { trigger: el, start: 'top 85%', once: true },
    });
  });
}

/** Subtle entrance for a whole section: background fades and scales in. */
export function sectionEntrance(section) {
  const bg = section.querySelector('.section-atmosphere');
  if (!bg) return;
  gsap.fromTo(
    bg,
    { autoAlpha: 0, scale: 1.08 },
    {
      autoAlpha: 1,
      scale: 1,
      ease: 'none',
      scrollTrigger: { trigger: section, start: 'top bottom', end: 'top 30%', scrub: true },
    },
  );
}
