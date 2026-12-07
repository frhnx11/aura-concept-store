import { useEffect } from 'react';
import { ProductCard } from '../components/ProductBits.jsx';
import { TLink } from '../components/Motion.jsx';
import { useShop } from '../store/ShopContext.jsx';
import { useUI } from '../store/UIContext.jsx';
import { getProduct } from '../data/products.js';

export default function Wishlist() {
  const { wishlist } = useShop();
  const { open } = useUI();
  const items = wishlist.map(getProduct).filter(Boolean);
  useEffect(() => { document.title = 'Wishlist — AURA'; }, []);
  return (
    <div className="page-simple wrap">
      <p className="eyebrow">Saved for the next quest</p>
      <h1 className="display display-xl">Wishlist <sup className="mono-num small">{items.length}</sup></h1>
      {items.length === 0 ? (
        <div className="empty">
          <p className="lede muted">Nothing saved yet. Tap the heart on any piece to keep it here.</p>
          <TLink to="/shop" className="btn">Browse the shop <span className="arrow">→</span></TLink>
        </div>
      ) : (
        <div className="wish-grid">
          {items.map((p, i) => (
            <div key={p.id} className="wish-cell" style={{ '--i': i }}>
              <ProductCard product={p} />
              <button className="btn btn-ghost btn-block" onClick={() => open('quickview', p.id)}>Choose size & add to bag</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
