import { WIT_DATA } from "@/utils/template-demo-data";
import { AvatarGroup } from "../core/avatar";
import { Icon } from "../icons";
import { Reveal } from "../shared";

/*function ChannelGlyph({ kind }: {
  kind: "whatsapp" | "imessage" | "telegram" | "mail" | "phone";
}) {
  const common = { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: '#fff', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };
  if (kind === 'whatsapp') return (<svg {...common}><path d="M21 11.5a8.4 8.4 0 0 1-12.5 7.3L3 21l2.2-5.4A8.4 8.4 0 1 1 21 11.5Z" /><path d="M8.8 8.4c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .6.5l.7 1.5c.1.2 0 .4-.1.5l-.4.5c-.1.2-.2.3 0 .6a6 6 0 0 0 2.6 2.3c.3.1.4 0 .6-.1l.5-.6c.2-.2.3-.2.5-.1l1.5.7c.2.1.3.2.3.4 0 .6-.4 1.2-.9 1.4-.6.2-1.4.3-3-.4a9 9 0 0 1-3.9-3.4c-.6-.9-.9-1.8-.9-2.5 0-.6.3-1 .6-1.3Z" fill="#fff" stroke="none" /></svg>);
  if (kind === 'imessage') return (<svg {...common}><path d="M12 4c4.4 0 8 2.9 8 6.5S16.4 17 12 17a9.7 9.7 0 0 1-2.3-.3L5 18l1-2.4A6.4 6.4 0 0 1 4 10.5C4 6.9 7.6 4 12 4Z" /></svg>);
  if (kind === 'telegram') return (<svg {...common}><path d="M22 2 11 13" /><path d="M22 2 15 22l-4-9-9-4 20-7Z" /></svg>);
  if (kind === 'mail') return (<svg {...common}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3.5 6.5 12 13l8.5-6.5" /></svg>);
  if (kind === 'phone') return (<svg {...common}><path d="M21 16.5v2.6a1.8 1.8 0 0 1-2 1.8 17.9 17.9 0 0 1-7.8-2.8 17.6 17.6 0 0 1-5.4-5.4A17.9 17.9 0 0 1 3 4.9a1.8 1.8 0 0 1 1.8-2h2.6a1.8 1.8 0 0 1 1.8 1.6c.1.9.3 1.7.6 2.5a1.8 1.8 0 0 1-.4 1.9l-1.1 1.1a14.4 14.4 0 0 0 5.4 5.4l1.1-1.1a1.8 1.8 0 0 1 1.9-.4c.8.3 1.6.5 2.5.6a1.8 1.8 0 0 1 1.5 1.9Z" /></svg>);
  return null;
}*/

export function ChannelGlyph({ kind }: {
  kind: "whatsapp" | "imessage" | "telegram" | "mail" | "phone";
}) {
  const common: React.SVGProps<SVGSVGElement> = {
    width: 16,
    height: 16,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: '#fff',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  };

  if (kind === 'whatsapp') {
    return (
      <svg {...common}>
        <path d="M21 11.5a8.4 8.4 0 0 1-12.5 7.3L3 21l2.2-5.4A8.4 8.4 0 1 1 21 11.5Z" />
        <path
          d="M8.8 8.4c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .6.5l.7 1.5c.1.2 0 .4-.1.5l-.4.5c-.1.2-.2.3 0 .6a6 6 0 0 0 2.6 2.3c.3.1.4 0 .6-.1l.5-.6c.2-.2.3-.2.5-.1l1.5.7c.2.1.3.2.3.4 0 .6-.4 1.2-.9 1.4-.6.2-1.4.3-3-.4a9 9 0 0 1-3.9-3.4c-.6-.9-.9-1.8-.9-2.5 0-.6.3-1 .6-1.3Z"
          fill="#fff"
          stroke="none"
        />
      </svg>
    );
  }

  if (kind === 'imessage') {
    return (
      <svg {...common}>
        <path d="M12 4c4.4 0 8 2.9 8 6.5S16.4 17 12 17a9.7 9.7 0 0 1-2.3-.3L5 18l1-2.4A6.4 6.4 0 0 1 4 10.5C4 6.9 7.6 4 12 4Z" />
      </svg>
    );
  }

  if (kind === 'telegram') {
    return (
      <svg {...common}>
        <path d="M22 2 11 13" />
        <path d="M22 2 15 22l-4-9-9-4 20-7Z" />
      </svg>
    );
  }

  if (kind === 'mail') {
    return (
      <svg {...common}>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M3.5 6.5 12 13l8.5-6.5" />
      </svg>
    );
  }

  if (kind === 'phone') {
    return (
      <svg {...common}>
        <path d="M21 16.5v2.6a1.8 1.8 0 0 1-2 1.8 17.9 17.9 0 0 1-7.8-2.8 17.6 17.6 0 0 1-5.4-5.4A17.9 17.9 0 0 1 3 4.9a1.8 1.8 0 0 1 1.8-2h2.6a1.8 1.8 0 0 1 1.8 1.6c.1.9.3 1.7.6 2.5a1.8 1.8 0 0 1-.4 1.9l-1.1 1.1a14.4 14.4 0 0 0 5.4 5.4l1.1-1.1a1.8 1.8 0 0 1 1.9-.4c.8.3 1.6.5 2.5.6a1.8 1.8 0 0 1 1.5 1.9Z" />
      </svg>
    );
  }

  return null;
}

export function Channel({ kind, color, label, href }: { kind: "whatsapp" | "imessage" | "telegram" | "mail" | "phone", color: string, label: string, href: string }) {
  return (
    <a href={href || '#'} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: '10px 2px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', background: 'var(--color-surface)', textDecoration: 'none', minHeight: 44 }}>
      <span style={{ width: 36, height: 36, borderRadius: '50%', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <ChannelGlyph kind={kind} />
      </span>
      <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--wit-navy-800)', whiteSpace: 'nowrap' }}>{label}</span>
    </a>
  );
}

export function NeedHelp({ title, compact }: {
  title?: string,
  compact?: boolean,
}) {
  const C = (WIT_DATA && WIT_DATA.CONTACT) || {};
  return (
    <section style={{ padding: compact ? '18px 20px 0' : '24px 20px 0' }}>
      <div style={{ background: 'var(--wit-cream)', border: '1px solid var(--wit-yellow-200)', borderRadius: 'var(--radius-xl)', padding: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <AvatarGroup people={[{ name: 'Giulia B' }, { name: 'Matteo C' }, { name: 'Sofia M' }]} size={"xs"} />
          <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--wit-yellow-600)' }}>We're here for you</span>
        </div>
        <h2 style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--wit-navy-800)', margin: '0 0 12px', lineHeight: 1.18 }}>{title || 'Not sure what to book? Ask a local.'}</h2>
        {/* one primary channel, three quiet ones (cross-model review: the four
           equal buttons ate too much space at every decision point) */}
        <a href="https://wa.me/" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, height: 46, borderRadius: 'var(--radius-pill)', background: '#25D366', color: '#fff', fontWeight: 800, fontSize: 14.5, textDecoration: 'none' }}>
          <ChannelGlyph kind="whatsapp" />Ask us on WhatsApp
        </a>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginTop: 8 }}>
          <Channel kind="imessage" color="#0A84FF" label="iMessage" href={'sms:'} />
          <Channel kind="telegram" color="#229ED9" label="Telegram" href={C.telegram || 'https://t.me/'} />
          <Channel kind="mail" color="var(--wit-navy-600)" label="Email" href={'mailto:' + (C.email || '')} />
          <Channel kind="phone" color="var(--wit-success)" label="Call" href={'tel:' + (C.phone || '').replace(/\s/g, '')} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 10, fontSize: 11.5, color: 'var(--color-text-subtle)' }}>
          <Icon name="message" size={13} color="var(--wit-success)" />{C.hours || 'Real humans, 7 days a week'} · we reply in minutes
        </div>
      </div>
    </section>
  );
}


export function NeedHelpWrap() {
  return <>
    <Reveal>
      <NeedHelp />
    </Reveal>
  </>
}