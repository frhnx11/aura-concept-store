import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { load, save } from '../lib/storage.js';

export const A11Y_DEFAULTS = {
  contrast: false,
  grayscale: false,
  cvd: 'none', // none | protan | deutan | tritan
  textScale: 1,
  dyslexia: false,
  reduceMotion: false,
  keyboard: false,
  screenReader: false,
  highlightLinks: false,
  readingGuide: false,
};

const A11yContext = createContext(null);

const prefersReduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function A11yProvider({ children }) {
  const [settings, setSettings] = useState(() => ({ ...A11Y_DEFAULTS, ...load('aura.a11y', {}) }));
  const [systemReduced, setSystemReduced] = useState(prefersReduced);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setSystemReduced(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  useEffect(() => {
    save('aura.a11y', settings);
    const html = document.documentElement;
    const reduce = settings.reduceMotion || systemReduced || settings.screenReader;
    html.dataset.contrast = settings.contrast ? 'high' : 'normal';
    html.dataset.dyslexia = String(settings.dyslexia);
    html.dataset.motion = reduce ? 'reduce' : 'full';
    html.dataset.keyboard = String(settings.keyboard);
    html.dataset.sr = String(settings.screenReader);
    html.dataset.links = String(settings.highlightLinks);
    html.style.setProperty('--text-scale', settings.textScale);
    const filters = [];
    if (settings.grayscale) filters.push('grayscale(1)');
    if (settings.cvd !== 'none') filters.push(`url(#cvd-${settings.cvd})`);
    html.style.filter = filters.join(' ');
  }, [settings, systemReduced]);

  const value = useMemo(
    () => ({
      settings,
      set: (key, val) => setSettings((s) => ({ ...s, [key]: val })),
      toggle: (key) => setSettings((s) => ({ ...s, [key]: !s[key] })),
      reset: () => setSettings(A11Y_DEFAULTS),
      reducedMotion: settings.reduceMotion || systemReduced || settings.screenReader,
      systemReduced,
      activeCount: Object.entries(settings).filter(([k, v]) => v !== A11Y_DEFAULTS[k]).length,
    }),
    [settings, systemReduced],
  );

  return <A11yContext.Provider value={value}>{children}</A11yContext.Provider>;
}

export const useA11y = () => useContext(A11yContext);
