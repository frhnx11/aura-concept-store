import { useEffect, useRef, useState } from 'react';
import { TLink, Img, SplitText, useReveal } from '../components/Motion.jsx';
import { COLLECTIONS } from '../data/content.js';
import { PRODUCTS } from '../data/products.js';
import { pad2 } from '../lib/format.js';

export default function Collections() {
  const ref = useRef(null);
  const [hover, setHover] = useState(0);
  useReveal(ref);
  useEffect(() => { document.title = 'Collections — AURA'; }, []);
  const rows = [
    ...COLLECTIONS.map((c, i) => ({ to: `/collections/${c.id}`, name: c.name, sub: c.kicker, img: c.hero, n: PRODUCTS.filter((p) => p.collection === c.id).length, label: `Chapter ${pad2(i + 1)}` })),
    { to: '/shop?gender=men', name: 'Men', sub: 'Shells, down and layers', img: 'ed-man-snow', n: PRODUCTS.filter((p) => p.gender !== 'women').length, label: 'Edit' },
    { to: '/shop?gender=women', name: 'Women', sub: 'Shells, down and layers', img: 'ed-woman-rocks', n: PRODUCTS.filter((p) => p.gender !== 'men').length, label: 'Edit' },
  ];
  return (
    <div className="page-collections on-dark" ref={ref}>
      <div className="coll-bg" aria-hidden="true">
        {rows.map((r, i) => <Img key={r.to} k={r.img} alt="" className={hover === i ? 'is-active' : ''} eager={i === 0} />)}
      </div>
      <div className="coll-inner wrap">
        <p className="eyebrow">AW26 · Terrain chapters</p>
        <h1 className="sr-only">Collections</h1>
        <ul className="coll-list">
          {rows.map((r, i) => (
            <li key={r.to}>
              <TLink to={r.to} className={`coll-row ${hover === i ? 'is-active' : ''}`} onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} data-cursor="Enter">
                <span className="tiny upper">{r.label}</span>
                <SplitText text={r.name} className="display display-xl" trigger="load" delay={0.1 * i} />
                <span className="small">{r.sub} · {r.n} pieces</span>
              </TLink>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
