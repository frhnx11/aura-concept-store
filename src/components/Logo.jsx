import paths from '../assets/brand/paths.json';

/**
 * AURA brand marks, traced from the brand guide artwork.
 * variant: 'mono' (currentColor) | 'duo' (black + logo green, light backgrounds only)
 */
export function Wordmark({ variant = 'mono', className, title = 'AURA', decorative = false, ...rest }) {
  const { w, h, d, green } = paths.wordmark;
  const a11y = decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': title };
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={className} {...a11y} {...rest}>
      <path fill={variant === 'duo' ? '#000' : 'currentColor'} fillRule="evenodd" d={d} />
      {variant === 'duo' && <path fill="var(--logo-green)" fillRule="evenodd" d={green} />}
    </svg>
  );
}

export function Monogram({ className, decorative = true, ...rest }) {
  const { w, h, d } = paths.monogram;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={className} aria-hidden={decorative || undefined} role={decorative ? undefined : 'img'} aria-label={decorative ? undefined : 'AURA'} {...rest}>
      <path fill="currentColor" fillRule="evenodd" d={d} />
    </svg>
  );
}

export function ClimberMark({ className, ...rest }) {
  const { w, h, d } = paths.mark4;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={className} aria-hidden="true" {...rest}>
      <path fill="currentColor" fillRule="evenodd" d={d} />
    </svg>
  );
}

/** Wordmark + tagline lockup ("Conquer every quest" set in Anton, as in the guide). */
export function Lockup({ variant = 'mono', className = '' }) {
  return (
    <div className={`lockup ${className}`}>
      <Wordmark variant={variant} className="lockup-mark" />
      <span className="lockup-tag">Conquer every quest</span>
    </div>
  );
}
