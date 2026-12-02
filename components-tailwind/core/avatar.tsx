const SIZES = { xs: 24, sm: 32, md: 40, lg: 48 };

/** Round avatar — guide/reviewer photo, with initials fallback. */
export function Avatar({ src = "", name = '', size = 'md', style = {}, ...rest }: {
  src?: string,
  name?: string,
  size?: "xs" | "sm" | "md" | "lg",
  style?: React.CSSProperties,
  [key: string]: any
}) {
  const dim = typeof size === 'number' ? size : (SIZES[size] || SIZES.md);
  const initials = name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  return (
    <span style={{
      width: dim, height: dim, borderRadius: '50%', overflow: 'hidden', flex: 'none',
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--wit-navy-100)', color: 'var(--wit-navy-600)',
      fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: dim * 0.4,
      border: '2px solid var(--color-surface)', boxShadow: 'var(--shadow-xs)', ...style,
    }} {...rest}>
      {src ? <img src={src} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initials}
    </span>
  );
}

/** Overlapping avatar cluster — "4.8 from 4,433 travellers" social proof. */
export function AvatarGroup({ people = [], size = 'sm', max = 4, style = {}, ...rest }: {
  people?: any[],
  size?: "xs" | "sm" | "md" | "lg",
  max?: number,
  style?: React.CSSProperties,
  [key: string]: any
}) {
  const dim = typeof size === 'number' ? size : (SIZES[size] || SIZES.sm);
  const shown = people.slice(0, max);
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', ...style }} {...rest}>
      {shown.map((p, i) => (
        <Avatar key={i} src={p.src} name={p.name} size={size}
          style={{ marginLeft: i === 0 ? 0 : -dim * 0.32, zIndex: shown.length - i }} />
      ))}
    </span>
  );
}