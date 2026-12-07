import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductBits.jsx';
import { TLink, Img, SplitText } from '../components/Motion.jsx';
import { IconGrid, IconClose } from '../components/Icons.jsx';
import { PRODUCTS, CATEGORIES, COLOURS, APPAREL_SIZES, categoryName } from '../data/products.js';
import { formatINR } from '../lib/format.js';
import { useMotion } from '../store/MotionContext.jsx';

const SORTS = [
  ['featured', 'Featured'],
  ['new', 'New arrivals'],
  ['price-asc', 'Price: low to high'],
  ['price-desc', 'Price: high to low'],
];
const SIZE_OPTS = [...APPAREL_SIZES, 'OS'];
const PRICE_BANDS = [
  ['all', 'Any price'],
  ['u5', 'Under ₹5,000', 0, 4999],
  ['5-10', '₹5,000 – ₹10,000', 5000, 10000],
  ['10-20', '₹10,000 – ₹20,000', 10001, 20000],
  ['20p', 'Over ₹20,000', 20001, Infinity],
];

const list = (v) => (v ? v.split(',').filter(Boolean) : []);

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [cols, setCols] = useState(() => (typeof window !== 'undefined' && window.innerWidth < 760 ? 2 : 3));
  const [panel, setPanel] = useState(false);
  const gridRef = useRef(null);
  const filtersRef = useRef(null);
  const { lenis } = useMotion();

  // The panel sits in the flow under the sticky toolbar; if the shopper has scrolled past it, bring it into view.
  const togglePanel = () => {
    const opening = !panel;
    setPanel(opening);
    const el = filtersRef.current;
    if (!opening || !el) return;
    const toolbar = el.previousElementSibling;
    const header = parseFloat(getComputedStyle(document.documentElement).fontSize) * 4.25;
    const target = el.getBoundingClientRect().top + window.scrollY - toolbar.offsetHeight - header;
    if (window.scrollY > target + 1) {
      if (lenis) lenis.scrollTo(target, { duration: 0.8 });
      else window.scrollTo({ top: target });
    }
  };

  const category = params.get('category') || 'all';
  const gender = params.get('gender') || 'all';
  const sort = params.get('sort') || 'featured';
  const price = params.get('price') || 'all';
  const sizes = list(params.get('size'));
  const colours = list(params.get('colour'));

  const update = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => {
      if (!v || v === 'all' || (Array.isArray(v) && !v.length) || (k === 'sort' && v === 'featured')) next.delete(k);
      else next.set(k, Array.isArray(v) ? v.join(',') : v);
    });
    setParams(next, { replace: true });
  };
  const toggleIn = (key, arr, v) => update({ [key]: arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v] });

  const base = useMemo(
    () => PRODUCTS.filter((p) => gender === 'all' || p.gender === gender || p.gender === 'unisex'),
    [gender],
  );

  const results = useMemo(() => {
    const band = PRICE_BANDS.find((b) => b[0] === price);
    let r = base.filter((p) =>
      (category === 'all' || p.category === category) &&
      (!sizes.length || sizes.some((s) => p.sizes.includes(s) && !p.soldOut.includes(s))) &&
      (!colours.length || colours.some((c) => p.colours.includes(c))) &&
      (price === 'all' || (p.price >= band[2] && p.price <= band[3])),
    );
    if (sort === 'new') r = [...r].sort((a, b) => Number(b.isNew) - Number(a.isNew));
    if (sort === 'price-asc') r = [...r].sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') r = [...r].sort((a, b) => b.price - a.price);
    return r;
  }, [base, category, sizes.join(), colours.join(), price, sort]);

  const title = category !== 'all' ? categoryName(category) : gender !== 'all' ? (gender === 'men' ? 'Men' : 'Women') : sort === 'new' ? 'New arrivals' : 'Shop all';
  const activeChips = [
    ...(gender !== 'all' ? [{ label: gender === 'men' ? 'Men' : 'Women', clear: () => update({ gender: null }) }] : []),
    ...sizes.map((s) => ({ label: `Size ${s === 'OS' ? 'One size' : s}`, clear: () => toggleIn('size', sizes, s) })),
    ...colours.map((c) => ({ label: COLOURS[c].name, clear: () => toggleIn('colour', colours, c) })),
    ...(price !== 'all' ? [{ label: PRICE_BANDS.find((b) => b[0] === price)[1], clear: () => update({ price: null }) }] : []),
  ];
  const showEditorial = !activeChips.length && category === 'all' && results.length > 5;

  useEffect(() => { document.title = `${title} — AURA`; }, [title]);

  return (
    <div className="page-shop">
      <header className="shop-head wrap">
        <p className="eyebrow">AURA terrain wear · AW26</p>
        <h1 className="display display-xl shop-title"><SplitText key={title} text={title} trigger="load" /></h1>
        <nav className="shop-cats" aria-label="Categories">
          {[{ id: 'all', name: 'All' }, ...CATEGORIES].map((c) => {
            const n = base.filter((p) => c.id === 'all' || p.category === c.id).length;
            return (
              <button key={c.id} className={`shop-cat ${category === c.id ? 'is-active' : ''}`} aria-pressed={category === c.id} onClick={() => update({ category: c.id })}>
                {c.name}<sup className="mono-num">{n}</sup>
              </button>
            );
          })}
        </nav>
      </header>

      <div className="shop-toolbar wrap">
        <button className="btn btn-ghost shop-filter-btn" aria-expanded={panel} aria-controls="filters" onClick={togglePanel}>
          Filters {activeChips.length > 0 && `(${activeChips.length})`}
        </button>
        <p className="small muted" aria-live="polite">{results.length} product{results.length === 1 ? '' : 's'}</p>
        <div className="shop-tools">
          <label className="sort">
            <span className="sr-only">Sort by</span>
            <select className="select" value={sort} onChange={(e) => update({ sort: e.target.value })}>
              {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
          <div className="grid-toggle" role="group" aria-label="Grid density">
            {[2, 3, 4].map((n) => (
              <button key={n} aria-pressed={cols === n} className={cols === n ? 'is-active' : ''} onClick={() => setCols(n)} aria-label={`${n} columns`}>
                <IconGrid cols={n === 2 ? 2 : 4} /><span className="tiny">{n}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div id="filters" ref={filtersRef} className={`filters wrap ${panel ? 'is-open' : ''}`} inert={!panel}>
        <fieldset className="filter-group">
          <legend>Gender</legend>
          {[['all', 'All'], ['men', 'Men'], ['women', 'Women']].map(([v, l]) => (
            <button key={v} className={`chip ${gender === v ? 'is-active' : ''}`} aria-pressed={gender === v} onClick={() => update({ gender: v })}>{l}</button>
          ))}
        </fieldset>
        <fieldset className="filter-group">
          <legend>Size</legend>
          {SIZE_OPTS.map((s) => (
            <button key={s} className={`chip ${sizes.includes(s) ? 'is-active' : ''}`} aria-pressed={sizes.includes(s)} onClick={() => toggleIn('size', sizes, s)}>{s === 'OS' ? 'One size' : s}</button>
          ))}
        </fieldset>
        <fieldset className="filter-group">
          <legend>Colour</legend>
          {Object.entries(COLOURS).map(([k, c]) => (
            <button key={k} className={`chip chip-colour ${colours.includes(k) ? 'is-active' : ''}`} aria-pressed={colours.includes(k)} onClick={() => toggleIn('colour', colours, k)}>
              <span className="dot" style={{ background: c.hex }} aria-hidden="true" />{c.name}
            </button>
          ))}
        </fieldset>
        <fieldset className="filter-group">
          <legend>Price</legend>
          {PRICE_BANDS.map(([v, l]) => (
            <button key={v} className={`chip ${price === v ? 'is-active' : ''}`} aria-pressed={price === v} onClick={() => update({ price: v })}>{l}</button>
          ))}
        </fieldset>
      </div>

      {activeChips.length > 0 && (
        <div className="active-filters wrap" aria-label="Active filters">
          {activeChips.map((c) => (
            <button key={c.label} className="chip is-active" onClick={c.clear} aria-label={`Remove filter ${c.label}`}>{c.label} <IconClose width="14" /></button>
          ))}
          <button className="small link-under" onClick={() => update({ gender: null, size: null, colour: null, price: null })}>Clear all</button>
        </div>
      )}

      <section className={`shop-grid wrap cols-${cols}`} ref={gridRef} aria-label="Products" key={`${category}-${gender}-${sort}-${sizes}-${colours}-${price}`}>
        {results.map((p, i) => (
          <div key={p.id} className="shop-cell" style={{ '--i': i }}>
            <ProductCard product={p} index={i} eager={i < 3} />
          </div>
        )).flatMap((el, i) =>
          showEditorial && i === 4
            ? [
                <aside key="ed" className="shop-editorial on-dark" style={{ '--i': i }}>
                  <Img k="land-cloud-sea" alt="" className="media-cover" />
                  <div className="shop-ed-copy">
                    <p className="eyebrow">Chapter 02</p>
                    <p className="display display-l">Summit Down</p>
                    <p className="small">Warmth engineered for the summit push.</p>
                    <TLink to="/collections/summit-down" className="btn btn-light">Explore <span className="arrow">→</span></TLink>
                  </div>
                </aside>,
                el,
              ]
            : [el],
        )}
        {results.length === 0 && (
          <div className="shop-empty">
            <p className="display display-m">No terrain matches</p>
            <p className="muted">Try removing a filter — or browse everything.</p>
            <button className="btn" onClick={() => update({ category: null, gender: null, size: null, colour: null, price: null })}>Reset filters</button>
          </div>
        )}
      </section>

      <section className="shop-foot wrap section">
        <p className="eyebrow">Price range</p>
        <p className="display display-m">{formatINR(Math.min(...PRODUCTS.map((p) => p.price)))} — {formatINR(Math.max(...PRODUCTS.map((p) => p.price)))}</p>
        <p className="muted small">All prices include GST. Free standard shipping across India on orders over ₹10,000. 30-day returns.</p>
      </section>
    </div>
  );
}
