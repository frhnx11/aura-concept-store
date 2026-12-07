import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { LoopVideo, SplitText, TLink, Img } from '../components/Motion.jsx';
import { ClimberMark } from '../components/Logo.jsx';
import { ProductCard } from '../components/ProductBits.jsx';
import { useMotion } from '../store/MotionContext.jsx';
import { PRODUCTS } from '../data/products.js';
import { COLLECTIONS } from '../data/content.js';

/* Circular, magnetic "Shop now" control with rotating text ring */
export function MagneticCTA({ to, label = 'Shop now', ring = 'Shop now • New season • Shop now • New season • ' }) {
  const ref = useRef(null);
  const { reduced } = useMotion();
  const onMove = (e) => {
    if (reduced) return;
    const r = ref.current.getBoundingClientRect();
    const x = e.clientX - (r.left + r.width / 2);
    const y = e.clientY - (r.top + r.height / 2);
    gsap.to(ref.current, { x: x * 0.35, y: y * 0.35, duration: 0.6, ease: 'power3.out' });
  };
  const onLeave = () => gsap.to(ref.current, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.4)' });
  return (
    <TLink to={to} ref={ref} className="magnetic" onMouseMove={onMove} onMouseLeave={onLeave} aria-label={label}>
      <svg viewBox="0 0 200 200" className="magnetic-ring" aria-hidden="true">
        <defs><path id="ring" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs>
        <text><textPath href="#ring">{ring}</textPath></text>
      </svg>
      <span className="magnetic-core" aria-hidden="true">
        <span>{label.split(' ')[0]}</span>
        <span>{label.split(' ').slice(1).join(' ') || '→'}</span>
      </span>
    </TLink>
  );
}

export function Hero() {
  const ref = useRef(null);
  const { reduced } = useMotion();

  useGSAP(
    () => {
      if (reduced) return;
      const tl = gsap.timeline({
        scrollTrigger: { trigger: ref.current, start: 'top top', end: '+=100%', scrub: true, pin: true },
      });
      tl.to('.hero-media', { clipPath: 'inset(8% 14% 20% 14%)', ease: 'none' }, 0)
        .to('.hero-media video', { scale: 1.12, ease: 'none' }, 0)
        .to('.hero-title', { yPercent: -40, opacity: 0.0, ease: 'none' }, 0)
        .to('.hero-foot', { y: -60, opacity: 0, ease: 'none' }, 0)
        .to('.hero-eyebrow', { opacity: 0, duration: 0.3, ease: 'none' }, 0)
        .fromTo('.hero-after', { opacity: 0, y: 80 }, { opacity: 1, y: 0, ease: 'none' }, 0.35);
      gsap.from('.hero-media', { clipPath: 'inset(50% 50% 50% 50%)', duration: 1.6, ease: 'power4.inOut' });
      gsap.from('.hero-foot > *', { opacity: 0, y: 30, duration: 1, stagger: 0.1, delay: 1.1, ease: 'power3.out' });
    },
    { scope: ref, dependencies: [reduced] },
  );

  return (
    <section className="hero" ref={ref} aria-label="AW26 campaign">
      <div className="hero-media">
        <LoopVideo k="film-hero" eager label="Mist rolling over a forested mountain valley" />
        <div className="hero-scrim" />
      </div>
      <div className="hero-content wrap on-dark-text">
        <p className="eyebrow hero-eyebrow">AW26 — Contemporary terrain wear</p>
        <h1 className="display display-xxl hero-title">
          <SplitText lines={['Conquer', 'every quest']} trigger="load" delay={0.6} stagger={0.12} />
        </h1>
        <div className="hero-foot">
          <p className="lede">Technical mountain wear for fog, rain, rock and snow — engineered to perform, designed to be worn beyond the summit.</p>
          <MagneticCTA to="/shop" />
          <span className="scroll-cue tiny upper" aria-hidden="true">Scroll</span>
        </div>
      </div>
      <div className="hero-after wrap" aria-hidden="true">
        <ClimberMark className="hero-after-mark" />
        <p className="display display-m">The A is a mountain.<br />You are the climber.</p>
      </div>
    </section>
  );
}

/* Kinetic marquee — direction follows scroll direction */
export function Marquee({ words = ['Fog', 'Rain', 'Rock', 'Snow', 'Wind', 'Ice'], tone = 'on-forest' }) {
  const ref = useRef(null);
  const { reduced } = useMotion();
  useGSAP(
    () => {
      if (reduced) return;
      const track = ref.current.querySelector('.marquee-track');
      const tween = gsap.to(track, { xPercent: -50, repeat: -1, duration: 26, ease: 'none' });
      gsap.timeline({
        scrollTrigger: {
          trigger: ref.current, start: 'top bottom', end: 'bottom top',
          onUpdate: (self) => gsap.to(tween, { timeScale: self.direction * (1 + Math.min(Math.abs(self.getVelocity()) / 400, 4)), duration: 0.4, overwrite: true }),
        },
      });
    },
    { scope: ref, dependencies: [reduced] },
  );
  const row = (
    <>
      {words.map((w) => (
        <span key={w} className="marquee-item">
          <span className="display">{w}</span>
          <ClimberMark className="marquee-mark" />
        </span>
      ))}
    </>
  );
  return (
    <div className={`marquee ${tone}`} ref={ref} role="presentation">
      <div className="marquee-track" aria-hidden="true">{row}{row}</div>
      <p className="sr-only">Built for {words.join(', ')}.</p>
    </div>
  );
}

/* New arrivals — pinned horizontal scroll with asymmetric product placement */
export function NewArrivals() {
  const ref = useRef(null);
  const { reduced } = useMotion();
  const items = PRODUCTS.filter((p) => p.isNew);

  useGSAP(
    () => {
      if (reduced) return;
      const mm = gsap.matchMedia();
      mm.add('(min-width: 861px)', () => {
        const track = ref.current.querySelector('.hscroll-track');
        const dist = () => track.scrollWidth - window.innerWidth;
        gsap.to(track, {
          x: () => -dist(),
          ease: 'none',
          scrollTrigger: { trigger: ref.current, start: 'top top', end: () => `+=${dist()}`, scrub: 0.6, pin: true, invalidateOnRefresh: true, anticipatePin: 1 },
        });
        gsap.utils.toArray('.hs-item', ref.current).forEach((el, i) => {
          gsap.fromTo(el.querySelector('.pcard-ratio'), { scale: 0.85 }, {
            scale: 1, ease: 'none',
            scrollTrigger: { trigger: ref.current, start: 'top top', end: () => `+=${dist() * (0.3 + i * 0.12)}`, scrub: true },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [reduced] },
  );

  return (
    <section className="hscroll" ref={ref} aria-labelledby="na-title">
      <div className="hscroll-pin">
        <div className="hscroll-track">
          <header className="hs-head">
            <p className="eyebrow">FW26 · {String(items.length).padStart(2, '0')} pieces</p>
            <h2 id="na-title" className="display display-xl">New<br />arrivals</h2>
            <p className="muted lede">Fresh from the test slopes — shells, down and layers refined over a season in the Himalaya and the Alps.</p>
            <TLink to="/shop?sort=new" className="btn btn-ghost">View all new <span className="arrow">→</span></TLink>
          </header>
          {items.map((p, i) => (
            <div key={p.id} className={`hs-item hs-item-${i % 3}`}>
              <ProductCard product={p} index={i} layout={i % 3 === 1 ? 'tall' : 'grid'} />
            </div>
          ))}
          <TLink to="/shop" className="hs-end" data-cursor="Shop">
            <span className="display display-l">Shop<br />all</span>
            <span className="hs-end-arrow" aria-hidden="true">→</span>
          </TLink>
        </div>
      </div>
    </section>
  );
}

/* Full-screen stacked collection chapters */
export function CollectionStack() {
  const ref = useRef(null);
  const { reduced } = useMotion();
  useGSAP(
    () => {
      if (reduced) return;
      const panels = gsap.utils.toArray('.cs-panel', ref.current);
      panels.forEach((panel, i) => {
        const img = panel.querySelector('.cs-bg');
        gsap.fromTo(img, { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: panel, start: 'top bottom', end: 'top top', scrub: true } });
        gsap.from(panel.querySelectorAll('.cs-reveal'), { y: 80, opacity: 0, stagger: 0.08, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: panel, start: 'top 55%' } });
        if (i < panels.length - 1) {
          gsap.to(panel.querySelector('.cs-inner'), { scale: 0.92, opacity: 0.3, ease: 'none', scrollTrigger: { trigger: panels[i + 1], start: 'top bottom', end: 'top top', scrub: true } });
        }
      });
    },
    { scope: ref, dependencies: [reduced] },
  );

  return (
    <section className="cstack" ref={ref} aria-label="Collections">
      {COLLECTIONS.map((c, i) => {
        const prods = PRODUCTS.filter((p) => p.collection === c.id).slice(0, 2);
        return (
          <article key={c.id} className="cs-panel on-dark">
            <div className="cs-inner">
              <Img k={c.hero} alt="" className="cs-bg media-cover" />
              <div className="cs-scrim" />
              <div className="cs-content wrap">
                <p className="eyebrow cs-reveal">{c.season}</p>
                <h2 className="display display-xxl cs-title cs-reveal">{c.name}</h2>
                <p className="cs-kicker upper small cs-reveal">{c.kicker}</p>
                <p className="lede cs-reveal">{c.intro}</p>
                <TLink to={`/collections/${c.id}`} className="btn btn-light cs-reveal">
                  Explore chapter 0{i + 1} <span className="arrow">→</span>
                </TLink>
              </div>
              <div className="cs-products" aria-label={`Featured in ${c.name}`}>
                {prods.map((p) => (
                  <TLink key={p.id} to={`/product/${p.id}`} className="cs-prod cs-reveal" data-cursor="View">
                    <div className="ratio"><Img k={p.images[0].key} alt="" /></div>
                    <span className="tiny">{p.name}</span>
                  </TLink>
                ))}
              </div>
              <span className="cs-count display" aria-hidden="true">0{i + 1}</span>
            </div>
          </article>
        );
      })}
    </section>
  );
}
