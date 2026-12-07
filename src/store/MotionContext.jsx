import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { useA11y } from './A11yContext.jsx';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const MotionContext = createContext({ lenis: null, reduced: false });

/** Smooth scrolling (Lenis) wired to GSAP's ticker + ScrollTrigger. Disabled for reduced motion. */
export function MotionProvider({ children, locked }) {
  const { reducedMotion } = useA11y();
  const [lenis, setLenis] = useState(null);
  const lenisRef = useRef(null);

  useEffect(() => {
    if (reducedMotion) return;
    const l = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    lenisRef.current = l;
    setLenis(l);
    l.on('scroll', ScrollTrigger.update);
    const tick = (time) => l.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      l.destroy();
      lenisRef.current = null;
      setLenis(null);
    };
  }, [reducedMotion]);

  // Lock page scroll while an overlay is open
  useEffect(() => {
    const l = lenisRef.current;
    if (locked) {
      l?.stop();
      document.documentElement.style.overflow = 'hidden';
    } else {
      l?.start();
      document.documentElement.style.overflow = '';
    }
  }, [locked, lenis]);

  useEffect(() => {
    gsap.globalTimeline.timeScale(reducedMotion ? 1000 : 1);
    ScrollTrigger.refresh();
  }, [reducedMotion]);

  const value = useMemo(() => ({ lenis, reduced: reducedMotion }), [lenis, reducedMotion]);
  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>;
}

export const useMotion = () => useContext(MotionContext);

export const scrollToTop = (lenis) => {
  if (lenis) lenis.scrollTo(0, { immediate: true });
  else window.scrollTo(0, 0);
};
