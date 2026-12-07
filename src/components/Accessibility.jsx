import { useEffect, useState } from 'react';
import Dialog from './Dialog.jsx';
import { useA11y } from '../store/A11yContext.jsx';
import { useUI } from '../store/UIContext.jsx';
import {
  IconAccessibility, IconContrast, IconDrop, IconEye, IconMotion, IconKeyboard, IconVoice,
  IconLink, IconGuide, IconDyslexia, IconReset, IconText,
} from './Icons.jsx';

/** SVG colour matrices used by the colour-blind modes (daltonisation: shift lost contrast into visible channels). */
export function CvdFilters() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <filter id="cvd-protan" colorInterpolationFilters="linearRGB">
        <feColorMatrix type="matrix" values="1 0 0 0 0  -0.255 1.255 0 0 0  0.303 -0.545 1.242 0 0  0 0 0 1 0" />
      </filter>
      <filter id="cvd-deutan" colorInterpolationFilters="linearRGB">
        <feColorMatrix type="matrix" values="1 0 0 0 0  -0.438 1.438 0 0 0  0.262 -0.562 1.3 0 0  0 0 0 1 0" />
      </filter>
      <filter id="cvd-tritan" colorInterpolationFilters="linearRGB">
        <feColorMatrix type="matrix" values="1.05 -0.382 0.332 0 0  0 1.234 -0.234 0 0  0 0 1 0 0  0 0 0 1 0" />
      </filter>
    </svg>
  );
}

export function ReadingGuide() {
  const { settings } = useA11y();
  const [y, setY] = useState(-100);
  useEffect(() => {
    if (!settings.readingGuide) return;
    const move = (e) => setY(e.clientY);
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, [settings.readingGuide]);
  if (!settings.readingGuide) return null;
  return <div className="reading-guide" style={{ top: y }} aria-hidden="true" />;
}

/** Global keyboard shortcuts (ignored while typing). */
export function useShortcuts() {
  const { open, overlay } = useUI();
  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target;
      if (t.closest?.('input, textarea, select, [contenteditable="true"]')) return;
      if (overlay) return;
      const map = { '/': 'search', b: 'bag', m: 'menu', a: 'a11y' };
      const k = map[e.key.toLowerCase()];
      if (k) { e.preventDefault(); open(k); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, overlay]);
}

export function A11yFab() {
  const { open } = useUI();
  const { activeCount } = useA11y();
  return (
    <button className="a11y-fab" onClick={() => open('a11y')} aria-label={`Accessibility settings${activeCount ? `, ${activeCount} active` : ''} (shortcut A)`}>
      <IconAccessibility />
      {activeCount > 0 && <span className="badge" aria-hidden="true">{activeCount}</span>}
    </button>
  );
}

function Toggle({ k, icon: Icon, label, hint }) {
  const { settings, toggle } = useA11y();
  const on = settings[k];
  return (
    <button className="a11y-tile" aria-pressed={on} onClick={() => toggle(k)}>
      <Icon />
      <span>{label}</span>
      <span className="state">{on ? 'On' : 'Off'}{hint ? ` · ${hint}` : ''}</span>
    </button>
  );
}

export function A11yPanel() {
  const { isOpen, close } = useUI();
  const { settings, set, reset, systemReduced } = useA11y();
  const pct = Math.round(settings.textScale * 100);
  const step = (d) => set('textScale', Math.min(1.5, Math.max(0.9, +(settings.textScale + d).toFixed(2))));

  return (
    <Dialog open={isOpen('a11y')} onClose={close} kind="drawer-left" title="Accessibility" className="a11y-panel">
      <div className="panel-body">
        <p className="small muted">Adjust how AURA looks and behaves. Settings are saved on this device.</p>

        <div className="a11y-group">
          <h3>Vision</h3>
          <div className="a11y-grid">
            <Toggle k="contrast" icon={IconContrast} label="High contrast" />
            <Toggle k="grayscale" icon={IconDrop} label="Grayscale" />
            <Toggle k="highlightLinks" icon={IconLink} label="Highlight links" />
            <Toggle k="readingGuide" icon={IconGuide} label="Reading guide" />
          </div>
        </div>

        <div className="a11y-group">
          <h3 id="cvd-l">Colour-blind friendly</h3>
          <div className="cvd-options" role="radiogroup" aria-labelledby="cvd-l">
            {[
              ['none', 'Off'],
              ['protan', 'Protanopia (red)'],
              ['deutan', 'Deuteranopia (green)'],
              ['tritan', 'Tritanopia (blue)'],
            ].map(([v, l]) => (
              <button key={v} role="radio" aria-checked={settings.cvd === v} onClick={() => set('cvd', v)}>
                <IconEye style={{ width: '1rem', display: 'inline', verticalAlign: '-3px', marginRight: '0.4rem' }} />{l}
              </button>
            ))}
          </div>
          <p className="tiny muted">Also shows colour names on every swatch.</p>
        </div>

        <div className="a11y-group">
          <h3 id="ts-l">Text size</h3>
          <div className="text-size-ctrl" role="group" aria-labelledby="ts-l">
            <button onClick={() => step(-0.1)} aria-label="Decrease text size" disabled={settings.textScale <= 0.9}>A−</button>
            <output aria-live="polite"><IconText style={{ width: '1rem', display: 'inline', verticalAlign: '-3px' }} /> {pct}%</output>
            <button onClick={() => step(0.1)} aria-label="Increase text size" disabled={settings.textScale >= 1.5}>A+</button>
          </div>
          <Toggle k="dyslexia" icon={IconDyslexia} label="Dyslexia-friendly font" hint="OpenDyslexic" />
        </div>

        <div className="a11y-group">
          <h3>Motion & navigation</h3>
          <div className="a11y-grid">
            <Toggle k="reduceMotion" icon={IconMotion} label="Reduce motion" hint={systemReduced ? 'system on' : undefined} />
            <Toggle k="keyboard" icon={IconKeyboard} label="Keyboard navigation" />
            <Toggle k="screenReader" icon={IconVoice} label="Screen-reader mode" />
          </div>
          {settings.keyboard && (
            <ul className="shortcut-list" aria-label="Keyboard shortcuts">
              <li><kbd>Tab</kbd>Move between controls</li>
              <li><kbd>/</kbd>Search</li>
              <li><kbd>B</kbd>Open bag</li>
              <li><kbd>M</kbd>Open menu</li>
              <li><kbd>A</kbd>Accessibility panel</li>
              <li><kbd>Esc</kbd>Close any panel</li>
            </ul>
          )}
          {settings.screenReader && (
            <p className="tiny muted">Linear layouts, no animation or autoplaying video, and descriptive labels on every control.</p>
          )}
        </div>

        <button className="btn btn-ghost btn-block a11y-reset" onClick={reset}><IconReset /> Reset all settings</button>
      </div>
    </Dialog>
  );
}
