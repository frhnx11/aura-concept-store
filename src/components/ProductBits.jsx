import { useId } from 'react';
import { COLOURS, categoryName } from '../data/products.js';
import { formatINR } from '../lib/format.js';
import { useShop } from '../store/ShopContext.jsx';
import { useUI } from '../store/UIContext.jsx';
import { useA11y } from '../store/A11yContext.jsx';
import { TLink, Img } from './Motion.jsx';
import { IconHeart, IconPlus } from './Icons.jsx';

export function Swatches({ product, value, onChange, size = 'md', showName = false }) {
  const { settings } = useA11y();
  const id = useId();
  const named = showName || settings.cvd !== 'none' || settings.contrast;
  return (
    <div className={`swatches swatches-${size}`} role="radiogroup" aria-labelledby={`${id}-l`}>
      <span id={`${id}-l`} className="sr-only">Colour</span>
      {product.colours.map((c) => (
        <button
          key={c}
          type="button"
          role="radio"
          aria-checked={value === c}
          aria-label={COLOURS[c].name}
          title={COLOURS[c].name}
          className={`swatch ${value === c ? 'is-active' : ''} ${named ? 'is-named' : ''}`}
          onClick={() => onChange?.(c)}
        >
          <span className="swatch-dot" style={{ background: COLOURS[c].hex }} />
          {named && <span className="swatch-name">{COLOURS[c].name}</span>}
        </button>
      ))}
    </div>
  );
}

export function SizePicker({ product, value, onChange, error }) {
  const id = useId();
  return (
    <div className="size-picker" role="radiogroup" aria-labelledby={`${id}-l`} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : undefined}>
      <span id={`${id}-l`} className="sr-only">Size</span>
      {product.sizes.map((s) => {
        const out = product.soldOut.includes(s);
        return (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={value === s}
            aria-disabled={out}
            aria-label={`${s === 'OS' ? 'One size' : s}${out ? ', sold out' : ''}`}
            className={`size-btn ${value === s ? 'is-active' : ''} ${out ? 'is-out' : ''}`}
            onClick={() => !out && onChange(s)}
          >
            {s === 'OS' ? 'One size' : s}
          </button>
        );
      })}
      {error && <p id={`${id}-e`} className="field-error" role="alert">{error}</p>}
    </div>
  );
}

export function WishButton({ productId, className = '' }) {
  const { isWished, toggleWish } = useShop();
  const on = isWished(productId);
  return (
    <button className={`icon-btn wish-btn ${on ? 'is-on' : ''} ${className}`} aria-pressed={on} aria-label={on ? 'Remove from wishlist' : 'Save to wishlist'} onClick={() => toggleWish(productId)}>
      <IconHeart filled={on} />
    </button>
  );
}

/**
 * Product card with hover image swap, colour dots, wishlist and quick view.
 * layout: 'grid' | 'tall' | 'wide' (editorial variants for asymmetric compositions)
 */
export function ProductCard({ product, index, layout = 'grid', eager = false }) {
  const { open } = useUI();
  const [a, b] = product.images;
  return (
    <article className={`pcard pcard-${layout}`}>
      <div className="pcard-media">
        <TLink to={`/product/${product.id}`} className="pcard-link" data-cursor="View" aria-label={`${product.name}, ${formatINR(product.price)}`}>
          <div className="ratio pcard-ratio">
            <Img k={a.key} alt={`${product.name} — ${a.view}`} eager={eager} className="pcard-img pcard-img-a" />
            {b && <Img k={b.key} alt="" aria-hidden="true" className="pcard-img pcard-img-b" />}
          </div>
        </TLink>
        {product.isNew && <span className="pcard-flag">New</span>}
        <WishButton productId={product.id} className="pcard-wish" />
        <button className="pcard-quick" onClick={() => open('quickview', product.id)} aria-label={`Quick view ${product.name}`}>
          <IconPlus /> <span>Quick view</span>
        </button>
      </div>
      <div className="pcard-info">
        {index !== undefined && <span className="pcard-idx tiny muted mono-num">{String(index + 1).padStart(3, '0')}</span>}
        <h3 className="pcard-name">
          <TLink to={`/product/${product.id}`}>{product.name}</TLink>
        </h3>
        <p className="pcard-meta">
          <span className="muted small">{categoryName(product.category)}</span>
          <span className="pcard-price mono-num">{formatINR(product.price)}</span>
        </p>
        <div className="pcard-colours" aria-label={`Available in ${product.colours.map((c) => COLOURS[c].name).join(', ')}`}>
          {product.colours.map((c) => (
            <span key={c} className="dot" style={{ background: COLOURS[c].hex }} title={COLOURS[c].name} aria-hidden="true" />
          ))}
          <span className="tiny muted">{product.colours.length} colours</span>
        </div>
      </div>
    </article>
  );
}

export function Stars({ value, max = 5, label }) {
  return (
    <span className="rating-bar" role="img" aria-label={`${label}: ${value} out of ${max}`}>
      {Array.from({ length: max }, (_, i) => (
        <span key={i} className={i < value ? 'on' : ''} />
      ))}
    </span>
  );
}
