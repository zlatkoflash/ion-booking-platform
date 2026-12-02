"use client";

import { Band, Eyebrow, Guides, railProps, Reveal, Reviews, SectionHead } from "../shared";
import { Icon } from "../icons";
import React, { Fragment, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { WIT_DATA } from "@/utils/template-demo-data";

export function About({ onMore }: {
  onMore?: () => void;
}) {

  const tTemplate = useTranslations("TemplateClaude");
  const D = WIT_DATA;

  return (
    <section style={{
      padding:
        // DZ ? '18px 20px 0' : '24px 20px 0' 
        '24px 20px 0'
    }}>
      <Eyebrow>{tTemplate("about_us")}</Eyebrow>
      <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 27, fontWeight: 700, letterSpacing: '-0.01em', color: 'var(--wit-navy-800)', margin: '6px 0 0', lineHeight: 1.14 }}>
        {tTemplate("real_people_real_places_real_stories").split(",").length === 3 ? <Fragment>{tTemplate("real_people_real_places_real_stories")}</Fragment> : tTemplate("real_people_real_places_real_stories")}
      </h2>
      <p style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--color-text-muted)', margin: '12px 0 18px' }}>
        {tTemplate("the_best_way_to_know_a_city")}
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gridTemplateRows: '108px 108px', gap: 10, marginBottom: 18 }}>
        <div style={{ gridRow: '1 / span 2', borderRadius: 'var(--radius-lg)', background: `url(${D.PHOTOS.guides}) center/cover`, boxShadow: 'var(--shadow-xs)' }} />
        <div style={{ borderRadius: 'var(--radius-lg)', background: `url(${D.PHOTOS.florenceDuomo}) center/cover`, boxShadow: 'var(--shadow-xs)' }} />
        <div style={{ borderRadius: 'var(--radius-lg)', background: `url(${D.PHOTOS.travelers}) center/cover`, boxShadow: 'var(--shadow-xs)' }} />
      </div>
      {onMore && (
        <button onClick={onMore} style={{ display: 'inline-flex', alignItems: 'center', gap: 7, marginTop: 16, padding: '11px 18px', borderRadius: 'var(--radius-pill)', border: 'none', background: 'var(--wit-navy-700)', color: '#fff', fontSize: 13.5, fontWeight: 700, cursor: 'pointer' }}>
          {tTemplate("our_story_and_guides")}<Icon name="arrow-right" size={15} color="#fff" />
        </button>
      )}
    </section>
  );
}


export function AboutWrap() {
  return <>
    <Reveal>
      <Band tone="cream">
        <About onMore={() => { }} />
      </Band>
    </Reveal>
  </>
}





export function Promises() {

  const tTemplate = useTranslations("TemplateClaude");
  const D = WIT_DATA;

  return (
    <section style={{
      paddingTop:
        // DZ ? 18 : 24
        24
    }}>
      <SectionHead eyebrow={tTemplate("why_us")} title={tTemplate("a_local_friend_by_your_side")} />
      {/* 2×3 grid — icon → title → one short line, identical rhythm in every tile */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, padding: '0 20px' }}>
        {D.PROMISES.slice(0, 4).map(p => (
          <div key={p.title} style={{ display: 'flex', flexDirection: 'column', gap: 8, background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: '12px 12px 13px', boxShadow: 'var(--shadow-xs)' }}>
            <div style={{ width: 30, height: 30, flex: 'none', borderRadius: 'var(--radius-sm)', background: 'var(--wit-yellow-50)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={p.icon} size={15} color="var(--wit-yellow-600)" strokeWidth={2.2} />
            </div>
            <div style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--wit-navy-800)', lineHeight: 1.25 }}>{p.title}</div>
            <p style={{ fontSize: 12.5, lineHeight: 1.45, color: 'var(--color-text-muted)', margin: '-2px 0 0' }}>{p.body}</p>
          </div>
        ))}
      </div>
      {/* mission band — the brand promise, stated like we mean it */}
      <div style={{ margin: '12px 20px 0', background: 'var(--wit-navy-800)', borderRadius: 'var(--radius-lg)', padding: '15px 18px', display: 'flex', alignItems: 'center', gap: 13, boxShadow: 'var(--shadow-xs)' }}>
        <div style={{ width: 36, height: 36, flex: 'none', borderRadius: '50%', background: 'rgba(247,197,24,.16)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="shield-check" size={17} color="var(--wit-yellow-500)" />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(255,255,255,.55)' }}>Our standard</span>
          <span style={{ fontSize: 16, fontWeight: 700, letterSpacing: '-0.01em', lineHeight: 1.3, color: '#fff' }}>Born in Florence. Led by locals. <span style={{ color: 'var(--wit-yellow-500)' }}>Never more than 15 walkers.</span></span>
        </div>
      </div>
    </section>
  );
}

export function PromisesWrap() {
  return <>
    <Reveal>
      <Promises />
    </Reveal>
  </>
}





export function TrustBand() {

  const D = WIT_DATA;

  const R = D.REVIEWS;
  const railRef = useRef<HTMLDivElement>(null);
  const pauseRef = useRef(0);
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => {
      if (Date.now() < pauseRef.current) return;
      const c = railRef.current; if (!c || !c.clientWidth) return;
      const next = (Math.round(c.scrollLeft / c.clientWidth) + 1) % R.length;
      c.scrollTo({ left: next * c.clientWidth, behavior: 'smooth' });
    }, 4200);
    return () => clearInterval(id);
  }, []);
  // const total = D.PLATFORMS.reduce((s, p) => s + p.count, 0);
  const total = 100;
  return (
    <section style={{
      padding:
        // DZ ? '18px 20px 0' : '24px 20px 0' 
        '24px 20px 0'
    }}>
      <div style={{
        background: 'var(--wit-navy-800)', borderRadius: 'var(--radius-xl)', padding:
          // DZ ? '16px 0 12px' : '20px 0 14px'
          '20px 0 14px'
        , overflow: 'hidden'
      }}>
        <div style={{ padding: '0 20px' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
            <span style={{ fontSize: 30, fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>4.8</span>
            <span style={{ color: 'var(--wit-yellow-400)', fontSize: 15, letterSpacing: 2 }}>★★★★★</span>
          </div>
          <div style={{ fontSize: 13, color: 'rgba(255,255,255,.75)', marginTop: 2 }}>{total.toLocaleString()} reviews across Tripadvisor, GetYourGuide, Google &amp; Klook</div>
        </div>
        <div ref={railRef} onPointerDown={() => { pauseRef.current = Date.now() + 9000; }} onScroll={(e) => { const c = e.currentTarget; if (c.clientWidth) setIdx(Math.round(c.scrollLeft / c.clientWidth) % R.length); }} style={{ display: 'flex', overflowX: 'auto', scrollSnapType: 'x mandatory', scrollbarWidth: 'none', marginTop: 8 }} {...railProps('Guest reviews')}>
          {R.map((r, i) => (
            <figure key={i} style={{ flex: 'none', width: '100%', scrollSnapAlign: 'start', margin: 0, padding: '6px 20px 0', boxSizing: 'border-box' }}>
              <blockquote style={{ fontSize: 14.5, lineHeight: 1.55, color: '#fff', margin: 0, minHeight: 68 }}>“{r.text}”</blockquote>
              <figcaption style={{ fontSize: 12.5, color: 'rgba(255,255,255,.65)', marginTop: 8 }}>{r.name} · {r.date} · <a href={(D.PLATFORMS.find(p => p.id === r.platform) || {}).url} target="_blank" rel="noopener" style={{ color: 'var(--wit-yellow-400)', fontWeight: 700, textDecoration: 'none' }}>{(D.PLATFORMS.find(p => p.id === r.platform) || {}).name} ↗</a></figcaption>
            </figure>
          ))}
        </div>
        <div aria-hidden="true" style={{ display: 'flex', gap: 5, justifyContent: 'center', marginTop: 12 }}>
          {R.map((_, i) => <span key={i} style={{ width: i === idx ? 16 : 6, height: 6, borderRadius: 3, background: i === idx ? 'var(--wit-yellow-400)' : 'rgba(255,255,255,.3)', transition: 'all .3s' }} />)}
        </div>
      </div>
    </section>
  );
}

export function TrustBandWrap() {
  return <>
    <Reveal>
      <TrustBand />
    </Reveal>
  </>
}




export function Faq({ eyebrow, title }: {
  eyebrow?: string;
  title?: string;
}) {
  const t = useTranslations("TemplateClaude");
  eyebrow = eyebrow || t('plan_your_visit'); title = title || t('frequently_asked_questions');
  const D = WIT_DATA;
  const [open, setOpen] = useState(0);
  return (
    <section style={{
      paddingTop:
        // DZ ? 18 : 24
        24
    }}>
      <SectionHead eyebrow={eyebrow} title={title} />
      <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {D.FAQ.map((f, i) => {
          const on = open === i;
          return (
            <div key={i} style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
              <button aria-expanded={on} onClick={() => setOpen(on ? -1 : i)} style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '12px 14px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}>
                <span style={{ fontSize: 14.5, fontWeight: 700, color: 'var(--wit-navy-800)' }}>{f.q}</span>
                <Icon name="chevron-down" size={18} color="var(--wit-gray-500)" style={{ transform: on ? 'rotate(180deg)' : 'none', transition: 'transform .2s', flex: 'none' }} />
              </button>
              {on && <p style={{ fontSize: 13.5, lineHeight: 1.55, color: 'var(--color-text-muted)', margin: 0, padding: '0 14px 13px' }}>{f.a}</p>}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function FaqWrap() {
  return <>
    <Reveal>
      <Faq />
    </Reveal>
  </>
}




export function ReviewsWrap() {
  return <>
    <Band>
      <Reviews eyebrow="Reviews" title="Loved by travellers like you" />
    </Band>
  </>
}


export function GuidesWrap() {
  return <>
    <Guides city={"Florence"} sub="Licensed local experts who turn a city into an afternoon you'll never forget." />
  </>
}