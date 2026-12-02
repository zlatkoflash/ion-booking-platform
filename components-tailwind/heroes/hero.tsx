"use client";

import { useTranslations } from "next-intl";
import { Fragment } from "react/jsx-runtime";
import { Icon, TrustChip } from "../icons";
import florenceBanner from "@/assets/images/claude-template/heroFlorence.jpg";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { setSearchActivitiesOpen } from "@/redux/booking/bookingSlice";
import { participantsCount } from "@/utils/booking-client";

export function Hero({ onSearch, media }: { onSearch: () => void, media: string }) {

  const tTemplate = useTranslations("TemplateClaude");
  const DZ = 'compact';

  const filtersSearch = useAppSelector((state) => state.booking.search_activities.filters)

  const wantVideo = media === 'video' && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  // const videoSrc = wantVideo ? resSrc('teaser') : null;
  const videoSrc = null;
  return (
    <section className="wit-bleed" style={{ position: 'relative' }}>
      <div style={{ position: 'absolute', inset: 0, background: `url(${florenceBanner.src}) center/cover` }} />
      {videoSrc && <video src={videoSrc} autoPlay muted loop playsInline preload="auto" poster={florenceBanner.src} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />}
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(10,37,71,.30) 0%, rgba(10,37,71,.14) 38%, rgba(10,37,71,.55) 100%)' }} />
      <div className="mx-auto w-full max-w-wide 2xl:max-w-wide-2xl md:!min-h-[400px] lg:!min-h-[480px] lg:!px-10 lg:!py-12 lg:items-center lg:text-center 3xl:!min-h-[560px]" style={{ position: 'relative', padding: DZ ? '8px 20px 16px' : '10px 20px 22px', minHeight: DZ ? 276 : 330, display: 'flex', flexDirection: 'column', boxSizing: 'border-box' }}>
        {/* copy block — vertically centered between the header above and the search bar below */}
        <div className="lg:items-center lg:pb-7" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingBottom: 10 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 11px', borderRadius: 'var(--radius-pill)', background: 'rgba(10,37,71,.34)', backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)', color: '#fff', fontSize: 12.5, fontWeight: 600 }}><span style={{ color: 'var(--wit-yellow-400)', fontWeight: 800 }}>★ 4.8</span> · {
              // D.PLATFORMS.reduce((s, p) => s + p.count, 0).toLocaleString()
              10
            } independent reviews</span>
          </div>
          <h1 style={{ fontFamily: 'var(--font-serif)', color: '#fff', fontSize: 'clamp(37px, 1.3rem + 3vw, 64px)', fontWeight: 700, letterSpacing: '-0.01em', lineHeight: 1.08, margin: 0, textShadow: '0 2px 28px rgba(0,0,0,.35)' }}>
            {tTemplate("every_mile_every_smile") === "Every mile, every smile" ? <Fragment>Every mile,<br />every smile</Fragment> : tTemplate("every_mile_every_smile")}
          </h1>
          <p className="max-w-[300px] lg:max-w-[560px]" style={{ color: 'rgba(255,255,255,.94)', fontSize: 'clamp(14.5px, 0.8rem + 0.4vw, 18px)', fontWeight: 600, margin: '8px 0 0', textShadow: '0 1px 12px rgba(0,0,0,.45)' }}>
            {tTemplate("small_group_walks_led_by_locals")}
          </p>
          {/* "Arrive a visitor. Leave a little Florentine." retired from the global hero (owner, Aug 9) — reserved for a future Florence-specific context. */}
        </div>
        {/* Big tappable search pill */}
        <button onClick={onSearch} className="wit-press lg:max-w-[720px] lg:!h-16" style={{
          display: 'flex', alignItems: 'center', gap: 12, width: '100%', height: 56,
          padding: '0 7px 0 20px', background: '#fff', border: 'none', borderRadius: 'var(--radius-pill)',
          boxShadow: 'var(--shadow-lg)', cursor: 'pointer', textAlign: 'left',
        }}>
          <Icon name="search" size={20} color="var(--wit-navy-600)" />
          <span style={{ flex: 1 }}>
            <span style={{ display: 'block', fontSize: 15, fontWeight: 700, color: 'var(--wit-navy-800)' }}>{tTemplate("where_will_you_walk")}</span>
            <span style={{ display: 'block', fontSize: 12.5, color: 'var(--color-text-subtle)' }}>{
              // (window.WIT_STATE && window.WIT_STATE.where) || 'Florence'
              // 'Florence'
              filtersSearch.city
            } · {
                //(window.WIT_STATE && window.WIT_STATE.whenLabel) || 'Any date'
                // 'Any date'
                filtersSearch.labeldDate
              } · {

                // partyCount(window.WIT_STATE && window.WIT_STATE.party)
                participantsCount(filtersSearch.participantsCount)

              } guests</span>
          </span>
          <span style={{ width: 42, height: 42, borderRadius: '50%', background: 'var(--wit-navy-600)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
            <Icon name="arrow-right" size={19} color="#fff" />
          </span>
        </button>
      </div>
      {/* trust strip — swipeable overflow (no auto-marquee); claims true for every walk (24h cancellation + pay-later = owner-confirmed standard) */}
      <div style={{ position: 'relative', background: 'var(--wit-cream)', borderBottom: '1px solid var(--color-border)', padding: '8px 0', overflow: 'hidden' }}>
        <div className="mx-auto max-w-wide 2xl:max-w-wide-2xl lg:justify-center lg:gap-10" style={{ display: 'flex', alignItems: 'center', gap: 24, padding: '0 20px', overflowX: 'auto', scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}>
          <TrustChip icon="shield-check">{tTemplate("licensed_local_guides")}</TrustChip>
          <TrustChip icon="calendar">{tTemplate("free_24h_cancellation")}</TrustChip>
          <TrustChip icon="users">{tTemplate("small_groups")}</TrustChip>
          <TrustChip icon="message">{tTemplate("local_support")}</TrustChip>
          <TrustChip icon="lock">{tTemplate("secure_booking")}</TrustChip>
        </div>
        <div aria-hidden="true" style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: 34, background: 'linear-gradient(90deg, rgba(255,247,232,0), var(--wit-cream))', pointerEvents: 'none' }}></div>
      </div>
    </section>
  );
}


export function HeroWrap() {

  const dispatch = useAppDispatch();

  return <>
    <Hero onSearch={() => {
      dispatch(setSearchActivitiesOpen(true))
    }} media={""} />
  </>
}