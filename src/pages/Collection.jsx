import { useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { TLink, Img, LoopVideo, SplitText, useReveal } from '../components/Motion.jsx';
import { ProductCard } from '../components/ProductBits.jsx';
import { useMotion } from '../store/MotionContext.jsx';
import { COLLECTIONS, getCollection } from '../data/content.js';
import { PRODUCTS } from '../data/products.js';
import NotFound from './NotFound.jsx';

export default function Collection() {
  const { id } = useParams();
  const c = getCollection(id);
  const ref = useRef(null);
  const { reduced } = useMotion();
  useReveal(ref, [id]);

  useGSAP(
    () => {
      if (reduced || !c) return;
      gsap.to('.col-hero-img', { yPercent: 18, scale: 1.08, ease: 'none', scrollTrigger: { trigger: '.col-hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.col-hero-title', { yPercent: -30, ease: 'none', scrollTrigger: { trigger: '.col-hero', start: 'top top', end: 'bottom top', scrub: true } });
    },
    { scope: ref, dependencies: [id, reduced], revertOnUpdate: true },
  );

  useEffect(() => { if (c) document.title = `${c.name} — AURA`; }, [c]);
  if (!c) return <NotFound />;

  const products = PRODUCTS.filter((p) => p.collection === c.id);
  const idx = COLLECTIONS.indexOf(c);
  const next = COLLECTIONS[(idx + 1) % COLLECTIONS.length];
  const [e1, e2, e3, e4] = c.editorial;

  return (
    <div className="page-collection" ref={ref} key={c.id}>
      <section className="col-hero on-dark" aria-labelledby="col-title">
        <Img k={c.hero} alt="" className="col-hero-img media-cover" eager />
        <div className="col-hero-scrim" />
        <div className="col-hero-copy wrap">
          <p className="eyebrow">{c.season}</p>
          <h1 id="col-title" className="display display-xxl col-hero-title"><SplitText text={c.name} trigger="load" key={c.id} /></h1>
          <p className="upper small">{c.kicker}</p>
        </div>
      </section>

      <dl className="col-conditions wrap" aria-label="Conditions">
        {c.conditions.map(([k, v]) => (
          <div key={k} data-reveal><dt className="tiny upper muted">{k}</dt><dd className="display display-s">{v}</dd></div>
        ))}
      </dl>

      <section className="col-intro wrap section">
        <p className="col-intro-text" data-reveal>{c.intro}</p>
      </section>

      <section className="col-editorial wrap" aria-label="Editorial">
        <div className="ratio col-e1" data-reveal="clip"><Img k={e1} alt="" data-speed="0.12" /></div>
        <div className="col-p1" data-reveal>{products[0] && <ProductCard product={products[0]} />}</div>
        <div className="ratio col-e2" data-reveal="clip"><Img k={e2} alt="" /></div>
        <p className="col-caption display display-s" data-reveal>Pieces that breathe on the climb and seal on the summit.</p>
        <div className="ratio col-e3" data-reveal="clip"><Img k={e3} alt="" data-speed="0.18" /></div>
        <div className="col-p2" data-reveal>{products[1] && <ProductCard product={products[1]} layout="tall" />}</div>
        <div className="ratio col-e4" data-reveal="clip"><Img k={e4} alt="" /></div>
      </section>

      <section className="col-film on-dark" aria-label={`${c.name} film`}>
        <LoopVideo k={c.film} label={`${c.name} campaign film`} />
        <div className="col-film-copy wrap">
          <p className="display display-xl" data-reveal>{c.name}<br />in motion</p>
          <TLink to="/films" className="btn btn-light" data-reveal>All films <span className="arrow">→</span></TLink>
        </div>
      </section>

      <section className="col-products wrap section" aria-labelledby="cp-title">
        <div className="rel-head">
          <h2 id="cp-title" className="display display-l" data-reveal>The {c.name}<br />edit</h2>
          <p className="small muted">{products.length} pieces</p>
        </div>
        <div className="col-grid">
          {products.map((p, i) => <div key={p.id} data-reveal data-delay={(i % 3) * 0.08}><ProductCard product={p} index={i} /></div>)}
        </div>
      </section>

      <TLink to={`/collections/${next.id}`} className="col-next on-dark" data-cursor="Next">
        <Img k={next.hero} alt="" className="media-cover" />
        <span className="col-next-copy wrap">
          <span className="tiny upper">Next chapter</span>
          <span className="display display-xxl">{next.name}</span>
        </span>
      </TLink>
    </div>
  );
}
