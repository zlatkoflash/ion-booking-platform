"use client";

import { useState } from "react";

/** Underline tab bar — Tour Detail (Overview / Testimonials / Tour Route / What's Included). */
export function Tabs({ tabs = [], value, onChange, style = {}, ...rest }:{
  tabs: { id: string; label: string }[];
  value?: string;
  onChange?: (id: string) => void;
  style?: React.CSSProperties;
  [key: string]: any;
}) {
  const [internal, setInternal] = useState(tabs[0]?.id);
  const active = value !== undefined ? value : internal;
  const select = (id: string) => { 
    setInternal(id); 
    onChange && onChange(id); 
  };
  return (
    <div role="tablist" style={{
      display: 'flex', gap: 4, borderBottom: '1px solid var(--color-border)',
      overflowX: 'auto', scrollbarWidth: 'none', ...style,
    }} {...rest}>
      {tabs.map(t => {
        const on = t.id === active;
        return (
          <button key={t.id} role="tab" aria-selected={on} onClick={() => {
            select(t.id)
          }}
            style={{
              appearance: 'none', background: 'none', border: 'none', cursor: 'pointer',
              padding: '12px 4px', marginRight: 16, fontFamily: 'var(--font-body)',
              fontSize: 15, fontWeight: on ? 700 : 600,
              color: on ? 'var(--color-primary)' : 'var(--color-text-muted)',
              borderBottom: `2.5px solid ${on ? 'var(--color-accent)' : 'transparent'}`,
              marginBottom: -1, whiteSpace: 'nowrap', transition: 'color var(--dur-fast)',
            }}>
            {t.label}
          </button>
        );
      })}
    </div>
  );
}