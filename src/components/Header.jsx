import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Wordmark } from './Logo.jsx';
import { TLink, Img } from './Motion.jsx';
import { IconBag, IconHeart, IconMenu, IconSearch } from './Icons.jsx';
import { useShop } from '../store/ShopContext.jsx';
import { useUI } from '../store/UIContext.jsx';
import { useMotion } from '../store/MotionContext.jsx';
import { CATEGORIES, PRODUCTS } from '../data/products.js';
import { COLLECTIONS } from '../data/content.js';

const OVERLAY_ROUTES = [/^\/$/, /^\/collections\/.+/, /^\/about$/, /^\/films$/, /^\/collections$/];

export default function Header() {
  const { pathname } = useLocation();
  const { count, wishlist } = useShop();
  const { open } = useUI();
  const { lenis } = useMotion();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [mega, setMega] = useState(null); // 'shop' | 'collections' | null
  const [preview, setPreview] = useState(CATEGORIES[0].image);
  const lastY = useRef(0);
  const closeTimer = useRef(null);
  const overlay = OVERLAY_ROUTES.some((r) => r.test(pathname));

  useEffect(() => {
    const onScroll = (y) => {
      setScrolled(y > 40);
      setHidden(y > 200 && y > lastY.current && !mega);
      lastY.current = y;
    };
    if (lenis) {
      const h = ({ scroll }) => onScroll(scroll);
      lenis.on('scroll', h);
      return () => lenis.off('scroll', h);
    }
    const h = () => onScroll(window.scrollY);
    window.addEventListener('scroll', h, { passive: true });
    return () => window.removeEventListener('scroll', h);
  }, [lenis, mega]);

  useEffect(() => { setMega(null); }, [pathname]);

  const openMega = (k) => { clearTimeout(closeTimer.current); setMega(k); };
  const closeMega = () => { closeTimer.current = setTimeout(() => setMega(null), 160); };

  const solid = !overlay || scrolled || mega;
  const newCount = PRODUCTS.filter((p) => p.isNew).length;

  return (
    <header
      className={`site-header ${solid ? 'is-solid' : 'is-overlay'} ${hidden ? 'is-hidden' : ''} ${mega ? 'has-mega' : ''}`}
      onMouseLeave={closeMega}
      onKeyDown={(e) => e.key === 'Escape' && setMega(null)}
    >
      <div className="header-bar wrap">
        <nav className="header-nav" aria-label="Primary">
          <button
            className="nav-item link-line"
            aria-expanded={mega === 'shop'}
            aria-controls="mega-shop"
            onMouseEnter={() => openMega('shop')}
            onClick={() => setMega(mega === 'shop' ? null : 'shop')}
          >
            Shop
          </button>
          <button
            className="nav-item link-line"
            aria-expanded={mega === 'collections'}
            aria-controls="mega-collections"
            onMouseEnter={() => openMega('collections')}
            onClick={() => setMega(mega === 'collections' ? null : 'collections')}
          >
            Collections
          </button>
          <TLink to="/films" className="nav-item link-line" onMouseEnter={closeMega}>Films</TLink>
          <TLink to="/about" className="nav-item link-line" onMouseEnter={closeMega}>About</TLink>
        </nav>

        <TLink to="/" className="header-logo" aria-label="AURA home">
          <Wordmark decorative />
        </TLink>

        <div className="header-actions">
          <button className="icon-btn" onClick={() => open('search')} aria-label="Search products (shortcut /)">
            <IconSearch />
          </button>
          <TLink to="/wishlist" className="icon-btn hide-sm" aria-label={`Wishlist, ${wishlist.length} item${wishlist.length === 1 ? "" : "s"}`}>
            <IconHeart />
            {wishlist.length > 0 && <span className="badge" aria-hidden="true">{wishlist.length}</span>}
          </TLink>
          <button className="icon-btn" onClick={() => open('bag')} aria-label={`Shopping bag, ${count} item${count === 1 ? "" : "s"} (shortcut B)`}>
            <IconBag />
            {count > 0 && <span className="badge" aria-hidden="true">{count}</span>}
          </button>
          <button className="icon-btn menu-btn" onClick={() => open('menu')} aria-label="Open menu (shortcut M)">
            <IconMenu />
          </button>
        </div>
      </div>

      {/* Mega panels */}
      <div
        id="mega-shop"
        className={`mega ${mega === 'shop' ? 'is-open' : ''}`}
        onMouseEnter={() => openMega('shop')}
        inert={mega !== 'shop'}
      >
        <div className="mega-inner wrap">
          <div className="mega-col">
            <p className="eyebrow">Categories</p>
            <ul className="mega-cats">
              {CATEGORIES.map((c, i) => (
                <li key={c.id}>
                  <TLink
                    to={`/shop?category=${c.id}`}
                    className="mega-cat"
                    onMouseEnter={() => setPreview(c.image)}
                    onFocus={() => setPreview(c.image)}
                  >
                    <span className="mega-idx">0{i + 1}</span>
                    <span>{c.name}</span>
                  </TLink>
                </li>
              ))}
            </ul>
          </div>
          <div className="mega-col mega-links">
            <p className="eyebrow">Discover</p>
            <TLink to="/shop" className="link-line">Shop all</TLink>
            <TLink to="/shop?sort=new" className="link-line">New arrivals <sup>{newCount}</sup></TLink>
            <TLink to="/shop?gender=men" className="link-line">Men</TLink>
            <TLink to="/shop?gender=women" className="link-line">Women</TLink>
            <TLink to="/wishlist" className="link-line">Wishlist</TLink>
          </div>
          <div className="mega-preview" aria-hidden="true">
            {CATEGORIES.map((c) => (
              <Img key={c.id} k={c.image} alt="" className={preview === c.image ? 'is-active' : ''} />
            ))}
          </div>
        </div>
      </div>

      <div
        id="mega-collections"
        className={`mega ${mega === 'collections' ? 'is-open' : ''}`}
        onMouseEnter={() => openMega('collections')}
        inert={mega !== 'collections'}
      >
        <div className="mega-inner wrap mega-collections">
          {COLLECTIONS.map((c, i) => (
            <TLink key={c.id} to={`/collections/${c.id}`} className="mega-coll" data-cursor="Enter">
              <div className="ratio">
                <Img k={c.hero} alt="" />
              </div>
              <span className="tiny upper muted">Chapter 0{i + 1}</span>
              <span className="display display-s">{c.name}</span>
            </TLink>
          ))}
          <TLink to="/collections" className="mega-coll mega-coll-all">
            <span className="display display-s">All collections</span>
            <span className="small muted">Men · Women · Terrain chapters</span>
          </TLink>
        </div>
      </div>
    </header>
  );
}
