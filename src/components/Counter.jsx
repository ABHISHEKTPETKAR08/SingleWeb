import { useEffect, useRef, useState } from 'react';
import { gsap } from '../animations/gsapConfig';
import { prefersReducedMotion } from '../hooks/useReducedMotion';

/**
 * Animates from 0 to a REAL measured value. If value is null the caller
 * should render "Not available" instead – this component never invents data.
 */
export default function Counter({ value, decimals = 0, suffix = '' }) {
  const [display, setDisplay] = useState(prefersReducedMotion() ? value : 0);
  const state = useRef({ v: 0 });

  useEffect(() => {
    if (value == null) return undefined;
    if (prefersReducedMotion()) {
      setDisplay(value);
      return undefined;
    }
    const tween = gsap.to(state.current, {
      v: value,
      duration: 1.4,
      ease: 'power2.out',
      onUpdate: () => setDisplay(state.current.v),
    });
    return () => tween.kill();
  }, [value]);

  return (
    <span className="counter">
      {Number(display ?? 0).toFixed(decimals)}
      {suffix}
    </span>
  );
}
