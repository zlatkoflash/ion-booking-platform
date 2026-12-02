"use client";

import { useTranslations } from "next-intl";
import { Button, Eyebrow, Reveal } from "../shared";
import { WIT_DATA } from "@/utils/template-demo-data";
import { AvatarGroup } from "../core/avatar";
import { Channel, ChannelGlyph } from "./need-help";
import { Icon } from "../icons";
import { useRouter } from "@/translations-engine/routing";

export function ReadyToWalk({ onBook, onWaitlist }: {
  onBook: () => void;
  onWaitlist: () => void;
}) {

  const t = useTranslations("TemplateClaude");
  const router = useRouter();

  return (
    <section style={{
      padding:
        // DZ ? '18px 20px 0' : '24px 20px 0' 
        '24px 20px 0'
    }}>
      <div style={{
        background: 'var(--wit-cream)', borderRadius: 'var(--radius-xl)', padding:
          // DZ ? '18px 20px' : '24px 20px'
          '24px 20px'
        , position: 'relative', overflow: 'hidden'
      }}>
        <Eyebrow>Ready to walk?</Eyebrow>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 24, fontWeight: 700, letterSpacing: '-0.01em', color: 'var(--wit-navy-800)', margin: '6px 0 4px' }}>
          {/* window.WIT_T("Experience Florence the right way") */}
          {t("experience_florence_the_right_way")}
        </h2>
        <p style={{ fontSize: 14, color: 'var(--color-text-muted)', margin: '0 0 16px' }}>
          {/* window.WIT_T("Free 24h cancellation · Reserve now, pay later.") */}
          {t("free_cancellation_reserve_now_pay_later")}
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          <Button variant="accent" size="md" fullWidth rightIcon="arrow-right" onClick={() => {
            onBook()
          }}>
            {/* window.WIT_T("Book your Florence walk") */}
            {t("book_your_florence_walk")}
          </Button>
          <Button variant="secondary" size="md" fullWidth onClick={() => {
            onWaitlist()
          }}>
            {/* Join Rome &amp; Venice waitlist */}
            {t("join_rome_and_venice_waitlist")}
          </Button>
        </div>
      </div>
    </section>
  );
}

export function ReadyToWalkWrap() {

  const router = useRouter();

  return <>
    <Reveal>
      <ReadyToWalk onBook={() => {
        router.push(`/experiences-search/?${new URLSearchParams({
          city: "florence"
        })}`)
      }} onWaitlist={() => {
        router.push(`/experiences-search/?${new URLSearchParams({
          city: "rome"
        })}`)
      }} />
    </Reveal>
  </>
}





/*export function NeedHelp({ title, compact }: {
  title: string, compact: boolean

}) {
  const C = (WIT_DATA && WIT_DATA.CONTACT) || {};
  // const C = {};
  return (
    <section style={{ padding: compact ? '18px 20px 0' : '24px 20px 0' }}>
      <div style={{ background: 'var(--wit-cream)', border: '1px solid var(--wit-yellow-200)', borderRadius: 'var(--radius-xl)', padding: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <AvatarGroup people={[{ name: 'Giulia B' }, { name: 'Matteo C' }, { name: 'Sofia M' }]} size="sm" />
          <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--wit-yellow-600)' }}>We're here for you</span>
        </div>
        <h2 style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--wit-navy-800)', margin: '0 0 12px', lineHeight: 1.18 }}>{title || 'Not sure what to book? Ask a local.'}</h2>
        {
        // one primary channel, three quiet ones (cross-model review: the four
           equal buttons ate too much space at every decision point) 
          }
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
      </div >
    </section >
  );
}*/



export function ReadyToWalkExperiences({ city, onBook }: {
  city?: string,
  onBook?: () => void
}) {
  return (
    <section style={{ padding: '24px 20px 0' }}>
      <div style={{ background: 'var(--wit-cream)', borderRadius: 'var(--radius-xl)', padding: '24px 20px' }}>
        <Eyebrow>Ready to walk?</Eyebrow>
        <h2 style={{ fontSize: 23, fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--wit-navy-800)', margin: '6px 0 4px' }}>Experience {city} the right way</h2>
        <p style={{ fontSize: 14, color: 'var(--color-text-muted)', margin: '0 0 16px' }}>Free cancellation · Reserve now, pay later.</p>
        <Button variant="accent" size="md" fullWidth rightIcon="arrow-right" onClick={onBook}>{`Book your ${city} walk`}</Button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 14 }}>
          <AvatarGroup people={WIT_DATA.REVIEWS.slice(0, 3).map(r => ({ name: r.name }))} size={"xs"} />
          <span style={{ fontSize: 12.5, color: 'var(--color-text-muted)', fontWeight: 600 }}>★ 4.8 · {
            // WIT_DATA.PLATFORMS.reduce((s, p) => s + p.count, 0).toLocaleString()
            3699
          } independent reviews</span>
        </div>
      </div>
    </section>
  );
}

export function ReadyToWalkExperiencesWrap() {
  return <>
    <ReadyToWalkExperiences city="Florence" onBook={() => {

    }} />
  </>
}