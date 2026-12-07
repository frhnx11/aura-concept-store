import { useEffect } from 'react';
import { allCredits } from '../lib/media.js';

export default function Credits() {
  useEffect(() => { document.title = 'Credits — AURA'; }, []);
  const credits = allCredits();
  const byPerson = Object.values(
    credits.reduce((acc, c) => {
      acc[c.by] ??= { by: c.by, items: [] };
      acc[c.by].items.push(c);
      return acc;
    }, {}),
  ).sort((a, b) => a.by.localeCompare(b.by));

  return (
    <div className="page-simple wrap">
      <p className="eyebrow">Credits</p>
      <h1 className="display display-xl">With thanks</h1>
      <div className="credits-intro">
        <p className="lede">This is a non-commercial concept store. Photography and film are from <a className="link-under" href="https://www.pexels.com" target="_blank" rel="noreferrer">Pexels</a>, used under the Pexels licence. Garments shown are not AURA products.</p>
        <p className="small muted">Typefaces: Anton (SIL Open Font License) · Codec Pro by Zetafonts (CC BY-NC) · OpenDyslexic (SIL OFL) for the dyslexia-friendly mode. Logo artwork redrawn from the AURA brand guide.</p>
      </div>
      <ul className="credits-list">
        {byPerson.map((p) => (
          <li key={p.by}>
            <span>{p.by}</span>
            <span className="credits-links">
              {p.items.map((it, i) => (
                <a key={it.key} href={it.url} target="_blank" rel="noreferrer" className="link-under small">{it.type} {i + 1}</a>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
