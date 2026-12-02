import { Fragment } from "react/jsx-runtime";
import { Icon } from "../icons";

/** Progress stepper — checkout (Contact Details / Ticket Info / Payment Details). */
export function Stepper({ steps = [], current = 0, style = {}, ...rest }: { steps: string[]; current: number; style?: React.CSSProperties }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', ...style }} {...rest}>
      {steps.map((label, i) => {
        const done = i < current;
        const active = i === current;
        const reached = done || active;
        return (
          <Fragment key={i}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, flex: 'none', width: 96 }}>
              <div style={{
                width: 26, height: 26, borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: reached ? 'var(--color-primary)' : 'var(--color-surface)',
                border: `2px solid ${reached ? 'var(--color-primary)' : 'var(--color-border-strong)'}`,
                color: reached ? '#fff' : 'var(--color-text-subtle)',
                fontSize: 12, fontWeight: 700, transition: 'all var(--dur-base)',
              }}>
                {done ? <Icon name="check" size={14} strokeWidth={3} /> : i + 1}
              </div>
              <span style={{
                fontFamily: 'var(--font-body)', fontSize: 12, fontWeight: active ? 700 : 600,
                textAlign: 'center', lineHeight: 1.2,
                color: active ? 'var(--color-text)' : 'var(--color-text-subtle)',
              }}>{label}</span>
            </div>
            {i < steps.length - 1 && (
              <div style={{ flex: 1, height: 2, marginTop: 13, borderRadius: 2,
                background: i < current ? 'var(--color-primary)' : 'var(--color-border)' }} />
            )}
          </Fragment>
        );
      })}
    </div>
  );
}