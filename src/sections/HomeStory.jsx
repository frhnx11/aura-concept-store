import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { TLink, Img, LoopVideo, SplitText, useReveal } from '../components/Motion.jsx';
import { Monogram } from '../components/Logo.jsx';
import { useMotion } from '../store/MotionContext.jsx';
import { CATEGORIES, PRODUCTS, getProduct } from '../data/products.js';
import { TECH, FILMS } from '../data/content.js';
import { formatINR, pad2 } from '../lib/format.js';

/* Category index — oversized rows with an image that follows the cursor */
export function CategoryIndex() {
  const ref = useRef(null);
  const float = useRef(null);
  const [active, setActive] = useState(null);
  const { reduced } = useMotion();

  useEffect(() => {
    if (reduced || !float.current) return;
    const xTo = gsap.quickTo(float.current, 'x', { duration: 0.7, ease: 'power3' });
    const yTo = gsap.quickTo(float.current, 'y', { duration: 0.7, ease: 'power3' });
    const el = ref.current;
    const move = (e) => {
      const r = el.getBoundingClientRect();
      xTo(e.clientX - r.left); yTo(e.clientY - r.top);
    };
    el.addEventListener('pointermove', move);
    return () => el.removeEventListener('pointermove', move);
  }, [reduced]);

  return (
    <section className="cat-index section wrap" ref={ref} aria-labelledby="ci-title" onMouseLeave={() => setActive(null)}>
      <div className="ci-head">
        <p className="eyebrow">Shop by category</p>
        <h2 id="ci-title" className="sr-only">Categories</h2>
        <p className="small muted">{PRODUCTS.length} pieces across six categories</p>
      </div>
      <ul className="ci-list">
        {CATEGORIES.map((c, i) => {
          const n = PRODUCTS.filter((p) => p.category === c.id).length;
          return (
            <li key={c.id}>
              <TLink
                to={`/shop?category=${c.id}`}
                className={`ci-row ${active === i ? 'is-active' : ''} ${active !== null && active !== i ? 'is-dim' : ''}`}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
              >
                <span className="ci-idx tiny mono-num">{pad2(i + 1)}</span>
                <span className="display ci-name">{c.name}</span>
                <span className="ci-blurb small">{c.blurb}</span>
                <span className="ci-count tiny mono-num">({pad2(n)})</span>
              </TLink>
            </li>
          );
        })}
      </ul>
      <div className={`ci-float ${active !== null ? 'is-on' : ''}`} ref={float} aria-hidden="true">
        {CATEGORIES.map((c, i) => <Img key={c.id} k={c.image} alt="" className={active === i ? 'is-active' : ''} />)}
      </div>
    </section>
  );
}

/* Men / Women — split screen that expands toward the hovered side */
export function GenderSplit() {
  const [side, setSide] = useState(null);
  const data = [
    { id: 'men', label: 'Men', imgs: ['ed-hood-dolomites', 'ed-man-snow'], n: PRODUCTS.filter((p) => p.gender !== 'women').length },
    { id: 'women', label: 'Women', imgs: ['ed-woman-rocks', 'ed-teal-woman'], n: PRODUCTS.filter((p) => p.gender !== 'men').length },
  ];
  return (
    <section className="gsplit on-dark" aria-label="Shop men and women" onMouseLeave={() => setSide(null)}>
      {data.map((d) => (
        <TLink
          key={d.id}
          to={`/shop?gender=${d.id}`}
          className={`gs-half ${side === d.id ? 'is-open' : ''} ${side && side !== d.id ? 'is-shut' : ''}`}
          onMouseEnter={() => setSide(d.id)}
          onFocus={() => setSide(d.id)}
          data-cursor="Shop"
        >
          <Img k={d.imgs[0]} alt="" className="gs-img gs-img-a" />
          <Img k={d.imgs[1]} alt="" className="gs-img gs-img-b" />
          <span className="gs-scrim" />
          <span className="gs-label display display-xxl">{d.label}</span>
          <span className="gs-meta small">
            <span>{d.n} pieces</span>
            <span className="upper tiny">Shop {d.label} →</span>
          </span>
        </TLink>
      ))}
    </section>
  );
}

/* Editorial campaign — asymmetric collage, parallax and hover-swapped imagery */
export function Editorial() {
  const ref = useRef(null);
  const [look, setLook] = useState(0);
  useReveal(ref);
  const looks = [
    { img: 'ed-hood-mtn', product: 'summit-shell', caption: 'Look 01 — Storm Shell, Ink' },
    { img: 'ed-man-mask', product: 'storm-parka', caption: 'Look 02 — Whiteout Parka' },
    { img: 'ed-woman-navy', product: 'cirrus-halfzip', caption: 'Look 03 — Grid Half-Zip' },
    { img: 'ed-rain-snow', product: 'traverse-trousers', caption: 'Look 04 — Traverse Softshell' },
  ];
  return (
    <section className="editorial section" ref={ref} aria-labelledby="ed-title">
      <div className="ed-grid wrap">
        <div className="ed-title-block">
          <p className="eyebrow" data-reveal>Campaign · AW26</p>
          <h2 id="ed-title" className="display display-xl">
            <SplitText lines={['The quiet', 'ascent']} />
          </h2>
        </div>
        <figure className="ed-main ratio" data-reveal="clip">
          {looks.map((l, i) => <Img key={l.img} k={l.img} alt="" className={`ed-look ${look === i ? 'is-active' : ''}`} />)}
          <figcaption className="ed-caption tiny upper">{looks[look].caption}</figcaption>
        </figure>
        <ol className="ed-looks" aria-label="Campaign looks">
          {looks.map((l, i) => {
            const p = getProduct(l.product);
            return (
              <li key={l.img}>
                <TLink to={`/product/${p.id}`} className={`ed-look-link ${look === i ? 'is-active' : ''}`} onMouseEnter={() => setLook(i)} onFocus={() => setLook(i)}>
                  <span className="tiny mono-num">{pad2(i + 1)}</span>
                  <span>{p.name}</span>
                  <span className="mono-num small muted">{formatINR(p.price)}</span>
                </TLink>
              </li>
            );
          })}
        </ol>
        <div className="ed-small ratio" data-reveal="scale"><Img k="forest-dark" alt="" data-speed="0.2" /></div>
        <blockquote className="ed-quote" data-reveal>
          <p className="display display-m">“Fog is not the absence of a view. It is a different one.”</p>
          <cite className="tiny upper muted">— Field notes, Spiti valley</cite>
        </blockquote>
        <div className="ed-tall ratio" data-reveal="clip"><Img k="ed-hood-dolomites" alt="" data-speed="0.15" /></div>
        <div className="ed-land ratio" data-reveal="clip"><Img k="land-ridges" alt="Layered mountain ridges in mist" data-speed="0.1" /></div>
        <p className="ed-copy lede" data-reveal>
          Shot over eleven days between the treeline and 5,000 metres, AW26 follows the weather rather than the sun. Muted pine, slate and ink — colours that disappear into the landscape and reappear in the city.
        </p>
      </div>
    </section>
  );
}

/* Technology — expanding macro reveal, then a scroll-synchronised feature list */
export function Technology() {
  const ref = useRef(null);
  const [active, setActive] = useState(0);
  const { reduced } = useMotion();

  useGSAP(
    () => {
      if (reduced) return;
      gsap.timeline({ scrollTrigger: { trigger: '.tech-intro', start: 'top top', end: '+=90%', scrub: true, pin: true } })
        .fromTo('.tech-intro-media', { clipPath: 'inset(28% 32% 28% 32%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none' })
        .fromTo('.tech-intro-media img', { scale: 1.4 }, { scale: 1, ease: 'none' }, 0)
        .fromTo('.tech-intro-title .split-inner', { yPercent: 0 }, { yPercent: -10, ease: 'none' }, 0);
      gsap.utils.toArray('.tech-step', ref.current).forEach((el, i) => {
        ScrollTrigger.create({ trigger: el, start: 'top 55%', end: 'bottom 55%', onToggle: (s) => s.isActive && setActive(i) });
      });
    },
    { scope: ref, dependencies: [reduced] },
  );

  return (
    <section className="tech" ref={ref} aria-labelledby="tech-title">
      <div className="tech-intro on-dark">
        <div className="tech-intro-media"><Img k="drops-grey" alt="" /></div>
        <div className="tech-intro-title wrap">
          <p className="eyebrow">AURA Fabric Lab</p>
          <h2 id="tech-title" className="display display-xxl"><SplitText lines={['Engineered', 'for weather']} /></h2>
        </div>
      </div>
      <div className="tech-body wrap section">
        <div className="tech-steps">
          {TECH.map((t, i) => (
            <article key={t.code} className={`tech-step ${active === i ? 'is-active' : ''}`}>
              <p className="tiny upper muted mono-num">{pad2(i + 1)} / {pad2(TECH.length)} · {t.code}</p>
              <h3 className="display display-l">{t.title}</h3>
              <p className="lede">{t.body}</p>
              <p className="tech-stat"><span className="display">{t.stat}</span><span className="small upper muted">{t.statLabel}</span></p>
              <div className="ratio tech-step-media"><Img k={t.image} alt="" /></div>
            </article>
          ))}
        </div>
        <div className="tech-sticky" aria-hidden="true">
          <div className="tech-media">
            {TECH.map((t, i) => <Img key={t.code} k={t.image} alt="" className={active === i ? 'is-active' : ''} />)}
            <span className="tech-media-code tiny upper">{TECH[active].code}</span>
          </div>
          <div className="tech-progress">{TECH.map((t, i) => <span key={t.code} className={i <= active ? 'on' : ''} />)}</div>
        </div>
      </div>
    </section>
  );
}

/* Video commerce teaser — staggered vertical films with product tags */
export function FilmsTeaser() {
  const ref = useRef(null);
  useReveal(ref);
  const films = FILMS.slice(0, 4);
  return (
    <section className="films-teaser on-dark section" ref={ref} aria-labelledby="ft-title">
      <div className="wrap ft-head">
        <p className="eyebrow" data-reveal>Video commerce</p>
        <h2 id="ft-title" className="display display-xl"><SplitText lines={['Shop', 'the film']} /></h2>
        <TLink to="/films" className="btn btn-light" data-reveal>Enter AURA films <span className="arrow">→</span></TLink>
      </div>
      <div className="ft-row wrap">
        {films.map((f, i) => (
          <figure key={f.id} className={`ft-card ft-card-${i}`} data-reveal>
            <div className="ratio ft-video">
              <LoopVideo k={f.id} label={f.caption} />
              {f.tags.map((t) => {
                const p = getProduct(t.product);
                return (
                  <TLink key={t.product} to={`/product/${p.id}`} className="hotspot" style={{ left: `${t.x}%`, top: `${t.y}%` }} aria-label={`Shop ${p.name}, ${formatINR(p.price)}`}>
                    <span className="hotspot-dot" aria-hidden="true" />
                    <span className="hotspot-label"><span>{p.name}</span><span className="mono-num">{formatINR(p.price)}</span></span>
                  </TLink>
                );
              })}
            </div>
            <figcaption>
              <span className="tiny mono-num muted">{pad2(i + 1)}</span>
              <span className="display display-s">{f.title}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

/* Brand philosophy — words light up as you scroll */
export function Philosophy() {
  const ref = useRef(null);
  const { reduced } = useMotion();
  const text =
    'AURA is built for exploration, movement and adventure. We combine performance-driven function with contemporary aesthetics — apparel that withstands the elements and empowers you to explore with confidence. Freedom, resilience and the spirit of going beyond.';
  useGSAP(
    () => {
      if (reduced) return;
      gsap.fromTo('.ph-word', { opacity: 0.14 }, {
        opacity: 1, stagger: 0.1, ease: 'none',
        scrollTrigger: { trigger: '.ph-text', start: 'top 80%', end: 'bottom 45%', scrub: true },
      });
      gsap.fromTo('.ph-mono', { rotate: -8, yPercent: 20 }, { rotate: 0, yPercent: -10, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: true } });
    },
    { scope: ref, dependencies: [reduced] },
  );
  return (
    <section className="philosophy section wrap" ref={ref} aria-labelledby="ph-title">
      <div className="ph-side">
        <Monogram className="ph-mono" />
        <p className="eyebrow">Our philosophy</p>
        <h2 id="ph-title" className="sr-only">Brand philosophy</h2>
      </div>
      <p className="ph-text display display-l">
        <span className="sr-only">{text}</span>
        {text.split(' ').map((w, i) => <span key={i} className="ph-word" aria-hidden="true">{w} </span>)}
      </p>
      <ul className="ph-values">
        {[['Freedom', 'Gear that disappears so the landscape doesn’t.'], ['Resilience', 'Built, tested and repaired to last many seasons.'], ['Beyond', 'From summit to street without changing.']].map(([t, d], i) => (
          <li key={t}>
            <span className="tiny mono-num muted">{pad2(i + 1)}</span>
            <span className="display display-s">{t}</span>
            <span className="small muted">{d}</span>
          </li>
        ))}
      </ul>
      <TLink to="/about" className="btn btn-ghost ph-cta">About AURA <span className="arrow">→</span></TLink>
    </section>
  );
}
