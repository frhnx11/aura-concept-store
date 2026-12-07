import { useState } from 'react';
import Dialog from './Dialog.jsx';
import { TLink, Img, useTransitionNav } from './Motion.jsx';
import { IconMinus, IconPlus, IconTruck } from './Icons.jsx';
import { useUI } from '../store/UIContext.jsx';
import { useShop } from '../store/ShopContext.jsx';
import { COLOURS } from '../data/products.js';
import { formatINR } from '../lib/format.js';
import { computeTotals, validateCode, FREE_SHIPPING_FROM } from '../lib/pricing.js';

export function QtyStepper({ line, setQty }) {
  return (
    <div className="qty" role="group" aria-label={`Quantity for ${line.product.name}`}>
      <button onClick={() => setQty(line.id, line.qty - 1)} aria-label="Decrease quantity"><IconMinus /></button>
      <output aria-live="polite" aria-label={`Quantity ${line.qty}`}>{line.qty}</output>
      <button onClick={() => setQty(line.id, line.qty + 1)} aria-label="Increase quantity" disabled={line.qty >= 10}><IconPlus /></button>
    </div>
  );
}

export function BagLine({ line, setQty, removeLine, compact }) {
  return (
    <li className="bag-line">
      <TLink to={`/product/${line.productId}`} className="ratio bag-thumb" tabIndex={-1} aria-hidden="true">
        <Img k={line.product.images[0].key} alt="" />
      </TLink>
      <div className="bag-line-info">
        <div className="bag-line-top">
          <TLink to={`/product/${line.productId}`} className="bag-line-name">{line.product.name}</TLink>
          <span className="mono-num">{formatINR(line.price * line.qty)}</span>
        </div>
        <p className="small muted">
          <span className="dot" style={{ background: COLOURS[line.colour].hex }} aria-hidden="true" /> {COLOURS[line.colour].name} · Size {line.size === 'OS' ? 'One size' : line.size}
          {line.qty > 1 && <> · {formatINR(line.price)} each</>}
        </p>
        {!compact && (
          <div className="bag-line-actions">
            <QtyStepper line={line} setQty={setQty} />
            <button className="small link-under" onClick={() => removeLine(line.id)}>Remove</button>
          </div>
        )}
        {compact && <p className="small muted">Qty {line.qty}</p>}
      </div>
    </li>
  );
}

export function DiscountField() {
  const { code, setCode, lines } = useShop();
  const [value, setValue] = useState(code);
  const [msg, setMsg] = useState(code ? { ok: true, message: 'Code applied' } : null);
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const apply = (e) => {
    e.preventDefault();
    const r = validateCode(value, subtotal);
    setMsg(r);
    setCode(r.ok ? value.trim().toUpperCase() : '');
  };
  return (
    <form className="discount" onSubmit={apply}>
      <label htmlFor="disc" className="sr-only">Discount code</label>
      <input id="disc" className="input" placeholder="Discount code" value={value} onChange={(e) => setValue(e.target.value)} aria-describedby="disc-msg" />
      {code ? (
        <button type="button" className="btn btn-ghost" onClick={() => { setCode(''); setValue(''); setMsg(null); }}>Remove</button>
      ) : (
        <button className="btn btn-ghost">Apply</button>
      )}
      <p id="disc-msg" className={`small ${msg && !msg.ok ? 'field-error' : 'muted'}`} aria-live="polite">
        {msg ? msg.message : 'Demo codes: AURA10 · SUMMIT500 · FIRSTQUEST'}
      </p>
    </form>
  );
}

export function Totals({ totals, showShippingNote = true }) {
  return (
    <dl className="totals">
      <div><dt>Subtotal ({totals.items} item{totals.items === 1 ? '' : 's'})</dt><dd className="mono-num">{formatINR(totals.subtotal)}</dd></div>
      {totals.discount > 0 && <div className="is-discount"><dt>Discount</dt><dd className="mono-num">−{formatINR(totals.discount)}</dd></div>}
      <div><dt>Shipping {showShippingNote && <span className="muted">(estimate)</span>}</dt><dd className="mono-num">{totals.shippingCost === 0 ? 'Free' : formatINR(totals.shippingCost)}</dd></div>
      {totals.codFee > 0 && <div><dt>Cash on Delivery fee</dt><dd className="mono-num">{formatINR(totals.codFee)}</dd></div>}
      <div className="totals-grand"><dt>Total</dt><dd className="mono-num">{formatINR(totals.total)}</dd></div>
      <p className="tiny muted">Incl. GST of {formatINR(totals.gst)}</p>
    </dl>
  );
}

export default function BagDrawer() {
  const { isOpen, close } = useUI();
  const { lines, setQty, removeLine, code } = useShop();
  const go = useTransitionNav();
  const totals = computeTotals(lines, { code });
  const progress = Math.min(100, ((totals.subtotal - totals.discount) / FREE_SHIPPING_FROM) * 100);

  return (
    <Dialog
      open={isOpen('bag')}
      onClose={close}
      kind="drawer-right"
      title={`Bag (${totals.items})`}
      className="bag-drawer"
      footer={
        lines.length > 0 && (
          <div className="bag-foot">
            <Totals totals={totals} />
            <button className="btn btn-block" onClick={() => go('/checkout')}>
              Checkout <span className="arrow">→</span>
            </button>
            <p className="tiny muted center">Demo store — no real payment is taken.</p>
          </div>
        )
      }
    >
      {lines.length === 0 ? (
        <div className="bag-empty">
          <p className="display display-m">Your bag is empty</p>
          <p className="muted">The mountain is waiting. Start with our new arrivals.</p>
          <button className="btn" onClick={() => go('/shop?sort=new')}>Shop new arrivals</button>
        </div>
      ) : (
        <>
          <div className="ship-progress" aria-live="polite">
            <IconTruck />
            <p className="small">
              {totals.toFree > 0 ? <>Add <strong>{formatINR(totals.toFree)}</strong> for free standard shipping</> : <>You’ve unlocked <strong>free standard shipping</strong></>}
            </p>
            <div className="bar" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>
          </div>
          <ul className="bag-lines">
            {lines.map((l) => <BagLine key={l.id} line={l} setQty={setQty} removeLine={removeLine} />)}
          </ul>
          <DiscountField />
        </>
      )}
    </Dialog>
  );
}
