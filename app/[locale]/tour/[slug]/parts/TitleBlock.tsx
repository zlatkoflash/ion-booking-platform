"use client";

import { Icon } from "@/components-tailwind/icons";
import { Button, RatingStars } from "@/components-tailwind/shared";
import { Tag } from "@/components-tailwind/tag";
import { useAppSelector } from "@/redux/hooks";
import { IBokunBookingStartTime } from "@/utils/interface-bokun";
import { IFrontendAvailabilitySlot, IFrontendRate, ITourThumbnail } from "@/utils/interface-frontend";
import { WIT_DATA } from "@/utils/template-demo-data";
import { useEffect, useMemo, useRef, useState } from "react";
import { Fragment } from "react/jsx-runtime";


export default function TitleBlock(
  {t}
  :
  {t: ITourThumbnail}
) {

  
  const D = WIT_DATA;
  const panelSelectingTime = useAppSelector(state=>state.booking.manageBooking.panelSelectingTime);
  // stateBookingPanel.panelSelectingTime.

  const guideKind = ({ art: 'Art & history guides', history: 'Local history guides', food: 'Food & wine guides', views: 'Local guides' })[t.category] || 'Licensed local guides';
  


  const scarcity = useMemo(
  () =>
      getWalkAvailabilityMessage(
        panelSelectingTime.times ?? [],
        panelSelectingTime.availableTimes ?? [],
        panelSelectingTime.date ?? "",
        panelSelectingTime.rate ?? null,
        panelSelectingTime.selectedTime
      ),
    [panelSelectingTime]
  );


  const nextAvail:any[] = [];

  const goReviews = () => {
    /*window.WIT_TRACK && window.WIT_TRACK('reviews_jump', { tour: t.title });
    const c = scRef.current, el = reviewsRef.current;
    if (c && el) c.scrollTo({ top: el.offsetTop - 48, behavior: 'smooth' });*/
  };

  return (
    <>
      <div
        data-title-block="true"
        style={{ padding: '18px 20px 4px' }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 13,
            fontWeight: 600,
            color: 'var(--color-text-muted)',
            marginBottom: 8,
          }}
        >
          <Icon name="map-pin" size={15} color="var(--wit-yellow-600)" />
          {t.location} · {guideKind}
        </div>

        <h1
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: 25,
            fontWeight: 700,
            letterSpacing: '-0.01em',
            lineHeight: 1.2,
            color: 'var(--wit-navy-800)',
            margin: '0 0 10px',
          }}
        >
          {t.title}
        </h1>

        <RatingStars
          value={5}
          score={t.rating ? t.rating.score : 4.9}
          count={t.rating ? t.rating.count : 324}
          size={15}
        />

        {scarcity && (
          <div
            aria-live="polite"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              marginTop: 12,
              padding: '7px 12px',
              background: 'var(--wit-warning-bg)',
              borderRadius: 'var(--radius-pill)',
            }}
          >
            <Icon name="users" size={15} color="var(--wit-warning)" />
            <span
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: 'var(--wit-navy-800)',
              }}
            >
              {/*scarcity.left === 1
                ? `Last spot for ${scarcity.when}'s ${scarcity.time} walk`
                : `Only ${scarcity.left} spots left for ${scarcity.when}'s ${scarcity.time} walk`*/}
                {
                  scarcity
                }
              {/*nextAvail && nextAvail.indexOf(scarcity.time) === -1 ? (
                <span
                  style={{
                    fontWeight: 600,
                    color: 'var(--color-text-muted)',
                  }}
                >
                  {' '}
                  · more times available
                </span>
              ) : null*/}
            </span>
          </div>
        )}

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '10px 18px',
            marginTop: 14,
          }}
        >
          <Tag icon="clock">{t.duration}</Tag>
          <Tag icon="users">Max 15</Tag>
          <Tag icon="calendar">Multiple times</Tag>
          {
            /*<Tag icon="globe">
            {langsAll[0]}
            {langsAll.length > 1 ? ` +${langsAll.length - 1}` : ''}
          </Tag>*/
          }
        </div>

        {/* highlights — scannable list before any text block (travellers skim lists) */}
        {t.highlights && (
          <div style={{ marginTop: 16 }}>
            <div
              style={{
                fontSize: 14,
                fontWeight: 800,
                color: 'var(--wit-navy-800)',
                marginBottom: 8,
              }}
            >
              Highlights
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 7,
              }}
            >
              {t.highlights.map((h: string, i: number) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    gap: 9,
                    alignItems: 'flex-start',
                  }}
                >
                  <Icon
                    name="check-circle"
                    size={15}
                    color="var(--wit-yellow-600)"
                    style={{ flex: 'none', marginTop: 2 }}
                  />
                  <span
                    style={{
                      fontSize: 13.5,
                      lineHeight: 1.45,
                      color: 'var(--color-text)',
                    }}
                  >
                    {h}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* social proof at the decision point — swipeable full quotes, key phrase marked */}
        <WalkersLove
          count={t.rating ? t.rating.count : 386}
          tourId={t.id}
          onSeeAll={goReviews}
        />
      </div>
    </>
  );
}



/* What-walkers-love carousel — full quotes with the key phrase marked, one
   review per swipe, auto-rotating (pauses on touch / reduced motion), ending
   in a "read all reviews" card that jumps to the full review wall. */
function WalkersLove({ count, tourId, onSeeAll }: { count: number; tourId: string; onSeeAll: () => void }) {
  const D = WIT_DATA;
  /* only quotes about THIS walk (+ brand-level generics) — never another walk's */
  // const R = (tourId && D.reviewsFor ? D.reviewsFor(tourId) : D.REVIEWS).slice(0, 4);
  const R = D.REVIEWS.slice(0, 4);
  const railRef = useRef<HTMLDivElement>(null);
  const pauseRef = useRef(0);
  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => {
      if (Date.now() < pauseRef.current) return;
      const c = railRef.current; if (!c || !c.clientWidth) return;
      const step = c.clientWidth * 0.84 + 10;
      const max = c.scrollWidth - c.clientWidth - 8;
      c.scrollTo({ left: c.scrollLeft >= max ? 0 : c.scrollLeft + step, behavior: 'smooth' });
    }, 4000);
    return () => clearInterval(id);
  }, []);
  const byId: Record<string, any> = {}; 
  D.PLATFORMS.forEach(p => { byId[p.id] = p; });
  return (
    <div style={{ marginTop: 16, background: 'var(--wit-gray-50)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: '13px 0 12px', overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', marginBottom: 9 }}>
        <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--wit-navy-800)' }}>What walkers love</span>
        <button onClick={onSeeAll} style={{ background: 'none', border: 'none', padding: 0, fontSize: 12.5, fontWeight: 700, color: 'var(--wit-navy-600)', textDecoration: 'underline', cursor: 'pointer' }}>All {count} reviews</button>
      </div>
      <div ref={railRef} onPointerDown={() => { pauseRef.current = Date.now() + 9000; }} style={{ display: 'flex', gap: 10, overflowX: 'auto', scrollSnapType: 'x mandatory', scrollPaddingLeft: 16, scrollbarWidth: 'none', padding: '0 16px 2px' }}>
        {R.map((r, i) => {
          const p = byId[r.platform] || {};
          return (
            <div key={i} style={{ flex: 'none', width: '84%', scrollSnapAlign: 'start', display: 'flex', flexDirection: 'column', background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: '11px 13px', boxSizing: 'border-box' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span aria-hidden="true" style={{ color: 'var(--wit-yellow-500)', fontSize: 11, letterSpacing: 1 }}>★★★★★</span>
                <span style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--wit-navy-800)' }}>{r.score.toFixed(1)}</span>
              </div>
              <p style={{ margin: '6px 0 0', fontSize: 13, lineHeight: 1.5, color: 'var(--color-text-muted)' }}>“{markQuote(r)}”</p>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 'auto', paddingTop: 9 }}>
                <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--color-text-subtle)' }}>{r.name} · {r.date}</span>
                <span style={{ fontSize: 10, fontWeight: 700, color: p.color, background: '#fff', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-pill)', padding: '2px 7px', whiteSpace: 'nowrap' }}>{p.name}</span>
              </div>
            </div>
          );
        })}
        <div style={{ flex: 'none', width: '58%', scrollSnapAlign: 'start', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Button variant="secondary" size="sm" rightIcon="arrow-right" onClick={onSeeAll}>{`Read all ${count} reviews`}</Button>
        </div>
      </div>
    </div>
  );
}


/* ---------- availability + time-slot picker (honest, per-slot scarcity) ---------- */
/* Highlight the review's key positive phrase with a soft yellow marker. */
function markQuote(r: { mark: string; text: string }) {
  if (!r.mark || r.text.indexOf(r.mark) === -1) return r.text;
  const i = r.text.indexOf(r.mark);
  return (
    <Fragment>
      {r.text.slice(0, i)}
      <span style={{ background: 'var(--wit-yellow-100)', borderRadius: 3, padding: '0 2px', color: 'var(--wit-navy-800)', fontWeight: 600 }}>{r.mark}</span>
      {r.text.slice(i + r.mark.length)}
    </Fragment>
  );
}



export function getWalkAvailabilityMessage(
  startTimes: IBokunBookingStartTime[] = [],
  slots: IFrontendAvailabilitySlot[] = [],
  date: string = "",
  rate: IFrontendRate | null | undefined = null,
  selectedTimeId: number | null | undefined = null
): string {
  if (!Array.isArray(startTimes) || !Array.isArray(slots)) return "";
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return "";

  // console.log("selectedTimeId:::", selectedTimeId);

  const normalizedRate = rate ?? null;
  const normalizedTimeId = typeof selectedTimeId === "number" ? selectedTimeId : null;

  if (
    normalizedRate !== null &&
    (typeof normalizedRate !== "object" ||
      typeof normalizedRate.title !== "string" ||
      !Array.isArray(normalizedRate.startTimeIds))
  ) {
    return "";
  }

  const [year, month, day] = date.split("-").map(Number);
  const parsedDate = new Date(year, month - 1, day);
  if (
    parsedDate.getFullYear() !== year ||
    parsedDate.getMonth() !== month - 1 ||
    parsedDate.getDate() !== day
  ) {
    return "";
  }

  const allowedIds = normalizedRate ? new Set(normalizedRate.startTimeIds) : null;

  const timeById = new Map(
    startTimes
      .filter((t) => t && typeof t.id === "number" && (!allowedIds || allowedIds.has(t.id)))
      .map((t) => [t.id, t])
  );

  const matchingSlots = slots
    .filter((s) => s && typeof s.startTimeId === "number" && (!allowedIds || allowedIds.has(s.startTimeId)))
    .sort((a, b) => {
      const tA = timeById.get(a.startTimeId);
      const tB = timeById.get(b.startTimeId);
      if (!tA || !tB) return 0;
      return tA.hour - tB.hour || tA.minute - tB.minute;
    });

  const when =
    parsedDate.toDateString() === new Date().toDateString()
      ? "today"
      : parsedDate.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });

  const titleSuffix = normalizedRate?.title ? ` – ${normalizedRate.title}` : " walk";

  const formatTimeFromId = (timeId: number, fallbackLabel: string = "") => {
    const st = timeById.get(timeId);
    return st
      ? `${String(st.hour).padStart(2, "0")}:${String(st.minute).padStart(2, "0")}`
      : fallbackLabel;
  };

  const formatAvailableMessage = (slot: IFrontendAvailabilitySlot) => {
    const left = slot.availabilityCount;
    const datePhrase = `${when} at ${formatTimeFromId(slot.startTimeId, slot.startTimeLabel)}`;

    if (left === 1) return `Last spot for ${datePhrase}${titleSuffix}`;
    if (left <= 7) return `Only ${left} spots left for ${datePhrase}${titleSuffix}`;
    return `${left} spots available for ${datePhrase}${titleSuffix}`;
  };

  if (normalizedTimeId !== null) {
    const selectedSlot = matchingSlots.find((s) => s.startTimeId === normalizedTimeId);

    if (selectedSlot && selectedSlot.availabilityCount > 0) {
      return formatAvailableMessage(selectedSlot);
    }

    const selectedTimeStr = formatTimeFromId(normalizedTimeId, selectedSlot?.startTimeLabel ?? "");
    const timePhrase = selectedTimeStr ? `${when} at ${selectedTimeStr}` : when;
    return `No spots left for ${timePhrase}${titleSuffix}`;
  }

  const availableSlot = matchingSlots.find((s) => s.availabilityCount > 0);
  if (!availableSlot) {
    return `No spots left for ${when}${titleSuffix}`;
  }

  return formatAvailableMessage(availableSlot);
}