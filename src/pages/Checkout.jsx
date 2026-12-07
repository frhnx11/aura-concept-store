import { useEffect, useMemo, useRef, useState } from 'react';
import { TLink } from '../components/Motion.jsx';
import { BagLine, DiscountField, Totals } from '../components/BagDrawer.jsx';
import { IconCheck } from '../components/Icons.jsx';
import { useShop } from '../store/ShopContext.jsx';
import { computeTotals, deliveryWindow, SHIPPING, COD_FEE } from '../lib/pricing.js';
import { formatINR } from '../lib/format.js';
import { load, save } from '../lib/storage.js';
import { useMotion } from '../store/MotionContext.jsx';

const STATES = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu & Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'];

// Decorative QR-style grid: three finder squares plus a deterministic pseudo-random fill.
const QR_N = 21;
const QR_CELLS = Array.from({ length: QR_N * QR_N }, (_, i) => {
  const r = Math.floor(i / QR_N), c = i % QR_N;
  for (const [fr, fc] of [[0, 0], [0, QR_N - 7], [QR_N - 7, 0]]) {
    const y = r - fr, x = c - fc;
    if (y >= 0 && y < 7 && x >= 0 && x < 7) {
      const ring = Math.min(y, x, 6 - y, 6 - x);
      return ring !== 1;
    }
    if (y >= -1 && y <= 7 && x >= -1 && x <= 7) return false;
  }
  return ((r * 73 + c * 151 + r * c * 7) % 11) < 5;
});

const luhn = (num) => {
  const d = num.replace(/\D/g, '');
  if (d.length < 13) return false;
  let sum = 0;
  for (let i = 0; i < d.length; i++) {
    let n = +d[d.length - 1 - i];
    if (i % 2) { n *= 2; if (n > 9) n -= 9; }
    sum += n;
  }
  return sum % 10 === 0;
};
const cardBrand = (n) => {
  const d = n.replace(/\D/g, '');
  if (/^4/.test(d)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(d)) return 'Mastercard';
  if (/^(60|65|81|82|508)/.test(d)) return 'RuPay';
  if (/^3[47]/.test(d)) return 'Amex';
  return '';
};
const expiryValid = (v) => {
  const m = v.match(/^(\d{2})\/(\d{2})$/);
  if (!m || +m[1] < 1 || +m[1] > 12) return false;
  const end = new Date(2000 + +m[2], +m[1], 1);
  return end > new Date();
};

function Field({ id, label, error, children, hint }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children}
      {error ? <p className="field-error" id={`${id}-err`} role="alert">{error}</p> : hint ? <p className="tiny muted">{hint}</p> : null}
    </div>
  );
}

export default function Checkout() {
  const { lines, code, clearBag, setCode } = useShop();
  const [step, setStep] = useState(1);
  const [d, setD] = useState(() => load('aura.delivery', { email: '', phone: '', name: '', line1: '', line2: '', city: '', state: 'Maharashtra', pin: '', shipping: 'standard' }));
  const [pay, setPay] = useState({ method: 'upi', vpa: '', card: '', cname: '', exp: '', cvv: '', codOk: false });
  const [errors, setErrors] = useState({});
  const [processing, setProcessing] = useState(false);
  const [order, setOrder] = useState(null);

  useEffect(() => { document.title = 'Checkout — AURA'; }, []);
  useEffect(() => save('aura.delivery', d), [d]);

  // Each step swaps the form for a shorter or taller one: bring the step indicator back into view.
  const { lenis } = useMotion();
  const stepsRef = useRef(null);
  const firstStep = useRef(true);
  useEffect(() => {
    if (firstStep.current) { firstStep.current = false; return; }
    const el = stepsRef.current;
    const y = el ? el.getBoundingClientRect().top + window.scrollY - 100 : 0;
    if (lenis) lenis.scrollTo(y, { immediate: true }); else window.scrollTo(0, y);
    document.querySelector('.checkout-main input, .checkout-main button')?.focus({ preventScroll: true });
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  const totals = computeTotals(lines, { code, shipping: d.shipping, payment: pay.method });
  const eta = useMemo(() => deliveryWindow(d.pin, d.shipping), [d.pin, d.shipping]);
  const clearErr = (k) => setErrors((x) => (x[k] ? { ...x, [k]: undefined } : x));
  const setDel = (k) => (e) => { clearErr(k); setD((s) => ({ ...s, [k]: e.target.value })); };
  const setP = (k) => (e) => { clearErr(k); setPay((s) => ({ ...s, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })); };
  const focusFirst = (e) => {
    const k = Object.keys(e)[0];
    if (k) requestAnimationFrame(() => document.getElementById(k)?.focus());
  };
  const err = (k) => (errors[k] ? { 'aria-invalid': true, 'aria-describedby': `${k}-err` } : {});

  const validateDelivery = () => {
    const e = {};
    if (!/^\S+@\S+\.\S+$/.test(d.email)) e.email = 'Enter a valid email address';
    if (!/^[6-9]\d{9}$/.test(d.phone.replace(/\D/g, '').slice(-10))) e.phone = 'Enter a valid 10-digit Indian mobile number';
    if (d.name.trim().length < 2) e.name = 'Enter your full name';
    if (d.line1.trim().length < 4) e.line1 = 'Enter your street address';
    if (d.city.trim().length < 2) e.city = 'Enter your city';
    if (!/^[1-9]\d{5}$/.test(d.pin)) e.pin = 'Enter a valid 6-digit PIN code';
    setErrors(e);
    focusFirst(e);
    return !Object.keys(e).length;
  };
  const validatePayment = () => {
    const e = {};
    if (pay.method === 'upi' && !/^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(pay.vpa)) e.vpa = 'Enter a valid UPI ID, e.g. name@okaxis';
    if (pay.method === 'card') {
      if (!luhn(pay.card)) e.card = 'Card number is not valid (demo tip: 4111 1111 1111 1111)';
      if (pay.cname.trim().length < 2) e.cname = 'Enter the name on the card';
      if (!expiryValid(pay.exp)) e.exp = 'Enter a future expiry as MM/YY';
      if (!/^\d{3,4}$/.test(pay.cvv)) e.cvv = '3 or 4 digits';
    }
    if (pay.method === 'cod' && !pay.codOk) e.codOk = 'Please confirm Cash on Delivery';
    setErrors(e);
    focusFirst(e);
    return !Object.keys(e).length;
  };

  const place = () => {
    if (!validatePayment()) return;
    setProcessing(true);
    setTimeout(() => {
      setOrder({
        id: `AURA-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
        totals, lines, eta, method: pay.method, name: d.name, city: d.city,
      });
      clearBag();
      setCode('');
      setProcessing(false);
      setStep(4);
    }, 1600);
  };

  if (order) {
    return (
      <div className="page-checkout wrap">
        <section className="confirm" aria-live="polite">
          <span className="confirm-icon"><IconCheck /></span>
          <p className="demo-tag">Simulated order — no payment was taken</p>
          <h1 className="display display-xl">Thank you, {order.name.split(' ')[0]}</h1>
          <p className="lede">Order <strong>{order.id}</strong> is confirmed. {order.eta && <>Estimated delivery to {order.city}: <strong>{order.eta.from} – {order.eta.to}</strong>.</>}</p>
          <ul className="bag-lines confirm-lines">
            {order.lines.map((l) => <BagLine key={l.id} line={l} compact />)}
          </ul>
          <Totals totals={order.totals} showShippingNote={false} />
          <p className="small muted">Payment method: {order.method === 'upi' ? 'UPI' : order.method === 'card' ? 'Card' : 'Cash on Delivery'} (demo)</p>
          <TLink to="/shop" className="btn">Continue shopping <span className="arrow">→</span></TLink>
        </section>
      </div>
    );
  }

  if (!lines.length) {
    return (
      <div className="page-checkout wrap">
        <section className="confirm">
          <h1 className="display display-xl">Your bag is empty</h1>
          <p className="muted">Add a few pieces before heading to checkout.</p>
          <TLink to="/shop" className="btn">Shop AURA <span className="arrow">→</span></TLink>
        </section>
      </div>
    );
  }

  return (
    <div className="page-checkout wrap">
      <div className="checkout-banner demo-tag">Demo checkout — transactions are simulated. Do not enter real card details.</div>
      <h1 className="display display-xl checkout-title">Checkout</h1>
      <ol className="steps" aria-label="Checkout steps" ref={stepsRef}>
        {['Delivery', 'Payment', 'Review'].map((s, i) => (
          <li key={s} className={`${step === i + 1 ? 'is-current' : ''} ${step > i + 1 ? 'is-done' : ''}`} aria-current={step === i + 1 ? 'step' : undefined}>
            <span className="mono-num">{i + 1}</span> {s}
          </li>
        ))}
      </ol>

      <div className="checkout-grid">
        <div className="checkout-main">
          {step === 1 && (
            <form className="co-form" onSubmit={(e) => { e.preventDefault(); if (validateDelivery()) setStep(2); }} noValidate>
              <fieldset>
                <legend className="display display-s">Contact</legend>
                <div className="co-row">
                  <Field id="email" label="Email" error={errors.email}><input id="email" type="email" className="input" autoComplete="email" value={d.email} onChange={setDel('email')} {...err('email')} /></Field>
                  <Field id="phone" label="Mobile (+91)" error={errors.phone}><input id="phone" type="tel" className="input" autoComplete="tel-national" inputMode="numeric" value={d.phone} onChange={setDel('phone')} {...err('phone')} /></Field>
                </div>
              </fieldset>
              <fieldset>
                <legend className="display display-s">Delivery address</legend>
                <Field id="name" label="Full name" error={errors.name}><input id="name" className="input" autoComplete="name" value={d.name} onChange={setDel('name')} {...err('name')} /></Field>
                <Field id="line1" label="Address line 1" error={errors.line1}><input id="line1" className="input" autoComplete="address-line1" value={d.line1} onChange={setDel('line1')} {...err('line1')} /></Field>
                <Field id="line2" label="Address line 2 (optional)"><input id="line2" className="input" autoComplete="address-line2" value={d.line2} onChange={setDel('line2')} /></Field>
                <div className="co-row co-row-3">
                  <Field id="city" label="City" error={errors.city}><input id="city" className="input" autoComplete="address-level2" value={d.city} onChange={setDel('city')} {...err('city')} /></Field>
                  <Field id="state" label="State"><select id="state" className="select" value={d.state} onChange={setDel('state')}>{STATES.map((s) => <option key={s}>{s}</option>)}</select></Field>
                  <Field id="pin" label="PIN code" error={errors.pin}><input id="pin" className="input" inputMode="numeric" maxLength={6} autoComplete="postal-code" value={d.pin} onChange={(e) => { clearErr('pin'); setD((s) => ({ ...s, pin: e.target.value.replace(/\D/g, '') })); }} {...err('pin')} /></Field>
                </div>
              </fieldset>
              <fieldset>
                <legend className="display display-s">Delivery method</legend>
                <div className="ship-options">
                  {Object.entries(SHIPPING).map(([k, s]) => {
                    const w = deliveryWindow(d.pin, k);
                    const free = k === 'standard' && totals.subtotal - totals.discount >= 10000;
                    return (
                      <label key={k} className={`ship-option ${d.shipping === k ? 'is-active' : ''}`}>
                        <input type="radio" name="ship" value={k} checked={d.shipping === k} onChange={setDel('shipping')} />
                        <span>
                          <strong>{s.label}</strong>
                          <span className="small muted">{w ? `${w.from} – ${w.to}` : `${s.days[0]}–${s.days[1]} working days`}</span>
                        </span>
                        <span className="mono-num">{free ? 'Free' : formatINR(s.price)}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
              <button className="btn btn-block">Continue to payment <span className="arrow">→</span></button>
            </form>
          )}

          {step === 2 && (
            <form className="co-form" onSubmit={(e) => { e.preventDefault(); if (validatePayment()) setStep(3); }} noValidate>
              <fieldset>
                <legend className="display display-s">Payment method</legend>
                <div className="pay-tabs" role="radiogroup" aria-label="Payment method">
                  {[['upi', 'UPI'], ['card', 'Credit / Debit card'], ['cod', 'Cash on Delivery']].map(([k, l]) => (
                    <button type="button" key={k} role="radio" aria-checked={pay.method === k} className={`pay-tab ${pay.method === k ? 'is-active' : ''}`} onClick={() => { setPay((s) => ({ ...s, method: k })); setErrors({}); }}>
                      {l}
                    </button>
                  ))}
                </div>

                {pay.method === 'upi' && (
                  <div className="pay-panel">
                    <Field id="vpa" label="UPI ID" error={errors.vpa} hint="Google Pay, PhonePe, Paytm, BHIM or any UPI app">
                      <input id="vpa" className="input" placeholder="yourname@okaxis" value={pay.vpa} onChange={setP('vpa')} {...err('vpa')} />
                    </Field>
                    <div className="upi-qr" aria-hidden="true">{QR_CELLS.map((on, i) => <span key={i} className={on ? 'on' : ''} />)}</div>
                    <p className="tiny muted">Demo QR — not scannable. A collect request would be sent to your UPI app in a live store.</p>
                  </div>
                )}

                {pay.method === 'card' && (
                  <div className="pay-panel">
                    <Field id="card" label={`Card number ${cardBrand(pay.card) ? `· ${cardBrand(pay.card)}` : ''}`} error={errors.card}>
                      <input id="card" className="input mono-num" inputMode="numeric" autoComplete="off" placeholder="4111 1111 1111 1111" value={pay.card} onChange={(e) => { clearErr('card'); setPay((s) => ({ ...s, card: e.target.value.replace(/\D/g, '').slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ') })); }} {...err('card')} />
                    </Field>
                    <Field id="cname" label="Name on card" error={errors.cname}><input id="cname" className="input" autoComplete="off" value={pay.cname} onChange={setP('cname')} {...err('cname')} /></Field>
                    <div className="co-row">
                      <Field id="exp" label="Expiry (MM/YY)" error={errors.exp}>
                        <input id="exp" className="input mono-num" inputMode="numeric" placeholder="08/29" autoComplete="off" value={pay.exp} onChange={(e) => { clearErr('exp'); const v = e.target.value.replace(/\D/g, '').slice(0, 4); setPay((s) => ({ ...s, exp: v.length > 2 ? `${v.slice(0, 2)}/${v.slice(2)}` : v })); }} {...err('exp')} />
                      </Field>
                      <Field id="cvv" label="CVV" error={errors.cvv}><input id="cvv" className="input mono-num" inputMode="numeric" maxLength={4} type="password" autoComplete="off" value={pay.cvv} onChange={(e) => { clearErr('cvv'); setPay((s) => ({ ...s, cvv: e.target.value.replace(/\D/g, '') })); }} {...err('cvv')} /></Field>
                    </div>
                    <p className="tiny muted">Card details are validated in the browser only and never stored or sent.</p>
                  </div>
                )}

                {pay.method === 'cod' && (
                  <div className="pay-panel">
                    <p>Pay in cash or UPI to the courier on delivery. A handling fee of {formatINR(COD_FEE)} applies.</p>
                    <label className="check">
                      <input id="codOk" type="checkbox" checked={pay.codOk} onChange={setP('codOk')} {...err('codOk')} />
                      I’ll have {formatINR(totals.total)} ready on delivery
                    </label>
                    {errors.codOk && <p className="field-error" id="codOk-err" role="alert">{errors.codOk}</p>}
                  </div>
                )}
              </fieldset>
              <div className="co-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setStep(1)}>Back</button>
                <button className="btn">Review order <span className="arrow">→</span></button>
              </div>
            </form>
          )}

          {step === 3 && (
            <div className="co-form">
              <section className="review">
                <h2 className="display display-s">Delivering to</h2>
                <p>{d.name}<br />{d.line1}{d.line2 && <>, {d.line2}</>}<br />{d.city}, {d.state} {d.pin}<br /><span className="muted">{d.email} · +91 {d.phone}</span></p>
                <button className="small link-under" onClick={() => setStep(1)}>Edit</button>
              </section>
              <section className="review">
                <h2 className="display display-s">Delivery</h2>
                <p>{SHIPPING[d.shipping].label}{eta && <> — {eta.from} to {eta.to}</>}</p>
              </section>
              <section className="review">
                <h2 className="display display-s">Payment</h2>
                <p>{pay.method === 'upi' ? `UPI · ${pay.vpa}` : pay.method === 'card' ? `${cardBrand(pay.card) || 'Card'} ending ${pay.card.replace(/\D/g, '').slice(-4)}` : 'Cash on Delivery'}</p>
                <button className="small link-under" onClick={() => setStep(2)}>Edit</button>
              </section>
              <button className="btn btn-block" onClick={place} disabled={processing} aria-busy={processing}>
                {processing ? <><span className="spinner" aria-hidden="true" /> Processing simulation…</> : <>Place order — {formatINR(totals.total)}</>}
              </button>
              <p className="tiny muted center">This is a simulated transaction. No money will move.</p>
            </div>
          )}
        </div>

        <aside className="checkout-summary" aria-label="Order summary">
          <h2 className="display display-s">Order summary</h2>
          <ul className="bag-lines">{lines.map((l) => <BagLine key={l.id} line={l} compact />)}</ul>
          <DiscountField />
          <Totals totals={totals} />
        </aside>
      </div>
    </div>
  );
}
