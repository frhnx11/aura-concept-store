import { useState } from 'react';
import { Wordmark } from './Logo.jsx';
import { TLink } from './Motion.jsx';
import { CATEGORIES } from '../data/products.js';
import { COLLECTIONS } from '../data/content.js';
import { useShop } from '../store/ShopContext.jsx';
import { useUI } from '../store/UIContext.jsx';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  const { open } = useUI();
  const valid = /^\S+@\S+\.\S+$/.test(email);

  return (
    <footer className="site-footer on-dark">
      <div className="footer-top wrap">
        <div className="footer-news">
          <p className="display display-m">Field notes</p>
          <p className="muted small">Launches, expeditions and repair stories. No noise.</p>
          {done ? (
            <p className="small" role="status">You’re on the list (demo — no email was sent).</p>
          ) : (
            <form className="news-form" onSubmit={(e) => { e.preventDefault(); if (valid) setDone(true); }}>
              <label htmlFor="news" className="sr-only">Email address</label>
              <input id="news" type="email" className="input" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} required />
              <button className="btn btn-light" disabled={!valid}>Subscribe</button>
            </form>
          )}
        </div>
        <nav className="footer-cols" aria-label="Footer">
          <div>
            <p className="tiny upper muted">Shop</p>
            {CATEGORIES.map((c) => <TLink key={c.id} to={`/shop?category=${c.id}`} className="link-line">{c.name}</TLink>)}
          </div>
          <div>
            <p className="tiny upper muted">Collections</p>
            {COLLECTIONS.map((c) => <TLink key={c.id} to={`/collections/${c.id}`} className="link-line">{c.name}</TLink>)}
            <TLink to="/shop?gender=men" className="link-line">Men</TLink>
            <TLink to="/shop?gender=women" className="link-line">Women</TLink>
          </div>
          <div>
            <p className="tiny upper muted">AURA</p>
            <TLink to="/about" className="link-line">About</TLink>
            <TLink to="/films" className="link-line">Films</TLink>
            <TLink to="/wishlist" className="link-line">Wishlist</TLink>
            <button className="link-line" onClick={() => open('a11y')}>Accessibility</button>
            <TLink to="/credits" className="link-line">Credits</TLink>
          </div>
        </nav>
      </div>
      <div className="footer-mark wrap" aria-hidden="true">
        <Wordmark decorative />
      </div>
      <div className="footer-bottom wrap tiny muted">
        <span>© {new Date().getFullYear()} AURA. Conquer every quest.</span>
        <span>Concept store for demonstration — no real orders or payments.</span>
        <span>Imagery: Pexels · Type: Anton, Codec Pro by Zetafonts</span>
      </div>
    </footer>
  );
}

export function Toast() {
  const { toast, setToast } = useShop();
  const { open } = useUI();
  if (!toast) return null;
  return (
    <div className="toast" role="status" aria-live="polite">
      <span>{toast.message}</span>
      {toast.action === 'bag' && <button className="link-under" onClick={() => { setToast(null); open('bag'); }}>View bag</button>}
      {toast.action === 'wishlist' && <TLink to="/wishlist" className="link-under" onClick={() => setToast(null)}>View</TLink>}
    </div>
  );
}
