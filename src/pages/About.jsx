import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { TLink, Img, LoopVideo, SplitText, useReveal } from '../components/Motion.jsx';
import { Monogram, ClimberMark, Wordmark } from '../components/Logo.jsx';
import { useMotion } from '../store/MotionContext.jsx';
import { TECH } from '../data/content.js';
import { pad2 } from '../lib/format.js';

const TERRAINS = [
  { name: 'Fog', img: 'forest-fog', line: 'Visibility drops, humidity climbs. Breathability matters more than warmth.' },
  { name: 'Rain', img: 'ed-forest-back', line: 'Sustained, wind-driven, relentless. Every seam taped, every zip sealed.' },
  { name: 'Rock', img: 'land-fog-ridge', line: 'Scree, slab and scramble. Articulation and abrasion resistance first.' },
  { name: 'Snow', img: 'peak-three', line: 'Altitude and deep cold. Insulation that stays lofted when it counts.' },
];

const PROCESS = [
  { film: 'vv-cut', title: 'Pattern', body: 'Each pattern is cut on a moving body, not a mannequin — elbows bent, knees raised, a pack on the back.' },
  { film: 'vv-sew', title: 'Construction', body: 'Seams are welded or taped with 13 mm micro-tape. Fewer seams, fewer points of failure.' },
  { film: 'vv-knit', title: 'Material', body: 'Recycled nylons, responsibly sourced down and fine merino, chosen for performance first and longevity always.' },
];

export default function About() {
  const ref = useRef(null);
  const [terrain, setTerrain] = useState(0);
  const { reduced } = useMotion();
  useReveal(ref);
  useEffect(() => { document.title = 'About — AURA'; }, []);

  useGSAP(
    () => {
      if (reduced) return;
      gsap.fromTo('.about-mono', { yPercent: 10, scale: 0.9 }, { yPercent: -10, scale: 1.05, ease: 'none', scrollTrigger: { trigger: '.about-hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.timeline({ scrollTrigger: { trigger: '.logo-story', start: 'top 70%', end: 'center 40%', scrub: true } })
        .fromTo('.logo-story-climber', { x: -120, y: 120, opacity: 0 }, { x: 0, y: 0, opacity: 1, ease: 'none' })
        .fromTo('.logo-story-word', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', ease: 'none' }, 0);
    },
    { scope: ref, dependencies: [reduced] },
  );

  return (
    <div className="page-about" ref={ref}>
      <section className="about-hero on-forest" aria-labelledby="about-title">
        <Monogram className="about-mono" />
        <div className="about-hero-copy wrap">
          <p className="eyebrow">About AURA</p>
          <h1 id="about-title" className="display display-xxl"><SplitText lines={['Going', 'beyond']} trigger="load" /></h1>
        </div>
      </section>

      <section className="about-statement wrap section">
        <div className="ratio about-boots" data-reveal="clip"><Img k="ed-man-forest" alt="A lone hiker among tall pines" data-speed="0.12" /></div>
        <div className="about-statement-copy">
          <p className="eyebrow" data-reveal>Brand philosophy</p>
          <p className="display display-m" data-reveal>
            AURA is an outdoor sportswear and mountain gear brand built for exploration, movement and adventure.
          </p>
          <p className="lede" data-reveal>
            Combining performance-driven functionality with contemporary aesthetics, we create apparel and gear designed to withstand the elements while empowering individuals to explore the outdoors with confidence. AURA represents freedom, resilience and the spirit of going beyond.
          </p>
        </div>
      </section>

      <section className="logo-story on-dark section" aria-labelledby="ls-title">
        <div className="wrap logo-story-grid">
          <div className="logo-story-art" aria-hidden="true">
            <ClimberMark className="logo-story-climber" />
            <Wordmark className="logo-story-word" decorative />
          </div>
          <div className="logo-story-copy">
            <p className="eyebrow">The mark</p>
            <h2 id="ls-title" className="display display-l">The A is a mountain</h2>
            <p className="lede">Our first letter is drawn as a peak, its left leg a ridgeline with a climber roped to the face. Every AURA piece carries that figure: the person mid-ascent, not yet at the top. <em>Conquer every quest.</em></p>
          </div>
        </div>
      </section>

      <section className="terrain section wrap" aria-labelledby="ti-title">
        <p className="eyebrow" data-reveal>Terrain inspiration</p>
        <h2 id="ti-title" className="display display-xl" data-reveal>Four kinds<br />of weather</h2>
        <div className="terrain-acc">
          {TERRAINS.map((t, i) => (
            <button key={t.name} className={`terrain-panel on-dark ${terrain === i ? 'is-open' : ''}`} onMouseEnter={() => setTerrain(i)} onFocus={() => setTerrain(i)} onClick={() => setTerrain(i)} aria-expanded={terrain === i}>
              <Img k={t.img} alt="" className="media-cover" />
              <span className="terrain-scrim" />
              <span className="terrain-idx tiny mono-num">{pad2(i + 1)}</span>
              <span className="terrain-name display display-l">{t.name}</span>
              <span className="terrain-line small">{t.line}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="process on-white section" aria-labelledby="pr-title">
        <div className="wrap">
          <p className="eyebrow" data-reveal>Product design</p>
          <h2 id="pr-title" className="display display-xl" data-reveal>Made to move</h2>
        </div>
        <div className="process-row wrap">
          {PROCESS.map((p, i) => (
            <article key={p.title} className={`process-step process-${i}`} data-reveal data-delay={i * 0.1}>
              <div className="ratio"><LoopVideo k={p.film} label={p.title} /></div>
              <p className="tiny mono-num muted">{pad2(i + 1)}</p>
              <h3 className="display display-s">{p.title}</h3>
              <p className="small">{p.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="innovation section wrap" aria-labelledby="in-title">
        <div className="innovation-head">
          <p className="eyebrow" data-reveal>Technical innovation</p>
          <h2 id="in-title" className="display display-xl" data-reveal>Inside the fabric</h2>
        </div>
        <ul className="innovation-list">
          {TECH.map((t) => (
            <li key={t.code} data-reveal>
              <span className="tiny upper muted">{t.code}</span>
              <span className="display display-s">{t.title}</span>
              <span className="small">{t.body}</span>
              <span className="innovation-stat"><span className="display display-m">{t.stat}</span><span className="tiny upper muted">{t.statLabel}</span></span>
            </li>
          ))}
        </ul>
      </section>

      <section className="about-cta on-pine section">
        <div className="wrap about-cta-inner">
          <p className="display display-xl" data-reveal>Conquer<br />every quest</p>
          <div className="about-cta-links" data-reveal>
            <TLink to="/shop" className="btn btn-light">Shop AURA <span className="arrow">→</span></TLink>
            <TLink to="/collections" className="btn btn-ghost">Collections</TLink>
          </div>
        </div>
      </section>
    </div>
  );
}
