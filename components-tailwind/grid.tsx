export const cx = (...a: string[]) => a.filter(Boolean).join(' ');
const MAXW: { [key: string]: string } = { read: 'max-w-read', narrow: 'max-w-narrow', wide: 'max-w-wide 2xl:max-w-wide-2xl', full: '' };

export function Container({ size = 'wide', className = "", children, style }: {
  size?: 'wide' | 'wide-2xl' | string;
  className?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}) {
  return <div className={cx('mx-auto w-full px-5 md:px-8 xl:px-10 3xl:px-12', MAXW[size] || MAXW.wide, className)} style={style}>{children}</div>;
}

/* ---------- Grid — responsive card grid (SPEC §3) ---------- */
export function Grid({ cols = { base: 1, sm: 2, lg: 3, xl: 4 }, gap = 'gap-4 lg:gap-5', className = "", children }: {
  cols?: { base?: number; sm?: number; md?: number; lg?: number; xl?: number; '2xl'?: number };
  gap?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const c: string[] = ['grid', `grid-cols-${cols.base || 1}`, cols.sm && `sm:grid-cols-${cols.sm}`, cols.md && `md:grid-cols-${cols.md}`, cols.lg && `lg:grid-cols-${cols.lg}`, cols.xl && `xl:grid-cols-${cols.xl}`, cols['2xl'] && `2xl:grid-cols-${cols['2xl']}`, gap, className] as string[];
  return <div className={cx(...c)}>{children}</div>;
}