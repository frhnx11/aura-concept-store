import { useMemo, useState } from 'react';
import Dialog from './Dialog.jsx';
import { TLink, Img } from './Motion.jsx';
import { IconArrow, IconSearch } from './Icons.jsx';
import { useUI } from '../store/UIContext.jsx';
import { PRODUCTS, CATEGORIES, COLOURS, categoryName } from '../data/products.js';
import { COLLECTIONS } from '../data/content.js';
import { formatINR } from '../lib/format.js';

const SUGGEST = ['Waterproof', 'Down', 'Fleece', 'Merino', 'Trousers', 'Pack'];

const haystack = (p) =>
  [p.name, p.tagline, categoryName(p.category), p.gender, p.terrain.join(' '), p.colours.map((c) => COLOURS[c].name).join(' '), p.specs.map((s) => s[1]).join(' '), p.description]
    .join(' ')
    .toLowerCase();

export function searchProducts(q) {
  const terms = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return PRODUCTS.map((p) => {
    const h = haystack(p);
    const name = p.name.toLowerCase();
    let score = 0;
    for (const t of terms) {
      if (!h.includes(t)) return null;
      score += name.includes(t) ? 3 : 1;
    }
    return { p, score };
  })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.p);
}

export default function SearchOverlay() {
  const { isOpen, close } = useUI();
  const [q, setQ] = useState('');
  const results = useMemo(() => searchProducts(q), [q]);
  const cats = CATEGORIES.filter((c) => q && c.name.toLowerCase().includes(q.toLowerCase().trim()));
  const colls = COLLECTIONS.filter((c) => q && (c.name + c.kicker).toLowerCase().includes(q.toLowerCase().trim()));

  return (
    <Dialog open={isOpen('search')} onClose={close} kind="fullscreen" title="Search" hideTitle className="search-overlay">
      <form
        className="search-form wrap"
        role="search"
        onSubmit={(e) => e.preventDefault()}
      >
        <IconSearch className="search-icon" />
        <label htmlFor="search-input" className="sr-only">Search AURA</label>
        <input
          id="search-input"
          data-autofocus
          className="search-input display"
          placeholder="Search terrain wear"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          autoComplete="off"
          aria-describedby="search-status"
        />
      </form>
      <div className="search-body wrap">
        <p id="search-status" className="tiny upper muted" aria-live="polite">
          {q ? `${results.length} product${results.length === 1 ? '' : 's'} for “${q}”` : 'Popular searches'}
        </p>
        {!q && (
          <div className="search-suggest">
            {SUGGEST.map((s) => (
              <button key={s} className="chip" onClick={() => setQ(s)}>{s}</button>
            ))}
          </div>
        )}
        {(cats.length > 0 || colls.length > 0) && (
          <div className="search-suggest">
            {cats.map((c) => <TLink key={c.id} to={`/shop?category=${c.id}`} className="chip">Category · {c.name}</TLink>)}
            {colls.map((c) => <TLink key={c.id} to={`/collections/${c.id}`} className="chip">Collection · {c.name}</TLink>)}
          </div>
        )}
        <ul className="search-results">
          {results.map((p) => (
            <li key={p.id}>
              <TLink to={`/product/${p.id}`} className="search-hit">
                <div className="ratio"><Img k={p.images[0].key} alt="" /></div>
                <div>
                  <p className="search-hit-name">{p.name}</p>
                  <p className="small muted">{categoryName(p.category)} · {formatINR(p.price)}</p>
                </div>
                <IconArrow className="search-hit-arrow" />
              </TLink>
            </li>
          ))}
        </ul>
        {q && results.length === 0 && (
          <p className="lede">Nothing matches “{q}”. Try a terrain (rain, snow), a fabric (merino, down) or a category.</p>
        )}
      </div>
    </Dialog>
  );
}
