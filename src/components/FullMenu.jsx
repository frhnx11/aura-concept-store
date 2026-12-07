import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import Dialog from './Dialog.jsx';
import { TLink, Img } from './Motion.jsx';
import { ClimberMark } from './Logo.jsx';
import { useUI } from '../store/UIContext.jsx';
import { useMotion } from '../store/MotionContext.jsx';

const ITEMS = [
  { to: '/shop', label: 'Shop', img: 'ed-hood-dolomites' },
  { to: '/collections', label: 'Collections', img: 'forest-fog' },
  { to: '/shop?gender=men', label: 'Men', img: 'ed-man-snow' },
  { to: '/shop?gender=women', label: 'Women', img: 'ed-woman-rocks' },
  { to: '/films', label: 'Films', img: 'land-cloud-sea' },
  { to: '/about', label: 'About', img: 'land-ridges' },
];

/** Full-screen menu: clip-path wipe, staggered oversized links, hover image preview. */
export default function FullMenu() {
  const { isOpen, close } = useUI();
  const { reduced } = useMotion();
  const [hover, setHover] = useState(0);
  const ref = useRef(null);
  const open = isOpen('menu');

  useGSAP(
    () => {
      if (!open || reduced || !ref.current) return;
      const root = ref.current.closest('.dialog-surface');
      gsap.timeline()
        .from(root, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.8, ease: 'power4.inOut' })
        .from(root.querySelectorAll('.fm-link .split-inner'), { yPercent: 110, duration: 0.9, stagger: 0.06, ease: 'power4.out', clearProps: 'transform' }, '-=0.35')
        .from(root.querySelectorAll('.fm-meta > *'), { opacity: 0, y: 20, stagger: 0.05, duration: 0.6 }, '-=0.6');
    },
    { dependencies: [open, reduced] },
  );

  return (
    <Dialog open={open} onClose={close} kind="fullscreen" title="Menu" hideTitle className="full-menu on-pine" theme="dark">
      <div className="fm-grid" ref={ref}>
        <nav aria-label="Main menu">
          <ul className="fm-list">
            {ITEMS.map((it, i) => (
              <li key={it.to}>
                <TLink
                  to={it.to}
                  className={`fm-link ${hover === i ? 'is-hover' : ''}`}
                  onMouseEnter={() => setHover(i)}
                  onFocus={() => setHover(i)}
                >
                  <span className="fm-idx">0{i + 1}</span>
                  <span className="split-line"><span className="split-inner display">{it.label}</span></span>
                </TLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="fm-preview" aria-hidden="true">
          {ITEMS.map((it, i) => (
            <Img key={it.to} k={it.img} alt="" className={hover === i ? 'is-active' : ''} />
          ))}
          <ClimberMark className="fm-mark" />
        </div>
        <div className="fm-meta">
          <TLink to="/wishlist" className="link-line">Wishlist</TLink>
          <TLink to="/checkout" className="link-line">Checkout</TLink>
          <TLink to="/credits" className="link-line">Credits</TLink>
          <p className="tiny upper muted">Conquer every quest</p>
        </div>
      </div>
    </Dialog>
  );
}
