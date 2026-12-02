"use client";

import { Icon } from "./icons";

export function Tag({ icon, children, style = {}, ...rest }:{
  icon?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
  [key: string]: any;
}) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      color: 'var(--color-text-muted)', fontFamily: 'var(--font-body)',
      fontSize: 13, fontWeight: 500, lineHeight: 1.2, ...style,
    }} {...rest}>
      {icon && <Icon name={icon} size={15} color="var(--wit-navy-400)" />}
      {children}
    </span>
  );
}