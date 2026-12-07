import { useEffect, useRef, useState } from 'react';
import Dialog from '../components/Dialog.jsx';
import { LoopVideo, TLink, SplitText, useReveal } from '../components/Motion.jsx';
import { IconArrow, IconArrowLeft } from '../components/Icons.jsx';
import { useUI } from '../store/UIContext.jsx';
import { FILMS, FABRIC_FILMS, COLLECTIONS } from '../data/content.js';
import { getProduct } from '../data/products.js';
import { video } from '../lib/media.js';
import { formatINR, pad2 } from '../lib/format.js';

const CHAPTERS = [
  { film: 'film-fog-ridge', title: 'Fog Line', sub: 'Chapter 01 — Rain, wind, low cloud', to: '/collections/fog-line' },
  { film: 'film-snow-ridge', title: 'Summit Down', sub: 'Chapter 02 — Snow and altitude', to: '/collections/summit-down' },
  { film: 'film-fog-hiker', title: 'Treeline', sub: 'Chapter 03 — Layering on the move', to: '/collections/treeline' },
  { film: 'film-cloud-peaks', title: 'Above Cloud', sub: 'Interlude — Dawn over the range', to: '/shop' },
];

const DEMOS = [
  { film: 'film-poles', title: 'Grip & articulation', caption: 'Traverse Softshell on a 30° scree descent.', product: 'traverse-trousers' },
  { film: 'film-snow-hiker', title: 'Deep cold', caption: 'Ridgeline 800 Down at −12°C, 3,900 m.', product: 'ridgeline-down' },
  { film: 'film-summit-pair', title: 'Summit wind', caption: 'Storm Shell in 55 km/h gusts on the col.', product: 'summit-shell' },
];

function Hotspots({ tags }) {
  return tags.map((t) => {
    const p = getProduct(t.product);
    return (
      <TLink key={t.product} to={`/product/${p.id}`} className="hotspot" style={{ left: `${t.x}%`, top: `${t.y}%` }} aria-label={`Shop ${p.name}, ${formatINR(p.price)}`}>
        <span className="hotspot-dot" aria-hidden="true" />
        <span className="hotspot-label"><span>{p.name}</span><span className="mono-num">{formatINR(p.price)}</span></span>
      </TLink>
    );
  });
}

/* Immersive vertical player with shoppable rail */
function Player({ index, onClose, onStep }) {
  const { open } = useUI();
  const film = index !== null ? FILMS[index] : null;
  useEffect(() => {
    if (index === null) return;
    const k = (e) => { if (e.key === 'ArrowRight') onStep(1); if (e.key === 'ArrowLeft') onStep(-1); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [index, onStep]);
  if (!film) return null;
  const products = film.tags.map((t) => getProduct(t.product));
  return (
    <Dialog open onClose={onClose} kind="fullscreen" title={`Film: ${film.title}`} hideTitle className="player on-dark" theme="dark">
      <div className="player-grid">
        <div className="player-meta">
          <p className="tiny upper muted mono-num">{pad2(index + 1)} / {pad2(FILMS.length)}</p>
          <h2 className="display display-xl">{film.title}</h2>
          <p className="muted">{film.caption}</p>
          <div className="player-nav">
            <button className="icon-btn" onClick={() => onStep(-1)} aria-label="Previous film"><IconArrowLeft /></button>
            <button className="icon-btn" onClick={() => onStep(1)} aria-label="Next film"><IconArrow /></button>
          </div>
        </div>
        <div className="player-stage" key={film.id}>
          <div className="ratio player-video">
            <LoopVideo k={film.id} label={film.caption} eager />
            <Hotspots tags={film.tags} />
          </div>
        </div>
        <aside className="player-shop" aria-label="Shop this film">
          <p className="tiny upper muted">In this film</p>
          {products.map((p) => (
            <div key={p.id} className="player-prod">
              <TLink to={`/product/${p.id}`} className="ratio"><img src={`/media/img/${p.images[0].key}.jpg`} alt="" /></TLink>
              <div>
                <TLink to={`/product/${p.id}`} className="link-line">{p.name}</TLink>
                <p className="small muted mono-num">{formatINR(p.price)}</p>
                <button className="small link-under" onClick={() => open('quickview', p.id)}>Quick add</button>
              </div>
            </div>
          ))}
        </aside>
      </div>
    </Dialog>
  );
}

export default function Films() {
  const [chapter, setChapter] = useState(0);
  const [player, setPlayer] = useState(null);
  const ref = useRef(null);
  useReveal(ref);
  useEffect(() => { document.title = 'Films — AURA'; }, []);
  const step = (d) => setPlayer((i) => (i + d + FILMS.length) % FILMS.length);

  return (
    <div className="page-films" ref={ref}>
      <section className="films-hero on-dark" aria-labelledby="films-title">
        {CHAPTERS.map((c, i) => (
          <div key={c.film} className={`films-hero-media ${chapter === i ? 'is-active' : ''}`} aria-hidden={chapter !== i}>
            {video(c.film) && <LoopVideo k={c.film} label={c.sub} controls={chapter === i} eager={i === 0} />}
          </div>
        ))}
        <div className="films-hero-scrim" />
        <div className="films-hero-copy wrap">
          <p className="eyebrow">AURA Films · AW26</p>
          <h1 id="films-title" className="display display-xxl"><SplitText lines={['Moving', 'image']} trigger="load" /></h1>
          <ol className="chapter-list" aria-label="Chapters">
            {CHAPTERS.map((c, i) => (
              <li key={c.film}>
                <button className={`chapter ${chapter === i ? 'is-active' : ''}`} aria-pressed={chapter === i} onMouseEnter={() => setChapter(i)} onFocus={() => setChapter(i)} onClick={() => setChapter(i)}>
                  <span className="tiny mono-num">{pad2(i + 1)}</span>
                  <span className="display display-s">{c.title}</span>
                  <span className="small muted">{c.sub}</span>
                </button>
              </li>
            ))}
          </ol>
          <TLink to={CHAPTERS[chapter].to} className="btn btn-light">Shop {CHAPTERS[chapter].title} <span className="arrow">→</span></TLink>
        </div>
      </section>

      <section className="section wrap" aria-labelledby="sf-title">
        <div className="films-head">
          <h2 id="sf-title" className="display display-xl" data-reveal>Shop<br />the film</h2>
          <p className="lede muted" data-reveal>Tap a tag to shop the piece, or open a film for the full shoppable edit.</p>
        </div>
        <div className="vfilms">
          {FILMS.map((f, i) => (
            <figure key={f.id} className={`vfilm vfilm-${i}`} data-reveal>
              <div className="ratio vfilm-video">
                <LoopVideo k={f.id} label={f.caption} />
                <Hotspots tags={f.tags} />
                <button className="vfilm-open" onClick={() => setPlayer(i)} aria-label={`Open film ${f.title}`} data-cursor="Play">
                  <span className="tiny upper">Open film</span>
                </button>
              </div>
              <figcaption>
                <span className="tiny mono-num muted">{pad2(i + 1)}</span>
                <span className="display display-s">{f.title}</span>
                <span className="small muted">{f.tags.length} pieces</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="films-demos on-pine section" aria-labelledby="pd-title">
        <div className="wrap">
          <p className="eyebrow" data-reveal>Performance demonstrations</p>
          <h2 id="pd-title" className="display display-xl" data-reveal>Field tested</h2>
        </div>
        <div className="demos wrap">
          {DEMOS.map((d, i) => {
            const p = getProduct(d.product);
            return (
              <article key={d.film} className="demo" data-reveal data-delay={i * 0.1}>
                <div className="ratio demo-video"><LoopVideo k={d.film} label={d.caption} /></div>
                <h3 className="display display-s">{d.title}</h3>
                <p className="small muted">{d.caption}</p>
                <TLink to={`/product/${p.id}`} className="link-line small">Shop {p.name} — {formatINR(p.price)}</TLink>
              </article>
            );
          })}
        </div>
      </section>

      <section className="section wrap" aria-labelledby="fc-title">
        <p className="eyebrow" data-reveal>Fabric close-ups</p>
        <h2 id="fc-title" className="display display-xl" data-reveal>Up close</h2>
        <div className="fabrics">
          {FABRIC_FILMS.map((f, i) => {
            const p = getProduct(f.product);
            return (
              <figure key={f.id} className={`fabric fabric-${i}`} data-reveal>
                <div className="ratio"><LoopVideo k={f.id} label={f.caption} /></div>
                <figcaption>
                  <span className="display display-s">{f.title}</span>
                  <span className="small muted">{f.caption}</span>
                  <TLink to={`/product/${p.id}`} className="link-line small">See it in {p.name}</TLink>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </section>

      <section className="films-next wrap section">
        {COLLECTIONS.map((c) => (
          <TLink key={c.id} to={`/collections/${c.id}`} className="films-next-link" data-cursor="Enter">
            <span className="display display-l">{c.name}</span>
            <span className="small muted">{c.kicker}</span>
          </TLink>
        ))}
      </section>

      <Player index={player} onClose={() => setPlayer(null)} onStep={step} />
    </div>
  );
}
