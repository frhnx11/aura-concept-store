import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Img, LoopVideo, TLink, SplitText, useReveal } from '../components/Motion.jsx';
import { Swatches, SizePicker, WishButton, ProductCard, Stars } from '../components/ProductBits.jsx';
import { IconRuler, IconExpand, IconTruck, IconPlus, IconMinus } from '../components/Icons.jsx';
import Dialog from '../components/Dialog.jsx';
import { useShop } from '../store/ShopContext.jsx';
import { useUI } from '../store/UIContext.jsx';
import { useMotion } from '../store/MotionContext.jsx';
import { getProduct, PRODUCTS, COLOURS, categoryName } from '../data/products.js';
import { getCollection } from '../data/content.js';
import { formatINR, pad2 } from '../lib/format.js';
import { deliveryWindow } from '../lib/pricing.js';
import NotFound from './NotFound.jsx';

function Accordion({ items }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="accordion">
      {items.map((it, i) => (
        <div key={it.title} className={`acc-item ${open === i ? 'is-open' : ''}`}>
          <h3>
            <button aria-expanded={open === i} aria-controls={`acc-${i}`} id={`acc-h-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
              <span>{it.title}</span>
              {open === i ? <IconMinus /> : <IconPlus />}
            </button>
          </h3>
          <div id={`acc-${i}`} role="region" aria-labelledby={`acc-h-${i}`} className="acc-panel" hidden={open !== i}>
            {it.body}
          </div>
        </div>
      ))}
    </div>
  );
}

function Zoom({ img, name, onClose }) {
  const [origin, setOrigin] = useState('50% 50%');
  const [zoomed, setZoomed] = useState(true);
  return (
    <Dialog open={!!img} onClose={onClose} kind="fullscreen" title={`${name} — ${img?.view ?? ''}`} hideTitle className="zoom on-dark" theme="dark">
      {img && (
        <button
          className={`zoom-stage ${zoomed ? 'is-zoomed' : ''}`}
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
          }}
          onClick={() => setZoomed((z) => !z)}
          aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
        >
          <Img k={img.key} alt={`${name} — ${img.view}`} style={{ transformOrigin: origin }} />
        </button>
      )}
    </Dialog>
  );
}

export default function Product() {
  const { id } = useParams();
  const product = getProduct(id);
  const { addToBag } = useShop();
  const { open } = useUI();
  const { reduced } = useMotion();
  const [colour, setColour] = useState(product?.colours[0]);
  const [size, setSize] = useState(product?.sizes.length === 1 ? product.sizes[0] : null);
  const [error, setError] = useState('');
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(null);
  const [pin, setPin] = useState('');
  const [added, setAdded] = useState(false);
  const pageRef = useRef(null);
  const galleryRef = useRef(null);
  const infoRef = useRef(null);

  // Sticky sidebar: if the buy panel is taller than the viewport, let it scroll until its bottom is visible, then stick.
  useEffect(() => {
    const el = infoRef.current;
    if (!el) return;
    const calc = () => {
      const header = parseFloat(getComputedStyle(document.documentElement).fontSize) * 5.75;
      el.style.setProperty('--sticky-top', `${Math.min(header, window.innerHeight - el.offsetHeight - 16)}px`);
    };
    const ro = new ResizeObserver(calc);
    ro.observe(el);
    window.addEventListener('resize', calc);
    return () => { ro.disconnect(); window.removeEventListener('resize', calc); };
  }, [id]);
  useReveal(pageRef, [id]);

  useEffect(() => {
    if (!product) return;
    setColour(product.colours[0]);
    setSize(product.sizes.length === 1 ? product.sizes[0] : null);
    setError(''); setActive(0); setAdded(false);
    document.title = `${product.name} — AURA`;
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Track which gallery frame is in view (drives the index rail)
  useGSAP(
    () => {
      if (!galleryRef.current) return;
      gsap.utils.toArray('.pdp-frame', galleryRef.current).forEach((el, i) => {
        ScrollTrigger.create({ trigger: el, start: 'top 50%', end: 'bottom 50%', onToggle: (s) => s.isActive && setActive(i) });
        if (!reduced) gsap.fromTo(el.querySelector('img, video'), { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'center center', scrub: true } });
      });
    },
    { scope: galleryRef, dependencies: [id, reduced], revertOnUpdate: true },
  );

  if (!product) return <NotFound />;

  const collection = getCollection(product.collection);
  const related = PRODUCTS.filter((p) => p.id !== product.id && (p.category === product.category || p.collection === product.collection)).slice(0, 4);
  const frames = [...product.images.map((im) => ({ type: 'img', ...im })), ...(product.video ? [{ type: 'video', key: product.video, view: 'In motion' }] : [])];
  const eta = deliveryWindow(pin);
  const demoFilm = collection?.film;

  const add = () => {
    if (!size) { setError('Please select a size'); document.getElementById('pdp-sizes')?.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' }); return; }
    addToBag(product.id, colour, size);
    setAdded(true);
    setTimeout(() => setAdded(false), 2200);
  };
  const jump = (i) => {
    const el = galleryRef.current?.querySelectorAll('.pdp-frame')[i];
    el?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start', inline: 'start' });
  };

  return (
    <div className="page-pdp" ref={pageRef}>
      <div className="pdp wrap">
        {/* Index rail */}
        <nav className="pdp-rail" aria-label="Product views">
          {frames.map((f, i) => (
            <button key={f.key} className={`pdp-rail-item ${active === i ? 'is-active' : ''}`} onClick={() => jump(i)} aria-current={active === i} aria-label={`View ${i + 1}: ${f.view}`}>
              <span className="ratio">{f.type === 'img' ? <Img k={f.key} alt="" /> : <img src={`/media/video/${f.key}.jpg`} alt="" />}</span>
              <span className="tiny mono-num">{pad2(i + 1)}</span>
            </button>
          ))}
        </nav>

        {/* Gallery */}
        <div className="pdp-gallery" ref={galleryRef}>
          {frames.map((f, i) => (
            <figure key={f.key} className={`pdp-frame pdp-frame-${f.type} ${i === 1 ? 'is-offset' : ''}`}>
              <div className="ratio">
                {f.type === 'img' ? (
                  <>
                    <Img k={f.key} alt={`${product.name} — ${f.view}`} eager={i === 0} />
                    <button className="pdp-zoom" onClick={() => setZoom(f)} aria-label={`Zoom ${f.view}`} data-cursor="Zoom"><IconExpand /></button>
                  </>
                ) : (
                  <LoopVideo k={f.key} label={`${product.name} in motion`} />
                )}
              </div>
              <figcaption className="tiny upper"><span className="mono-num">{pad2(i + 1)}</span> {f.view}</figcaption>
            </figure>
          ))}
        </div>

        {/* Buy panel */}
        <aside className="pdp-info" aria-labelledby="pdp-name" ref={infoRef}>
          <nav className="crumbs tiny upper muted" aria-label="Breadcrumb">
            <TLink to="/shop">Shop</TLink> / <TLink to={`/shop?category=${product.category}`}>{categoryName(product.category)}</TLink>
          </nav>
          <h1 id="pdp-name" className="display display-l pdp-name"><SplitText key={product.id} text={product.name} trigger="load" stagger={0.05} /></h1>
          <p className="pdp-price mono-num">{formatINR(product.price)} <span className="tiny muted">incl. GST</span></p>
          <p className="pdp-tagline">{product.tagline}</p>
          <ul className="pdp-terrain" aria-label="Terrain">
            {product.terrain.map((t) => <li key={t} className="chip">{t}</li>)}
          </ul>

          <div className="pdp-block">
            <p className="label-row"><span>Colour</span><span className="muted">{COLOURS[colour]?.name}</span></p>
            <Swatches product={product} value={colour} onChange={setColour} />
            <p className="tiny muted">Imagery shows the {COLOURS[product.colours[0]].name} colourway.</p>
          </div>

          <div className="pdp-block" id="pdp-sizes">
            <p className="label-row">
              <span>Size {size && <span className="muted">· {size === 'OS' ? 'One size' : size}</span>}</span>
              {product.sizeChart && <button className="link-under" onClick={() => open('sizechart', { chart: product.sizeChart, name: product.name })}>Size chart (cm)</button>}
            </p>
            <SizePicker product={product} value={size} onChange={(s) => { setSize(s); setError(''); }} error={error} />
            {product.sizeChart && (
              <button className="vfit-cta" onClick={() => open('fit', { productId: product.id, onPick: (s) => { setSize(s); setError(''); } })}>
                <IconRuler />
                <span><strong>Find my size</strong><span className="tiny muted">Virtual fitting · demo</span></span>
                <span aria-hidden="true">→</span>
              </button>
            )}
          </div>

          <div className="pdp-buy">
            <button className={`btn btn-block ${added ? 'is-added' : ''}`} onClick={add} aria-live="polite">
              {added ? 'Added to bag ✓' : <>Add to bag — {formatINR(product.price)}</>}
            </button>
            <WishButton productId={product.id} className="pdp-wish" />
          </div>

          <form className="pdp-delivery" onSubmit={(e) => e.preventDefault()}>
            <label htmlFor="pin" className="label-row"><span><IconTruck style={{ width: '1rem', display: 'inline', verticalAlign: '-3px' }} /> Delivery estimate</span></label>
            <input id="pin" className="input" inputMode="numeric" maxLength={6} placeholder="Enter PIN code" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} aria-describedby="pin-out" />
            <p id="pin-out" className="small" aria-live="polite">
              {eta ? <>Arrives <strong>{eta.from} – {eta.to}</strong> · free over ₹10,000</> : pin.length === 6 ? <span className="field-error">Enter a valid 6-digit PIN code</span> : <span className="muted">Free standard shipping over ₹10,000 · 30-day returns</span>}
            </p>
          </form>

          <div className="pdp-ratings">
            {Object.entries(product.ratings).map(([k, v]) => (
              <div key={k}><span className="tiny upper">{k}</span><Stars value={v} label={k} /></div>
            ))}
          </div>

          <Accordion
            key={product.id}
            items={[
              { title: 'Description', body: <p>{product.description}</p> },
              {
                title: 'Fabric & technical specifications',
                body: (
                  <table className="spec-table">
                    <tbody>{product.specs.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody>
                  </table>
                ),
              },
              { title: 'Fit & model', body: <><p>{product.fit}</p><p className="muted">{product.model}</p></> },
              { title: 'Care', body: <ul className="care-list">{product.care.map((c) => <li key={c}>{c}</li>)}</ul> },
              { title: 'Delivery & returns', body: <p>Standard delivery 4–6 working days (free over ₹10,000), express 1–2 days for ₹650. Free returns within 30 days. Cash on Delivery available.</p> },
            ]}
          />
        </aside>
      </div>

      {/* Performance demo */}
      {demoFilm && (
        <section className="pdp-film on-dark" aria-labelledby="pf-title">
          <div className="pdp-film-media"><LoopVideo k={demoFilm} label={`${collection.name} campaign film`} /></div>
          <div className="pdp-film-copy wrap">
            <p className="eyebrow" data-reveal>Performance demo · {collection.name}</p>
            <h2 id="pf-title" className="display display-xl" data-reveal>Tested where<br />it matters</h2>
            <dl className="pdp-film-specs" data-reveal>
              {product.specs.slice(0, 3).map(([k, v]) => <div key={k}><dt className="tiny upper muted">{k}</dt><dd>{v}</dd></div>)}
            </dl>
            <TLink to={`/collections/${collection.id}`} className="btn btn-light" data-reveal>Explore {collection.name} <span className="arrow">→</span></TLink>
          </div>
        </section>
      )}

      {/* Related */}
      <section className="pdp-related wrap section" aria-labelledby="rel-title">
        <div className="rel-head">
          <h2 id="rel-title" className="display display-l" data-reveal>Complete<br />the system</h2>
          <TLink to={`/shop?category=${product.category}`} className="link-line small">All {categoryName(product.category)}</TLink>
        </div>
        <div className="rel-row">
          {related.map((p, i) => <div key={p.id} data-reveal data-delay={i * 0.08}><ProductCard product={p} /></div>)}
        </div>
      </section>

      {/* Mobile sticky buy bar */}
      <div className="pdp-sticky" aria-hidden="false">
        <span className="small">{product.name}</span>
        <button className="btn" onClick={add}>{size ? `Add · ${size === 'OS' ? 'One size' : size}` : 'Select size'}</button>
      </div>

      <Zoom img={zoom} name={product.name} onClose={() => setZoom(null)} />
    </div>
  );
}
