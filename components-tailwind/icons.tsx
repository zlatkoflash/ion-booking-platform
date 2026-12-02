"use client";

import React, { createElement, CSSProperties, ReactNode, useState } from 'react';

/**
 * Walks in Town icon set.
 * Path data adapted from Lucide (lucide.dev, ISC license) — the substitute icon
 * family for the brand. Even ~2px stroke, round caps/joins, friendly.
 */
const PATHS: Record<string, string> = {
  'map-pin': 'M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z|circle:12,10,3',
  star: 'M12 2l2.9 6.3 6.9.7-5.1 4.6 1.4 6.8L12 17.6 5.9 20.4l1.4-6.8L2.2 9l6.9-.7L12 2Z',
  heart: 'M19 5.5a4.5 4.5 0 0 0-7 .8 4.5 4.5 0 0 0-7-.8c-1.7 1.7-1.8 4.6.3 6.7L12 19l6.7-6.8c2.1-2.1 2-5-.3-6.7Z',
  calendar: 'M8 2v4M16 2v4M3 9h18|rect:3,5,18,17,2',
  clock: 'M12 7v5l3 2|circle:12,12,9',
  users: 'M16 19v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2|circle:9,7,3|M22 19v-2a4 4 0 0 0-3-3.8M16 3.2A4 4 0 0 1 16 11',
  check: 'M20 6 9 17l-5-5',
  'check-circle': 'M9 12l2 2 4-4|circle:12,12,9',
  mail: 'M3 6h18v12.5H3z M3.5 7 12 13l8.5-6',
  'chevron-right': 'M9 6l6 6-6 6',
  'chevron-left': 'M15 6l-6 6 6 6',
  'chevron-down': 'M6 9l6 6 6-6',
  search: 'M21 21l-4.3-4.3|circle:11,11,7',
  'shield-check': 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z|M9 12l2 2 4-4',
  x: 'M18 6 6 18M6 6l12 12',
  lock: 'M7 11V8a5 5 0 0 1 10 0v3|rect:4,11,16,11,2',
  globe: 'M2 12h20|M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18Z|circle:12,12,9',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  'arrow-right': 'M5 12h14M13 6l6 6-6 6',
  ticket: 'M3 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2Z|M13 5v14',
  download: 'M12 3v12M7 10l5 5 5-5|M5 21h14',
  sparkles: 'M12 3l1.8 4.7L18.5 9l-4.7 1.8L12 15l-1.8-4.2L5.5 9l4.7-1.3L12 3Z',
  menu: 'M3 6h18M3 12h18M3 18h18',
  user: 'M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2|circle:12,7,4',
  message: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z',
  filter: 'M3 5h18M6 12h12M10 19h4',
  edit: 'M12 20h9|M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z',
  compass: 'M16.24 7.76l-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12Z|circle:12,12,10',
  landmark: 'M3 21h18M2 10l10-6 10 6M5 10v11M9 10v11M15 10v11M19 10v11',
  image: 'M21 15l-5-5L5 21|rect:3,3,18,18,2|circle:8.5,8.5,1.5',
  utensils: 'M4 2v6a2 2 0 0 0 4 0V2M6 10v12|M16 2a4 4 0 0 0-4 4v5h4M16 2v20',
  mountain: 'M8 3l4 8 5-5 5 15H2L8 3Z',
  bell: 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9|M10.3 21a1.94 1.94 0 0 0 3.4 0',
  headphones: 'M3 14v-3a9 9 0 0 1 18 0v3|M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Z|M21 14h-3a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-5Z',
};

export function Icon({
  name,
  size = 20,
  color = 'currentColor',
  strokeWidth = 2,
  style = {},
  ...rest
}: {
  name: string;
  size?: number | string;
  color?: string;
  strokeWidth?: number | string;
  style?: CSSProperties;
  [key: string]: any;
}) {
  const spec = PATHS[name];
  if (!spec) return null;
  const parts = spec.split('|');

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{
        display: 'block',
        flex: 'none',
        ...style,
      }}
      aria-hidden="true"
      {...rest}
    >
      {parts.map((p, i) => {
        if (p.startsWith('circle:')) {
          const [cx, cy, r] = p.slice(7).split(',');
          return <circle key={i} cx={cx} cy={cy} r={r} />;
        }
        if (p.startsWith('rect:')) {
          const [x, y, w, h, rx] = p.slice(5).split(',');
          return <rect key={i} x={x} y={y} width={w} height={h} rx={rx} />;
        }
        return <path key={i} d={p} />;
      })}
    </svg>
  );
}



/* ---------- suitcase (cart) ---------- */
export function SuitcaseIcon({
  size = 19,
  color = 'var(--wit-navy-700)'
}) {
  return /*#__PURE__*/createElement("svg", {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: color,
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true"
  }, /*#__PURE__*/createElement("rect", {
    x: "5",
    y: "8",
    width: "14",
    height: "12",
    rx: "2"
  }), /*#__PURE__*/createElement("path", {
    d: "M9 8V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"
  }), /*#__PURE__*/createElement("path", {
    d: "M5 13h14"
  }), /*#__PURE__*/createElement("path", {
    d: "M8.5 20v1.5M15.5 20v1.5"
  }));
}


export function TrustChip({ icon = 'check', children, style = {}, ...rest }: { icon?: string, children: ReactNode, style?: CSSProperties, [key: string]: any }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 8,
      fontFamily: 'var(--font-body)', fontSize: 13, fontWeight: 600,
      color: 'var(--wit-navy-800)', whiteSpace: 'nowrap', ...style,
    }} {...rest}>
      <Icon name={icon} size={16} color="var(--wit-navy-700)" strokeWidth={2.4} />
      {children}
    </span>
  );
}


const SIZES = { sm: 36, md: 44, lg: 52 };


/** Circular icon-only button — wishlist heart, close, carousel chevrons, header actions. */
export function IconButton({
  icon, label, size = 'md', variant = 'surface', active = false,
  onClick, style = {}, ...rest
}: {
  icon: string;
  label: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'surface' | 'glass' | 'ghost';
  active?: boolean;
  onClick?: () => void;
  style?: CSSProperties;
  [key: string]: any;
}) {
  const dim = SIZES[size] || SIZES.md;
  const [hover, setHover] = useState(false);
  const palettes = {
    surface: { bg: 'var(--color-surface)', fg: 'var(--color-text)', border: 'var(--color-border)', shadow: 'var(--shadow-sm)' },
    glass: { bg: 'rgba(255,255,255,0.92)', fg: 'var(--color-primary)', border: 'transparent', shadow: 'var(--shadow-md)' },
    ghost: { bg: 'transparent', fg: 'var(--color-text)', border: 'transparent', shadow: 'none' },
  };
  const p = palettes[variant] || palettes.surface;
  const heartActive = active && icon === 'heart';
  return (
    <button
      type="button" aria-label={label} onClick={onClick}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{
        width: dim, height: dim, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        borderRadius: '50%', background: p.bg, border: `1px solid ${p.border}`,
        color: heartActive ? 'var(--wit-danger)' : p.fg, cursor: 'pointer',
        boxShadow: p.shadow, transform: hover ? 'scale(1.06)' : 'scale(1)',
        transition: 'transform var(--dur-fast) var(--ease-out), background var(--dur-fast)',
        WebkitTapHighlightColor: 'transparent', padding: 0, ...style,
      }}
      {...rest}
    >
      <Icon name={icon} size={Math.round(dim * 0.46)} color={heartActive ? 'var(--wit-danger)' : undefined}
        style={heartActive ? { fill: 'var(--wit-danger)' } : undefined} />
    </button>
  );
}



/** Solid (filled) variant — for star ratings and active hearts. */
export function IconSolid({ name, size = 20, color = 'currentColor', style = {}, ...rest }: {
  name: string;
  size?: number;
  color?: string;
  style?: CSSProperties;
  [key: string]: any;
}) {
  const spec = PATHS[name];
  if (!spec) return null;
  const d = spec.split('|')[0];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color}
      style={{ display: 'block', flex: 'none', ...style }} aria-hidden="true" {...rest}>
      <path d={d} />
    </svg>
  );
}