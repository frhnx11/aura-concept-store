import { useEffect } from 'react';
import { TLink, Img } from '../components/Motion.jsx';

export default function NotFound() {
  useEffect(() => { document.title = 'Off trail — AURA'; }, []);
  return (
    <section className="notfound on-dark">
      <Img k="land-mist" alt="" className="media-cover" />
      <div className="notfound-copy wrap">
        <p className="eyebrow">Error 404</p>
        <h1 className="display display-xxl">Off trail</h1>
        <p className="lede">The path you followed disappears into the fog. Let’s get you back to the route.</p>
        <TLink to="/" className="btn btn-light">Back to base camp <span className="arrow">→</span></TLink>
      </div>
    </section>
  );
}
