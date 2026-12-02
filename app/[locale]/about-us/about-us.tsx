"use client"

import { FooterWrap } from "@/components-tailwind/footers/footer";
import { Icon, IconButton } from "@/components-tailwind/icons";
import { Band, Button, Eyebrow, Guides, SectionHead } from "@/components-tailwind/shared";
import { WIT_DATA } from "@/utils/template-demo-data";

function StatCard({ value, label }:{
  value: string;
  label: string;
}) {
  return (
    <div style={{ flex: 1, minWidth: 0, borderRadius: 'var(--radius-md)', padding: '12px 8px', background: 'rgba(10,37,71,.42)', border: '1px solid rgba(255,255,255,.28)', backdropFilter: 'blur(12px) saturate(150%)', WebkitBackdropFilter: 'blur(12px) saturate(150%)', textAlign: 'center', color: '#fff' }}>
      <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: '-0.01em' }}>{value}</div>
      <div style={{ fontSize: 11.5, fontWeight: 700, marginTop: 2 }}>{label}</div>
    </div>
  );
}

function AboutScreen({ onBack, onExplore }:{
  onBack: () => void;
  onExplore: (city: string) => void;
}) {
  const D = WIT_DATA;
  const O = D.ORG;
  // const { Eyebrow, SectionHead, Band, Guides } = window.WIT_UI;
  // const Footer = window.WIT_Footer;
  // const liveCount = D.walksFor('Florence').length;
  const liveCount = 670;
  const walksMonth = (D.STATS.find(s => s.label.indexOf('walks') >= 0) || { value: '65' }).value;
  // const q = D.reviewsFor('__brand__')[0];
  const q = D.REVIEWS[0];
  // const qPlatform = q ? ((D.PLATFORMS.find(p => p.id === q.platform) || {}).name || '') : '';
  const qPlatform = D.PLATFORMS[0].name;
  const platformNames = D.PLATFORMS.map(p => p.name);
  const values = [
    { icon: 'users', title: 'Max 15 walkers, always', body: 'Small enough that every question gets answered.' },
    { icon: 'map-pin', title: 'Licensed local guides', body: 'It\u2019s the law in Italy — and our standard.' },
    { icon: 'message', title: 'Human support', body: 'A real local on chat, 7 days a week.' },
  ];
  return (
    <div data-scroll="wide" style={{ height: '100%', overflowY: 'auto', overflowX: 'hidden', background: 'var(--color-bg)', scrollbarWidth: 'none' }}>
      {/* frosted top bar */}
      <div className="wit-bleed lg:hidden" style={{ position: 'sticky', top: 0, zIndex: 40, display: 'flex', alignItems: 'center', gap: 10, padding: 'calc(env(safe-area-inset-top) + 10px) 14px 10px', background: 'rgba(255,255,255,.82)', backdropFilter: 'saturate(180%) blur(14px)', WebkitBackdropFilter: 'saturate(180%) blur(14px)', borderBottom: '1px solid var(--color-border)' }}>
        <IconButton icon="chevron-left" label="Back" variant="ghost" onClick={onBack} />
        <span style={{ fontSize: 16, fontWeight: 800, color: 'var(--wit-navy-800)' }}>About us</span>
      </div>

      {/* hero — tagline + frosted live stats over Florence */}
      <section style={{ padding: '24px 20px 0', textAlign: 'center' }}>
        <Eyebrow>About us</Eyebrow>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.12, color: 'var(--wit-navy-800)', margin: '8px 0 0' }}>Every mile, every smile</h1>
        <p style={{ fontSize: 14.5, lineHeight: 1.6, color: 'var(--color-text-muted)', margin: '12px 0 0' }}>
          We’re local guides, storytellers and city lovers with one belief: the best way to know a city is to walk it with someone who truly loves it.
        </p>
      </section>
      <section style={{ padding: '18px 20px 0' }}>
        <div style={{ position: 'relative', borderRadius: 'var(--radius-lg)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
          <img src={D.PHOTOS.heroFlorence} alt="Florence at golden hour" style={{ width: '100%', height: 220, objectFit: 'cover', display: 'block' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(10,37,71,.05) 30%, rgba(10,37,71,.55) 100%)' }} />
          <div style={{ position: 'absolute', left: 10, right: 10, bottom: 10, display: 'flex', gap: 8 }}>
            <StatCard value={O.guests.toString() + '+'} label="happy guests" />
            <StatCard value={walksMonth} label="walks last month" />
            <StatCard value={O.aggregate.score + '\u2605'} label="average rating" />
          </div>
        </div>
        <div style={{ fontSize: 12, lineHeight: 1.5, color: 'var(--color-text-subtle)', textAlign: 'center', marginTop: 8 }}>
          {O.aggregate.count.toString()} independent reviews across {platformNames.slice(0, -1).join(', ')} and {platformNames[platformNames.length - 1]}.
        </div>
      </section>

      {/* our story */}
      <section style={{ padding: '28px 20px 0' }}>
        <Eyebrow>Our story</Eyebrow>
        <h2 style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.18, color: 'var(--wit-navy-800)', margin: '6px 0 0' }}>Started with one walk through Florence at sunrise</h2>
        <p style={{ fontSize: 14, lineHeight: 1.65, color: 'var(--color-text-muted)', margin: '12px 0 0' }}>
          Walks in Town began in 2021, when our founder started leading small morning walks for friends visiting Florence — no scripts, no big crowds, just honest local stories and the best views before the tour buses arrived.
        </p>
        <p style={{ fontSize: 14, lineHeight: 1.65, color: 'var(--color-text-muted)', margin: '10px 0 0' }}>
          Word spread fast. Travellers kept asking for the same thing: less rushing, more meaning. So we built a team of local guides who share that love, and turned those early-morning walks into what Walks in Town is today.
        </p>
        <p style={{ fontSize: 14, fontWeight: 800, color: 'var(--wit-navy-800)', margin: '12px 0 0' }}>Real people. Real places. Real stories.</p>
      </section>

      {/* one independent voice */}
      {q && (
        <section style={{ padding: '28px 24px 0', textAlign: 'center' }}>
          <p style={{ fontFamily: 'var(--font-serif)', fontSize: 19, lineHeight: 1.45, fontWeight: 600, color: 'var(--wit-navy-800)', margin: 0 }}>“{q.text}”</p>
          <div style={{ fontSize: 12.5, color: 'var(--color-text-subtle)', marginTop: 10 }}>{q.name} · {qPlatform} · independent review</div>
        </section>
      )}

      {/* mission + what we stand for */}
      <div style={{ marginTop: 28 }}>
      <Band tone="cream">
        <section style={{ padding: '26px 20px 26px' }}>
          <Eyebrow>Our mission</Eyebrow>
          <h2 style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.18, color: 'var(--wit-navy-800)', margin: '6px 0 0' }}>Help travellers experience each city like a local</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, margin: '16px 0 16px' }}>
            {values.map(v => (
              <div key={v.title} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <span style={{ width: 38, height: 38, flex: 'none', borderRadius: 'var(--radius-md)', background: 'var(--wit-yellow-100)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name={v.icon} size={18} color="var(--wit-yellow-700)" strokeWidth={2.2} />
                </span>
                <div>
                  <div style={{ fontSize: 14.5, fontWeight: 800, color: 'var(--wit-navy-800)' }}>{v.title}</div>
                  <div style={{ fontSize: 13, lineHeight: 1.5, color: 'var(--color-text-muted)', marginTop: 2 }}>{v.body}</div>
                </div>
              </div>
            ))}
          </div>
          <img src={D.PHOTOS.gSunsetPano} alt="View over Florence" style={{ width: '100%', height: 150, objectFit: 'cover', display: 'block', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-xs)' }} />
        </section>
      </Band>
      </div>

      {/* our cities — live counts from the catalogue */}
      <section style={{ paddingTop: 28 }}>
        <SectionHead eyebrow="Our cities" title="Florence today — more of Italy on the way" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '0 20px' }}>
          {D.CITIES.map(c => (
            <div key={c.name} style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 10, boxShadow: 'var(--shadow-xs)' }}>
              <img src={c.image} alt={c.name} style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 'var(--radius-md)', display: 'block', flex: 'none' }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--wit-navy-800)' }}>{c.name}</div>
                <div style={{ fontSize: 12.5, color: 'var(--color-text-subtle)', marginTop: 2 }}>{c.status === 'live' ? `${liveCount} walks live today` : 'Coming soon'}</div>
              </div>
              <Button variant={c.status === 'live' ? 'primary' : 'secondary'} size="sm" onClick={() => onExplore && onExplore(c.name)}>{c.cta}</Button>
            </div>
          ))}
        </div>
      </section>

      {/* meet our guides — the people, not a corporate team grid */}
      <Guides city="Florence" eyebrow="Meet our guides" title="The locals who lead every walk" sub="Licensed guides, born storytellers — the reason our reviews read the way they do." />

      {/* get in touch — About is where people look for contact details */}
      <section style={{ padding: '28px 20px 0' }}>
        <Eyebrow>Get in touch</Eyebrow>
        <h2 style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.18, color: 'var(--wit-navy-800)', margin: '6px 0 12px' }}>Questions? Talk to a local</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div role="button" tabIndex={0} onClick={() => {
            // window.WIT_NAV && window.WIT_NAV('help', { helpFrom: 'about' })
          }} onKeyDown={(e) => { 
              // if (e.key === 'Enter') window.WIT_NAV && window.WIT_NAV('help', { helpFrom: 'about' }); 
            }} style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: '12px 14px', boxShadow: 'var(--shadow-xs)', cursor: 'pointer' }}>
            <span style={{ width: 38, height: 38, flex: 'none', borderRadius: 'var(--radius-md)', background: 'var(--wit-yellow-100)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="message" size={18} color="var(--wit-yellow-700)" strokeWidth={2.2} /></span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14.5, fontWeight: 800, color: 'var(--wit-navy-800)' }}>Chat with us</div>
              <div style={{ fontSize: 12.5, color: 'var(--color-text-subtle)', marginTop: 1 }}>A real local, 7 days a week — replies in minutes.</div>
            </div>
            <Icon name="chevron-right" size={16} color="var(--color-text-subtle)" style={{ flex: 'none' }} />
          </div>
          <a href="mailto:hello@walksintown.com" style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: '12px 14px', boxShadow: 'var(--shadow-xs)', textDecoration: 'none' }}>
            <span style={{ width: 38, height: 38, flex: 'none', borderRadius: 'var(--radius-md)', background: 'var(--wit-yellow-100)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="mail" size={18} color="var(--wit-yellow-700)" strokeWidth={2.2} /></span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14.5, fontWeight: 800, color: 'var(--wit-navy-800)' }}>hello@walksintown.com</div>
              <div style={{ fontSize: 12.5, color: 'var(--color-text-subtle)', marginTop: 1 }}>We reply within 48 hours.</div>
            </div>
            <Icon name="chevron-right" size={16} color="var(--color-text-subtle)" style={{ flex: 'none' }} />
          </a>
        </div>
        <div style={{ fontSize: 11.5, lineHeight: 1.6, color: 'var(--color-text-subtle)', textAlign: 'center', marginTop: 10 }}>Walks in Town srl · Via dei Neri 12, 50122 Florence · Licensed Tour Operator</div>
      </section>

      {/* ready to walk */}
      <section style={{ padding: '28px 20px 0' }}>
        <div style={{ background: 'var(--wit-navy-800)', borderRadius: 'var(--radius-lg)', padding: '22px 20px', color: '#fff' }}>
          <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: '-0.02em' }}>Ready to walk?</div>
          <p style={{ fontSize: 13.5, lineHeight: 1.55, color: 'rgba(255,255,255,.85)', margin: '8px 0 14px' }}>Experience Florence the right way — with a local by your side.</p>
          <Button variant="accent" size="lg" fullWidth rightIcon="arrow-right" onClick={() => onExplore && onExplore('Florence')}>Find your walk</Button>
        </div>
      </section>

      {
        // Footer && <Footer pad={28} />
        <FooterWrap />
      }
    </div>
  );
}

export default function AboutScreenWrap(){
  return <>
    <AboutScreen onBack={() => {}} onExplore={(city) => {}} />
  </>
}