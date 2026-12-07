import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { useMotion, scrollToTop } from '../store/MotionContext.jsx';
import { useUI } from '../store/UIContext.jsx';
import { Monogram } from './Logo.jsx';
import { image, video as videoMeta } from '../lib/media.js';
import { IconPause, IconPlay } from './Icons.jsx';

/* ------------------------------------------------------------------ */
/* Page transitions: a forest-green curtain with the A monogram wipes  */
/* up over the page, the route changes underneath, then it lifts away. */
/* ------------------------------------------------------------------ */
const TransitionContext = createContext({ go: () => {} });

export function TransitionProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { lenis, reduced } = useMotion();
  const { close } = useUI();
  const curtain = useRef(null);
  const busy = useRef(false);

  const go = useCallback(
    (to) => {
      close();
      const target = typeof to === 'string' ? to : to.pathname + (to.search || '');
      if (target === location.pathname + location.search) {
        lenis ? lenis.scrollTo(0) : window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
        return;
      }
      if (reduced || busy.current || !curtain.current) {
        navigate(to);
        scrollToTop(lenis);
        return;
      }
      busy.current = true;
      const el = curtain.current;
      gsap.timeline({ onComplete: () => { busy.current = false; gsap.set(el, { visibility: 'hidden' }); } })
        .set(el, { y: 0, yPercent: 100, visibility: 'visible' })
        .to(el, { yPercent: 0, duration: 0.6, ease: 'power4.inOut' })
        .fromTo(el.firstChild, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35 }, '-=0.25')
        .add(() => { navigate(to); scrollToTop(lenis); })
        .to(el.firstChild, { opacity: 0, duration: 0.2 }, '+=0.15')
        .to(el, { yPercent: -100, duration: 0.7, ease: 'power4.inOut' })
        .add(() => ScrollTrigger.refresh());
    },
    [navigate, location, lenis, reduced, close],
  );

  // Back/forward navigation: reset scroll + refresh triggers
  useEffect(() => {
    const t = setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => clearTimeout(t);
  }, [location.pathname]);

  return (
    <TransitionContext.Provider value={{ go }}>
      {children}
      <div className="curtain" ref={curtain} aria-hidden="true">
        <Monogram className="curtain-mark" />
      </div>
    </TransitionContext.Provider>
  );
}

export const useTransitionNav = () => useContext(TransitionContext).go;

/** Link that runs the curtain transition. Falls back to normal behaviour for new-tab clicks. */
export function TLink({ to, onClick, children, ...rest }) {
  const go = useTransitionNav();
  return (
    <Link
      to={to}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        go(to);
      }}
      {...rest}
    >
      {children}
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/* Animated typography: splits text into masked words that rise in.   */
/* ------------------------------------------------------------------ */
export function SplitText({ text, as: Tag = 'span', className = '', trigger = 'scroll', delay = 0, stagger = 0.06, lines }) {
  const ref = useRef(null);
  const { reduced } = useMotion();
  const rows = lines || [text];

  useGSAP(
    () => {
      if (reduced) return;
      const inner = ref.current.querySelectorAll('.split-inner');
      gsap.from(inner, {
        yPercent: 110,
        rotate: 3,
        duration: 1.1,
        ease: 'power4.out',
        stagger,
        delay,
        scrollTrigger: trigger === 'scroll' ? { trigger: ref.current, start: 'top 88%' } : undefined,
      });
    },
    { scope: ref, dependencies: [reduced, text] },
  );

  return (
    <Tag ref={ref} className={className}>
      <span className="sr-only">{rows.join(' ')}</span>
      {rows.map((row, i) => (
        <span className="split-line" key={i} aria-hidden="true">
          {row.split(' ').map((w, j) => (
            <span className="split-inner" key={j}>
              {w}
              {j < row.split(' ').length - 1 ? ' ' : ''}
            </span>
          ))}
        </span>
      ))}
    </Tag>
  );
}

/** Reveals every [data-reveal] child inside the scope as it scrolls into view. */
export function useReveal(scope, deps = []) {
  const { reduced } = useMotion();
  useGSAP(
    () => {
      if (reduced) return;
      const items = gsap.utils.toArray('[data-reveal]', scope.current);
      items.forEach((el) => {
        const type = el.dataset.reveal;
        const from =
          type === 'clip'
            ? { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.3 }
            : type === 'scale'
              ? { scale: 1.25, opacity: 0, duration: 1.4 }
              : type === 'fade'
                ? { opacity: 0, duration: 1 }
                : { y: 60, opacity: 0, duration: 1.1 };
        gsap.from(el, {
          ...from,
          ease: 'power3.out',
          delay: Number(el.dataset.delay || 0),
          scrollTrigger: { trigger: el, start: 'top 90%' },
        });
      });
      // Parallax: data-speed (e.g. 0.15 = moves 15% of its height against scroll)
      gsap.utils.toArray('[data-speed]', scope.current).forEach((el) => {
        const s = Number(el.dataset.speed);
        gsap.fromTo(el, { yPercent: -s * 50 }, {
          yPercent: s * 50, ease: 'none',
          scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
        });
      });
    },
    { scope, dependencies: [reduced, ...deps], revertOnUpdate: true },
  );
}

/* ------------------------------------------------------------------ */
/* Media                                                              */
/* ------------------------------------------------------------------ */
export function Img({ k, alt, className = '', eager = false, sizes, ...rest }) {
  const m = image(k);
  if (!m) return null;
  return (
    <img
      src={m.src}
      alt={alt ?? m.alt ?? ''}
      width={m.w}
      height={m.h}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className={className}
      sizes={sizes}
      {...rest}
    />
  );
}

/** Muted looping video that only plays on screen; paused (poster) for reduced motion, with a control. */
export function LoopVideo({ k, className = '', label, controls = true, eager = false }) {
  const ref = useRef(null);
  const { reduced } = useMotion();
  const [playing, setPlaying] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const m = videoMeta(k);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (reduced || userPaused) { v.pause(); return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    }, { threshold: 0.15 });
    io.observe(v);
    return () => io.disconnect();
  }, [reduced, userPaused]);

  if (!m) return null;
  const toggle = () => {
    const v = ref.current;
    if (v.paused) { setUserPaused(false); v.play().catch(() => {}); }
    else { setUserPaused(true); v.pause(); }
  };
  return (
    <>
      <video
        ref={ref}
        className={className}
        src={m.src}
        poster={m.poster}
        muted
        loop
        playsInline
        preload={eager ? 'auto' : 'metadata'}
        aria-label={label}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      {controls && (
        <button className="video-toggle" onClick={toggle} aria-label={playing ? `Pause video${label ? `: ${label}` : ''}` : `Play video${label ? `: ${label}` : ''}`}>
          {playing ? <IconPause /> : <IconPlay />}
        </button>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Cursor follower with contextual label ([data-cursor="View"])       */
/* ------------------------------------------------------------------ */
export function Cursor() {
  const ref = useRef(null);
  const [label, setLabel] = useState('');
  const { reduced } = useMotion();

  useEffect(() => {
    if (reduced || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const el = ref.current;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3' });
    const move = (e) => {
      el.classList.add('is-on');
      xTo(e.clientX); yTo(e.clientY);
      const t = e.target.closest?.('[data-cursor]');
      setLabel(t ? t.dataset.cursor : '');
    };
    const leave = () => el.classList.remove('is-on');
    window.addEventListener('pointermove', move);
    document.documentElement.addEventListener('pointerleave', leave);
    return () => { window.removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', leave); };
  }, [reduced]);

  if (reduced) return null;
  return (
    <div ref={ref} className={`cursor ${label ? 'is-label' : ''}`} aria-hidden="true">
      <span>{label}</span>
    </div>
  );
}
