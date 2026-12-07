import { useEffect, useMemo, useRef, useState } from 'react';
import Dialog from './Dialog.jsx';
import { Img, TLink } from './Motion.jsx';
import { Swatches, SizePicker, WishButton } from './ProductBits.jsx';
import { IconRuler, IconUpload, IconCheck } from './Icons.jsx';
import { useUI } from '../store/UIContext.jsx';
import { useShop } from '../store/ShopContext.jsx';
import { getProduct, SIZE_CHART, FIT_RANGES, APPAREL_SIZES, categoryName, COLOURS } from '../data/products.js';
import { formatINR } from '../lib/format.js';

/* ------------------------------ Quick view ------------------------------ */
export function QuickView() {
  const { overlay, isOpen, close, open } = useUI();
  const { addToBag } = useShop();
  const product = isOpen('quickview') ? getProduct(overlay.payload) : null;
  const [colour, setColour] = useState(null);
  const [size, setSize] = useState(null);
  const [error, setError] = useState('');
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (product) { setColour(product.colours[0]); setSize(product.sizes.length === 1 ? product.sizes[0] : null); setError(''); setActive(0); }
  }, [product]);

  if (!product) return null;
  const add = () => {
    if (!size) { setError('Please select a size'); return; }
    addToBag(product.id, colour, size);
    close();
  };

  return (
    <Dialog open onClose={close} kind="modal" title={`Quick view: ${product.name}`} hideTitle className="quickview">
      <div className="qv-grid">
        <div className="qv-gallery">
          <div className="ratio qv-main">
            {product.images.map((im, i) => (
              <Img key={im.key} k={im.key} alt={`${product.name} — ${im.view}`} className={i === active ? 'is-active' : ''} />
            ))}
          </div>
          <div className="qv-thumbs" role="tablist" aria-label="Product views">
            {product.images.map((im, i) => (
              <button key={im.key} role="tab" aria-selected={i === active} className={`ratio ${i === active ? 'is-active' : ''}`} onClick={() => setActive(i)} aria-label={im.view}>
                <Img k={im.key} alt="" />
              </button>
            ))}
          </div>
        </div>
        <div className="qv-info">
          <p className="eyebrow">{categoryName(product.category)}</p>
          <h2 className="display display-m">{product.name}</h2>
          <p className="qv-price mono-num">{formatINR(product.price)}</p>
          <p className="muted">{product.tagline}</p>
          <div className="pdp-block">
            <p className="label-row"><span>Colour</span><span className="muted">{COLOURS[colour]?.name}</span></p>
            <Swatches product={product} value={colour} onChange={setColour} />
          </div>
          <div className="pdp-block">
            <p className="label-row">
              <span>Size</span>
              {product.sizeChart && (
                <button className="small link-under" onClick={() => open('sizechart', { chart: product.sizeChart, name: product.name, back: product.id })}>Size chart</button>
              )}
            </p>
            <SizePicker product={product} value={size} onChange={(s) => { setSize(s); setError(''); }} error={error} />
          </div>
          <div className="qv-actions">
            <button className="btn" onClick={add}>Add to bag — {formatINR(product.price)}</button>
            <WishButton productId={product.id} />
          </div>
          <TLink to={`/product/${product.id}`} className="link-under small">View full details</TLink>
        </div>
      </div>
    </Dialog>
  );
}

/* ------------------------------ Size chart ------------------------------ */
export function SizeChartModal() {
  const { overlay, isOpen, close, open } = useUI();
  const [tab, setTab] = useState('tops');
  const payload = isOpen('sizechart') ? overlay.payload : null;
  useEffect(() => { if (payload?.chart) setTab(payload.chart); }, [payload]);
  if (!payload) return null;
  const chart = SIZE_CHART[tab];
  const onClose = () => (payload.back ? open('quickview', payload.back) : close());

  return (
    <Dialog open onClose={onClose} kind="drawer-right" title="Size chart" className="sizechart">
      {payload.name && <p className="muted small">For {payload.name}</p>}
      <div className="tabs" role="tablist" aria-label="Garment type">
        {Object.entries(SIZE_CHART).map(([k, v]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={`tab ${tab === k ? 'is-active' : ''}`} onClick={() => setTab(k)}>{v.label}</button>
        ))}
      </div>
      <div className="table-scroll">
        <table className="size-table">
          <caption className="sr-only">{chart.label} — body measurements in centimetres</caption>
          <thead><tr>{chart.columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
          <tbody>
            {chart.rows.map((r) => (
              <tr key={r[0]}>{r.map((cell, i) => (i === 0 ? <th key={i} scope="row">{cell}</th> : <td key={i}>{cell}</td>))}</tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="tiny upper muted">All measurements in centimetres (cm) · body measurements, not garment</p>
      <div className="measure-guide">
        <h3 className="upper small">How to measure</h3>
        <ol>
          <li><strong>Chest</strong> — around the fullest part of the chest, under the arms, tape level.</li>
          <li><strong>Waist</strong> — around your natural waistline, keeping the tape comfortably loose.</li>
          <li><strong>Hip</strong> — around the fullest part of the hips, feet together.</li>
          <li><strong>Sleeve</strong> — from centre back of neck, over the shoulder, to the wrist.</li>
          <li><strong>Inseam</strong> — from the crotch to the floor along the inner leg, barefoot.</li>
        </ol>
        <p className="small muted">Between sizes? Choose the larger size for layering, the smaller for a close fit.</p>
      </div>
    </Dialog>
  );
}

/* --------------------------- Virtual fitting ---------------------------- */
const DEFAULTS = { height: 175, chest: 96, waist: 82, hip: 98, fit: 'regular' };

function recommend(kind, m) {
  const ranges = FIT_RANGES[kind];
  const keys = Object.keys(ranges).filter((k) => m[k]);
  const scores = APPAREL_SIZES.map((_, i) =>
    keys.reduce((s, k) => {
      const [lo, hi] = ranges[k][i];
      const v = Number(m[k]);
      const w = k === 'height' ? 0.5 : 1;
      return s + w * (v < lo ? lo - v : v > hi ? v - hi : 0);
    }, 0),
  );
  let best = scores.indexOf(Math.min(...scores));
  // Fit preference nudges when the body sits at the edge of a range
  const primary = kind === 'tops' ? 'chest' : 'waist';
  const [lo, hi] = ranges[primary][best];
  const pos = (Number(m[primary]) - lo) / (hi - lo);
  if (m.fit === 'relaxed' && pos > 0.5 && best < 5) best += 1;
  if (m.fit === 'close' && pos < 0.35 && best > 0) best -= 1;
  const perMeasure = keys.map((k) => {
    const [l, h] = ranges[k][best];
    const v = Number(m[k]);
    const p = (v - l) / (h - l);
    const verdict = v < l ? 'Roomy' : v > h ? 'Snug' : p < 0.33 ? 'Relaxed' : p > 0.66 ? 'Close' : 'Ideal';
    return { k, verdict, p: Math.max(0, Math.min(1, p)) };
  });
  const confidence = Math.max(55, Math.round(96 - scores[best] * 4 - (m.fit !== 'regular' ? 4 : 0)));
  return { size: APPAREL_SIZES[best], perMeasure, confidence };
}

export function VirtualFitModal() {
  const { overlay, isOpen, close } = useUI();
  const payload = isOpen('fit') ? overlay.payload : null;
  const product = payload ? getProduct(payload.productId) : null;
  const [m, setM] = useState(DEFAULTS);
  const [photo, setPhoto] = useState(null);
  const [overlayPos, setOverlayPos] = useState({ x: 50, y: 45, scale: 60, opacity: 75 });
  const dragging = useRef(null);
  const stageRef = useRef(null);

  useEffect(() => () => photo && URL.revokeObjectURL(photo), [photo]);
  const kind = product?.sizeChart || 'tops';
  const result = useMemo(() => (product ? recommend(kind, m) : null), [product, kind, m]);
  if (!product) return null;

  const set = (k) => (e) => setM((s) => ({ ...s, [k]: e.target.value }));
  const onFile = (e) => {
    const f = e.target.files?.[0];
    if (!f || !f.type.startsWith('image/')) return;
    if (photo) URL.revokeObjectURL(photo);
    setPhoto(URL.createObjectURL(f));
  };
  const onPointerDown = (e) => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); };
  const onPointerMove = (e) => {
    if (!dragging.current || !stageRef.current) return;
    const r = stageRef.current.getBoundingClientRect();
    setOverlayPos((o) => ({ ...o, x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }));
  };
  const nudge = (e) => {
    const step = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key];
    if (step) { e.preventDefault(); setOverlayPos((o) => ({ ...o, x: o.x + step[0], y: o.y + step[1] })); }
  };
  const fields = kind === 'tops' ? ['height', 'chest', 'waist', 'hip'] : ['height', 'waist', 'hip'];

  return (
    <Dialog open onClose={close} kind="modal" title="Virtual fitting" className="vfit">
      <p className="demo-tag">Demonstration only — measurement-based estimate, not AI body scanning</p>
      <div className="vfit-grid">
        <section className="vfit-stage-wrap" aria-label="Try-on preview">
          <div
            className="vfit-stage"
            ref={stageRef}
            onPointerMove={onPointerMove}
            onPointerUp={() => (dragging.current = false)}
          >
            {photo ? (
              <img src={photo} alt="Your uploaded photo" className="vfit-photo" />
            ) : (
              <div className="vfit-placeholder">
                <IconUpload />
                <p>Upload a full-length photo, facing the camera</p>
                <p className="tiny muted">Stays on your device — nothing is uploaded</p>
              </div>
            )}
            {photo && (
              <div
                className="vfit-garment"
                role="slider"
                tabIndex={0}
                aria-label="Garment position — drag or use arrow keys"
                aria-valuetext={`x ${Math.round(overlayPos.x)}%, y ${Math.round(overlayPos.y)}%`}
                onPointerDown={onPointerDown}
                onKeyDown={nudge}
                style={{ left: `${overlayPos.x}%`, top: `${overlayPos.y}%`, width: `${overlayPos.scale}%`, opacity: overlayPos.opacity / 100 }}
              >
                <Img k={product.images[0].key} alt="" draggable={false} />
              </div>
            )}
          </div>
          <div className="vfit-controls">
            <label className="btn btn-ghost vfit-upload">
              <IconUpload /> {photo ? 'Replace photo' : 'Upload photo'}
              <input type="file" accept="image/*" onChange={onFile} className="sr-only" />
            </label>
            {photo && (
              <>
                <label className="range"><span className="tiny upper">Garment size</span>
                  <input type="range" min="20" max="100" value={overlayPos.scale} onChange={(e) => setOverlayPos((o) => ({ ...o, scale: +e.target.value }))} />
                </label>
                <label className="range"><span className="tiny upper">Opacity</span>
                  <input type="range" min="20" max="100" value={overlayPos.opacity} onChange={(e) => setOverlayPos((o) => ({ ...o, opacity: +e.target.value }))} />
                </label>
              </>
            )}
          </div>
        </section>

        <section className="vfit-form" aria-label="Your measurements">
          <h3 className="display display-s">{product.name}</h3>
          <p className="small muted">Enter body measurements in centimetres.</p>
          <div className="vfit-fields">
            {fields.map((k) => (
              <div className="field" key={k}>
                <label htmlFor={`vf-${k}`}>{k} (cm)</label>
                <input id={`vf-${k}`} className="input" type="number" inputMode="numeric" min="40" max="230" value={m[k]} onChange={set(k)} />
              </div>
            ))}
          </div>
          <fieldset className="vfit-pref">
            <legend className="tiny upper muted">Fit preference</legend>
            {['close', 'regular', 'relaxed'].map((f) => (
              <label key={f} className={`chip ${m.fit === f ? 'is-active' : ''}`}>
                <input type="radio" name="fitpref" value={f} checked={m.fit === f} onChange={set('fit')} className="sr-only" />
                {f}
              </label>
            ))}
          </fieldset>

          {result && (
            <div className="vfit-result" aria-live="polite">
              <p className="tiny upper muted">Recommended size</p>
              <p className="vfit-size display">{result.size}</p>
              <p className="small">{result.confidence}% match · {product.fit}</p>
              <ul className="vfit-bars">
                {result.perMeasure.map((r) => (
                  <li key={r.k}>
                    <span className="upper tiny">{r.k}</span>
                    <span className="vfit-bar" aria-hidden="true"><span style={{ left: `${r.p * 100}%` }} /></span>
                    <span className="small">{r.verdict}</span>
                  </li>
                ))}
              </ul>
              {payload.onPick && !product.soldOut.includes(result.size) && (
                <button className="btn btn-block" onClick={() => { payload.onPick(result.size); close(); }}>
                  <IconCheck /> Select size {result.size}
                </button>
              )}
              {product.soldOut.includes(result.size) && <p className="field-error">Size {result.size} is currently sold out.</p>}
            </div>
          )}
          <p className="tiny muted"><IconRuler style={{ display: 'inline', width: '1em', verticalAlign: '-2px' }} /> Uses the AURA size chart ranges. A genuine AI fitting service is not connected in this demo.</p>
        </section>
      </div>
    </Dialog>
  );
}
