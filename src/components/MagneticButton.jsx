import { useEffect, useRef } from 'react';
import { gsap } from '../animations/gsapConfig';
import { prefersReducedMotion } from '../hooks/useReducedMotion';

/** CTA that is gently pulled toward the pointer (fine pointers only). */
export default function MagneticButton({ as: Tag = 'a', variant = 'primary', className = '', children, strength = 0.3, ...props }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !window.matchMedia('(pointer: fine)').matches) return undefined;
    const inner = el.querySelector('.btn-inner');
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    const ixTo = gsap.quickTo(inner, 'x', { duration: 0.6, ease: 'power3' });
    const iyTo = gsap.quickTo(inner, 'y', { duration: 0.6, ease: 'power3' });
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      xTo(dx * strength);
      yTo(dy * strength);
      ixTo(dx * strength * 0.4);
      iyTo(dy * strength * 0.4);
    };
    const onLeave = () => {
      xTo(0);
      yTo(0);
      ixTo(0);
      iyTo(0);
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      gsap.killTweensOf([el, inner]);
    };
  }, [strength]);

  return (
    <Tag ref={ref} className={`btn btn-${variant} ${className}`} {...props}>
      <span className="btn-inner">{children}</span>
    </Tag>
  );
}
