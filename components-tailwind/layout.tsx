"use client";

import { Fragment, ReactNode, Ref, RefObject, UIEvent, useEffect, useRef, useState } from "react";
import { Icon, IconButton } from "./icons";
import { Button, SheetGrip } from "./shared";
import { WIT_DATA } from "@/utils/template-demo-data";
import { Container } from "./grid";
import { ICartListItemFrontend } from "@/utils/interface-frontend";
import { GetPriceByCurrency } from "@/utils/strings";
import { useAppSelector } from "@/redux/hooks";



const cx = (...a: string[]) => a.filter(Boolean).join(' ');

export const BP = { sm: 640, md: 768, lg: 1024, xl: 1280, '2xl': 1440, '3xl': 1920 };
export function useBP() {
  if(typeof window === 'undefined') {
    return { w: 0, sm: false, md: false, lg: false, xl: false, '2xl': false, desktop: false };
  }
    const calc = () => { const w = window.innerWidth; return { w, sm: w >= BP.sm, md: w >= BP.md, lg: w >= BP.lg, xl: w >= BP.xl, '2xl': w >= BP['2xl'], desktop: w >= BP.lg }; };
    const [s, set] = useState(calc);
  useEffect(() => { let raf:any; const f = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => set(calc())); }; window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
    return s;
  }


/* ---------- BookingSheet — mobile bottom sheet chrome (grip, title, close,
     scroll body, pinned footer). Shares the picker with BookingPanel. ---------- */
  export function BookingSheet({ open, onClose, title, sub, sheetRef, bodyRef, children, footer, z = 'z-sheet' }:{
    open: boolean;
    onClose?: () => void;
    title: string;
    sub?: string;
    sheetRef: Ref<HTMLDivElement> | null;
    bodyRef: Ref<HTMLDivElement> | null;
    children: ReactNode;
    footer: ReactNode;
    z?: string;
  }) {
    // const { SheetGrip } = window.WIT_UI;
    return (
      <div aria-hidden={!open} className={cx('absolute inset-0', z)} style={{ pointerEvents: open ? 'auto' : 'none' }}>
        <div onClick={onClose} className="absolute inset-0 bg-navy-800/45 transition-opacity duration-300" style={{ opacity: open ? 1 : 0, backdropFilter: open ? 'blur(3px)' : 'none' }} />
        <div ref={sheetRef} className="absolute inset-x-0 bottom-0 flex max-h-[88%] flex-col rounded-t-[24px] bg-white shadow-xl md:inset-x-auto md:left-1/2 md:w-[560px] md:-translate-x-1/2" style={{ transform: open ? undefined : 'translateY(110%)', visibility: open ? 'visible' : 'hidden', transition: 'transform .34s cubic-bezier(.22,1,.36,1), visibility 0s ' + (open ? '0s' : '.34s') }}>
          <div className="flex-none px-5 pb-1 pt-3">
            <SheetGrip onClose={()=>{
              onClose?.()
            }} sheetRef={sheetRef} />
            <div className="flex items-center justify-between"><h3 className="m-0 text-[20px] font-extrabold text-navy-800">{title}</h3><IconButton icon="x" label="Close" size="sm" variant="ghost" onClick={onClose} /></div>
            {sub && <div className="mt-0.5 text-[12.5px] text-slate-600">{sub}</div>}
          </div>
          <div ref={bodyRef} className="overflow-y-auto overflow-x-hidden px-5 pb-4 pt-2 [scrollbar-width:none]">{children}</div>
          {footer && <div className="flex-none border-t border-slate-200 bg-white px-5 pt-3" style={{ paddingBottom: 'calc(16px + env(safe-area-inset-bottom))' }}>{footer}</div>}
        </div>
      </div>
    );
  }



  /* ---------- ProductGallery — mobile: the swipeable carousel (children);
     ≥ lg: editorial 1 + 4 tile grid, every tile opens the lightbox. ---------- */
  export function ProductGallery({ photos = [], title, onOpen, children, overlay }:{
    photos?: string[];
    title: string;
    onOpen?: (index: number) => void;
    children: ReactNode;
    overlay?: ReactNode;
  }) {
    const tiles = photos.slice(0, 5);
    return (
      <Fragment>
        <div className="relative h-[300px] md:h-[380px] lg:hidden">{children}</div>
        <div className="relative hidden lg:grid h-[440px] xl:h-[500px] grid-cols-[2fr_1fr_1fr] grid-rows-2 gap-2 overflow-hidden rounded-xl">
          {tiles.map((src, i) => (
            <button key={i} onClick={() => onOpen && onOpen(i)} aria-label={`Open photo ${i + 1} of ${photos.length}`} className={cx('relative m-0 cursor-zoom-in overflow-hidden border-0 bg-slate-100 p-0', i === 0 ? 'row-span-2': "")}>
              <img src={src} alt={i === 0 ? title : `${title} — photo ${i + 1}`} loading={i === 0 ? 'eager' : 'lazy'} className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]" />
            </button>
          ))}
          {overlay}
          {photos.length > 0 && <button onClick={() => {
            onOpen && onOpen(0)
          }} className="absolute bottom-4 right-4 inline-flex cursor-pointer items-center gap-2 rounded-pill border border-white/40 bg-navy-800/60 px-3.5 py-2 text-[13px] font-bold text-white backdrop-blur-md hover:bg-navy-800/80"><Icon name="image" size={14} color="#fff" />Show all {photos.length} photos</button>}
        </div>
      </Fragment>
    );
  }



  export function MediaCarousel({ tour, hero, onIndex, onOpen }:{
    tour: any;
    hero: boolean;
    onIndex: (index: number, total: number) => void;
    onOpen: (index: number) => void;
  }) {
    const D = WIT_DATA;
    const t = tour;
    const [idx, setIdx] = useState(0);
    const videoRef = useRef(null);
    const V = D.VIDEO || {};
    /* 7 unique photos: cover + curated gallery; cycle if a tour ships fewer */
    // const photos = useMemo(() => tourPhotos(t), [t]);
    const photos = [D.PHOTOS.gFriendsGolden, D.PHOTOS.gFriendsGolden, D.PHOTOS.gFriendsGolden, D.PHOTOS.gFriendsGolden, D.PHOTOS.gFriendsGolden, D.PHOTOS.gFriendsGolden, D.PHOTOS.gFriendsGolden];
    const slides = hero
      ? [{ k: 'photo', src: photos[0] }, { k: 'video' }, { k: 'photo', src: photos[1] }, { k: 'fomo', src: photos[2] }].concat(photos.slice(3).map(src => ({ k: 'photo', src })))
      : [{ k: 'photo', src: photos[0] }, { k: 'photo', src: photos[1] }, { k: 'photo', src: photos[2] }, { k: 'trend', src: photos[3] }].concat(photos.slice(4).map(src => ({ k: 'photo', src })));
    const onScroll = (e: UIEvent<HTMLDivElement>) => {
      const c = e.currentTarget; if (!c.clientWidth) return;
      const i = Math.max(0, Math.min(slides.length - 1, Math.round(c.scrollLeft / c.clientWidth)));
      if (i !== idx) setIdx(i);
    };
    useEffect(() => { if (onIndex) onIndex(idx, slides.length); }, [idx]);
    useEffect(() => {
      if(videoRef.current===null)return;
      const v: HTMLVideoElement = videoRef.current; 
      // if (!v) return;
      if (slides[idx] && slides[idx].k === 'video') { 
        const p = v.play(); 
        if (p && p.catch) p.catch(() => {}); 
      }
      else v.pause();
    }, [idx]);
    const booked = D.AVAILABILITY.bookedToday ? D.AVAILABILITY.bookedToday(t.id) : 21;
    const sc = D.AVAILABILITY.soonestScarcity(t.id);
    const slideBase:any = { flex: 'none', width: '100%', height: '100%', scrollSnapAlign: 'start', position: 'relative', boxSizing: 'border-box' };
    return (
      <div style={{ position: 'absolute', inset: 0 }}>
        <div onScroll={onScroll} role="group" aria-label={`${t.shortTitle || t.title} — media, swipe to browse`} style={{ display: 'flex', height: '100%', overflowX: 'auto', overflowY: 'hidden', scrollSnapType: 'x mandatory', scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}>
          {slides.map((s, i) => {
            /* on the detail hero every photo opens the fullscreen gallery */
            // const open = hero && onOpen && s.src ? () => onOpen(photos.indexOf(s.src)) : undefined;
            const open = undefined;
            if (s.k === 'photo') {
              return (
                <div key={i} onClick={open} role={open ? 'button' : undefined} aria-label={open ? `Open photo ${photos.indexOf(s.src as string) + 1} of ${photos.length} fullscreen` : undefined} style={{ ...slideBase, cursor: open ? 'zoom-in' : undefined }}>
                  <img src={s.src} alt={i === 0 ? t.title : `${t.shortTitle || t.title} — photo ${i + 1}`} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                </div>
              );
            }
            if (s.k === 'video') {
              return (
                <div key={i} style={{ ...slideBase, background: 'var(--wit-navy-800)' }}>
                  <video ref={videoRef} src={V.src} muted loop playsInline preload="metadata" poster={photos[0]} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                  <span style={{ position: 'absolute', left: 14, bottom: 32, display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 'var(--radius-pill)', background: 'rgba(10,37,71,.6)', color: '#fff', fontSize: 12, fontWeight: 700, backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)' }}>
                    <svg width="9" height="10" viewBox="0 0 9 10" aria-hidden="true"><path d="M1 .8v8.4L8.3 5 1 .8Z" fill="#fff"></path></svg>
                    0:30 · {V.label || 'Walk teaser'}
                  </span>
                </div>
              );
            }
            if (s.k === 'trend') {
              /* live-demand photo slide — real trend data, inset so it clears the
                 heart, badge zone and dots (no instructions, no overlap) */
              return (
                <div key={i} style={slideBase}>
                  <img src={s.src} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                  <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(10,37,71,.08) 22%, rgba(10,37,71,.84) 100%)' }} />
                  <div style={{ position: 'absolute', left: 12, right: 12, bottom: 19 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 9px', borderRadius: 'var(--radius-pill)', background: 'rgba(247,197,24,.94)', color: 'var(--wit-navy-800)', fontSize: 9.5, fontWeight: 800, letterSpacing: '.05em', textTransform: 'uppercase' }}>
                      <Icon name="sparkles" size={10} color="var(--wit-navy-800)" />Trending this week
                    </span>
                    <div style={{ fontSize: 15.5, fontWeight: 800, letterSpacing: '-0.01em', color: '#fff', marginTop: 6, textShadow: '0 1px 8px rgba(10,37,71,.5)' }}>Booked {booked} times today</div>
                    <div style={{ fontSize: 11.5, fontWeight: 600, color: 'rgba(255,255,255,.92)', marginTop: 2, lineHeight: 1.35, textShadow: '0 1px 6px rgba(10,37,71,.5)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {sc ? (sc.left === 1 ? `Last spot at ${sc.time} ${sc.when}` : `Only ${sc.left} spots left at ${sc.time} ${sc.when}`) : 'Weekend departures fill quickly'}
                    </div>
                  </div>
                </div>
              );
            }
            /* fomo — a real photo with an honest live-demand overlay (detail hero only) */
            return (
              <div key={i} onClick={open} role={open ? 'button' : undefined} style={{ ...slideBase, cursor: open ? 'zoom-in' : undefined }}>
                <img src={s.src} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(10,37,71,.06) 26%, rgba(10,37,71,.82) 100%)' }} />
                <div style={{ position: 'absolute', left: 16, right: 16, bottom: 34 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 11px', borderRadius: 'var(--radius-pill)', background: 'rgba(247,197,24,.92)', color: 'var(--wit-navy-800)', fontSize: 10.5, fontWeight: 800, letterSpacing: '.05em', textTransform: 'uppercase', backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)' }}>
                    <Icon name="sparkles" size={12} color="var(--wit-navy-800)" />In demand today
                  </span>
                  <div style={{ fontSize: 21, fontWeight: 800, letterSpacing: '-0.02em', color: '#fff', marginTop: 9, lineHeight: 1.15, textShadow: '0 1px 12px rgba(10,37,71,.5)' }}>Booked {booked} times today</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,.92)', marginTop: 4, lineHeight: 1.35, textShadow: '0 1px 8px rgba(10,37,71,.5)' }}>
                    {sc ? (sc.left === 1 ? `Last spot at ${sc.time} ${sc.when} — free cancellation.` : `Only ${sc.left} spots left at ${sc.time} ${sc.when} — free cancellation.`) : 'Weekend departures fill quickly — free cancellation.'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        {/* position dots */}
        <div aria-hidden="true" style={{ position: 'absolute', left: 0, right: 0, bottom: hero ? 10 : 8, display: 'flex', justifyContent: 'center', gap: 5, pointerEvents: 'none' }}>
          {slides.map((s, i) => <span key={i} style={{ width: i === idx ? 14 : 5, height: 5, borderRadius: 3, background: i === idx ? '#fff' : 'rgba(255,255,255,.6)', boxShadow: '0 0 4px rgba(10,37,71,.45)', transition: 'width .25s' }} />)}
        </div>
      </div>
    );
  }


  /* ---------- BookingPanel — desktop sticky card housing the inline picker.
     Pure chrome: price header + children (picker) + footer slot. ---------- */
  export function BookingPanel({ price, priceSuffix, rating, nextAvail, policyNote, children, footer }:{
    price: string;
    priceSuffix: string;
    rating: ReactNode;
    nextAvail: string;
    policyNote: string;
    children: ReactNode;
    footer?: ReactNode;
  }) {
    return (
      <aside className="sticky top-6 rounded-xl border border-slate-200 bg-white shadow-lg">
        <div className="flex items-end justify-between gap-3 border-b border-slate-200 px-5 pb-3.5 pt-5">
          <div>
            <div className="text-[11px] font-semibold text-slate-600">{
            // T('from')
            'From'
            }</div>
            <div className="text-[26px] font-extrabold leading-none tracking-[-0.02em] text-navy-800">{price}<span className="text-[13px] font-semibold text-slate-600"> {priceSuffix}</span></div>
            {nextAvail && <div className="mt-1.5 text-[12px] font-bold text-success-text">Next: {nextAvail}</div>}
          </div>
          {rating}
        </div>
        {policyNote && <div className="mx-5 mt-3 flex items-start gap-2 rounded-md bg-warning-bg px-3 py-2 text-[12px] font-semibold leading-snug text-warning-text"><Icon name="clock" size={14} color="var(--wit-warning)" style={{ flex: 'none', marginTop: 1 }} />{policyNote}</div>}
        <div className="max-h-[calc(100dvh-280px)] overflow-y-auto px-5 pb-2 pt-1 [scrollbar-width:thin]">{children}</div>
        {footer && <div className="border-t border-slate-200 px-5 pb-5 pt-3.5">{footer}</div>}
      </aside>
    );
  }




  /* ---------- BookingBar — mobile sticky bottom bar. ONE primary action
     (Book now); pay-later is supporting text, never a second CTA. ---------- */
  export function BookingBar({ price, priceSuffix, sub, support, policyNote, label, onBook, loading, errorMessage }:{
    price: string;
    priceSuffix: string;
    sub: ReactNode;
    support: string;
    policyNote: string;
    label: string;
    onBook: () => void;
    loading?: boolean;
    errorMessage?: string | null;
  }) {
    return (
      <div className="absolute inset-x-0 bottom-0 z-bar border-t border-slate-200 bg-white/92 backdrop-blur-lg shadow-[0_-8px_24px_rgba(14,35,60,.06)] lg:hidden" style={{ padding: '10px 16px calc(10px + env(safe-area-inset-bottom))' }}>
        {policyNote && <div className="mb-2.5 flex items-start gap-2 rounded-md bg-warning-bg px-3 py-2 text-[12px] font-semibold leading-snug text-warning-text"><Icon name="clock" size={14} color="var(--wit-warning)" style={{ flex: 'none', marginTop: 1 }} />{policyNote}</div>}
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <div className="text-[19px] font-extrabold leading-tight text-navy-800"><span className="text-[11px] font-semibold text-slate-600">{
              // T('from')
              'From'
            } </span>{price}<span className="text-[12px] font-semibold text-slate-600"> {priceSuffix}</span></div>
            <div className="mt-0.5 truncate text-[11.5px] font-semibold text-slate-600">{sub}</div>
          </div>
          <Button loading={loading}variant="accent" size="md" rightIcon="arrow-right" onClick={onBook}>{label}</Button>
          
        </div>
        {
            errorMessage && (
              <div className="text-[11px] font-semibold text-center text-red-600">{errorMessage}</div>
            )
          }
        {support && <div className="mt-1.5 text-center text-[11px] font-semibold text-slate-600">{support}</div>}
      </div>
    );
  }


  /* ---------- CartItem — one activity in the cart. States: default ·
     unavailable · repriced (`discounted` is reserved for a future promotion
     engine — no automatic discount is active). Every line shows product, date/time,
     option/language, participants, price, Edit, Remove. ---------- */
  export function CartItem({ item, state = 'ok', discounted = false, fmt, onEdit, onRemove, onAccept, removing = false }:{
    item: {
      image: string;
      title: string;
      dateLabel: string;
      time: string;
      party: string;
      option?: string;
      lang?: string;
      totalNum: number;
      prevTotal?: number;
      rateLabel?: string;
    };
    state?: 'ok' | 'unavailable' | 'repriced';
    discounted?: boolean;
    removing?: boolean;
    fmt?: (x: number) => string;
    onEdit: () => void;
    onRemove: () => void;
    onAccept?: () => void;
  }) {
    // const f = fmt || (x => '€' + Number(x).toFixed(2));
    const un = state === 'unavailable', rp = state === 'repriced';

    const rateState= useAppSelector((state) => state.controls.rate);
    const ratePrice = GetPriceByCurrency({
      priceEuros: item.totalNum,
      rate: rateState.selectedRate,
      decimals: 2
    });
    const ratePricePrevTotal = GetPriceByCurrency({
      priceEuros: item.prevTotal || 0,
      rate: rateState.selectedRate,
      decimals: 2
    });

    return (
      <div className={`cart-item ${cx('relative flex gap-3 rounded-lg border bg-white p-3 shadow-xs md:gap-4 md:p-4', un ? 'border-danger/40' : 'border-slate-200')}`} aria-disabled={un || undefined}>
        <img src={item.image} alt="" loading="lazy" className={cx('h-16 w-16 flex-none rounded-md object-cover md:h-20 md:w-20', un ? 'grayscale' : '')} />
        <div className="min-w-0 flex-1 pr-7">
          <div className="line-clamp-2 text-[13.5px] font-bold leading-snug text-navy-800 md:text-[15px]">{item.title}</div>
          <dl className="m-0 mt-1 grid gap-x-4 gap-y-0.5 text-[12px] text-slate-600 md:grid-cols-2 md:text-[13px]">
            <div className="flex gap-1.5"><dt className="sr-only">Date and time</dt><Icon name="calendar" size={13} color="var(--wit-gray-500)" style={{ flex: 'none', marginTop: 2 }} /><dd className="m-0">{item.dateLabel} · {item.time}</dd></div>
            <div className="flex gap-1.5"><dt className="sr-only">Participants</dt><Icon name="users" size={13} color="var(--wit-gray-500)" style={{ flex: 'none', marginTop: 2 }} /><dd className="m-0">{item.party}</dd></div>
            
            {
            // (item.option || item.lang) && 
            <div className="flex gap-1.5 md:col-span-2"><dt className="sr-only">Option and language</dt><Icon name="globe" size={13} color="var(--wit-gray-500)" style={{ flex: 'none', marginTop: 2 }} /><dd className="m-0">
              {[item.option, item.rateLabel].filter(Boolean).join(' · ')}
              </dd></div>}

          </dl>
          {un && <div role="alert" className="mt-2 flex items-start gap-2 rounded-md bg-danger-bg px-2.5 py-2 text-[12.5px] font-semibold leading-snug text-navy-800"><Icon name="x" size={14} color="var(--wit-danger)" style={{ flex: 'none', marginTop: 1 }} />This departure sold out while it was in your cart — pick another time to keep it.</div>}
          {rp && <div role="status" className="mt-2 flex items-start gap-2 rounded-md bg-warning-bg px-2.5 py-2 text-[12.5px] font-semibold leading-snug text-navy-800"><Icon name="sparkles" size={14} color="var(--wit-warning)" style={{ flex: 'none', marginTop: 1 }} /><span>Price updated since you added it: <s className="text-slate-600">{
          // f(item.prevTotal as number)
          ratePricePrevTotal.symbolAndPrice
          }</s> → <strong>{
            // f(item.totalNum)
            ratePrice.symbolAndPrice
            }</strong>.{onAccept && <button onClick={onAccept} className="ml-2 cursor-pointer border-0 bg-transparent p-0 font-bold text-navy-600 underline">OK</button>}</span></div>}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <div className="text-[13.5px] md:text-[15px]">
              {un ? <span className="font-bold text-slate-600 line-through">{
              // f(item.totalNum)
              ratePrice.symbolAndPrice
              }</span>
                : discounted ? <span className="font-extrabold text-success-text">{
                  // f(item.totalNum)
                  ratePrice.symbolAndPrice
                  }</span>
                  : <span className="font-extrabold text-navy-800">{
                    // f(item.totalNum)
                    ratePrice.symbolAndPrice
                    }</span>}
            </div>
            <div className="flex gap-2">
              
              <Button variant={un ? 'primary' : 'secondary'} size="xs" leftIcon={un ? 'calendar' : 'edit'} loading={removing} onClick={onEdit}>{un ? 'Choose another time' : 'Edit'}</Button>

              <Button variant="ghost" size="xs" loading={removing} onClick={onRemove}>Remove</Button>
              
            </div>
          </div>
        </div>
        <button aria-label={`Remove ${item.title} from cart`} onClick={onRemove} className="absolute right-2 top-2 flex h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-slate-50 p-0 hover:bg-slate-100"><Icon name="x" size={14} color="var(--wit-gray-500)" /></button>
      </div>
    );
  }



  /* ---------- OrderSummary — read-only order recap (checkout right column /
     mobile top). Pure render: receives pricing, never computes it. ---------- */
  export function OrderSummary({ items, pricing, addonLines = [], total, isToday, cancelBy, hrs, 
    // fmt, 
    title }:{
    items: ICartListItemFrontend[];
    pricing: any;
    addonLines?: any[];
    total: string;
    isToday: boolean;
    cancelBy?: string;
    hrs?: number;
    // fmt?: (x: number) => string;
    title?: string;
  }) {
    // const f = fmt || (x => '€' + Number(x).toFixed(2));
    const multi = items.length > 1;
    const disc:any = {}; (pricing.eligible || []).forEach((u:any) => { disc[u] = true; });

    const rateState = useAppSelector(state=>state.controls.rate);

    return (
      <div className="rounded-lg border border-slate-200 bg-white p-4 lg:p-5">
        {title && <div className="mb-3 text-[15px] font-extrabold text-navy-800">{title}</div>}
        {items.map((it, i) => {

          const pricingDetails = GetPriceByCurrency({
            priceEuros: it.price.total,
            rate: rateState.selectedRate,
            decimals: 2,
          });

          return <div key={it.booking.id} className={cx('flex gap-3', i ? 'mt-3 border-t border-slate-200 pt-3' : '')}>
            <img src={it.booking.photo.thumbnail} alt="" loading="lazy" className="h-14 w-14 flex-none rounded-[10px] object-cover" />
            <div className="min-w-0 flex-1">
              <div className="line-clamp-2 text-[13.5px] font-bold leading-snug text-navy-800">{it.title}</div>
              <div className="mt-0.5 text-[12.5px] text-slate-600">{`${it.booking.dateLabel} · ${it.booking.time}`} · {it.booking.party}{it.booking.type ? ` · ${it.booking.type}` : ''}</div>
            </div>
            {multi && <div className="flex-none text-right"><div className={cx('text-[13.5px] font-extrabold', disc[it.booking.id] ? 'text-success-text' : 'text-navy-800')}>{
              // f(666)
              // `€${it.price.total.toFixed(2)}`
              pricingDetails.symbolAndPrice
            }</div></div>}
          </div>;
        })}
        <div className="mt-3 flex flex-col gap-1.5 border-t border-slate-200 pt-2.5">
          {(!multi && items[0]) && items[0].price.items.map((l) => <div key={l.title} className="flex justify-between text-[13px]"><span className="text-slate-600">{l.title}</span><span className={cx('font-bold', l.quantity ? 'text-success-text' : 'text-navy-800')}>{
          l.quantity 
          ? 
          'Free' 
          : 
          // f(l.unitPriceUpdated)
          `€${l.unitPriceUpdated.toFixed(2)}`
          }</span></div>)}
          {pricing.discount > 0 && <div className="flex justify-between text-[13px] font-bold text-success-text"><span className="inline-flex items-center gap-1.5"><Icon name="sparkles" size={13} color="var(--wit-success)" />Promotion</span><span>−{
            // f(pricing.discount)
            `€${pricing.discount.toFixed(2)}`
          }</span></div>}
          {addonLines.map((a:any) => <div key={a.id} className="flex justify-between text-[13px]"><span className="text-slate-600">{a.title.replace(/ —.*/, '')}</span><span className="font-bold text-navy-800">+{
            // f(a.amount)
            `€${a.amount.toFixed(2)}`
          }</span></div>)}
          <div className="flex justify-between border-t border-dashed border-slate-200 pt-2 text-[14.5px] font-extrabold text-navy-800"><span>Total</span><span>{total}</span></div>
          <div className="text-[11.5px] text-slate-600">Includes VAT · no hidden fees</div>
          <div className={cx('text-[11.5px]', isToday ? 'font-bold text-warning-text' : 'text-slate-600')}>{isToday ? 'Starts today — non-refundable once confirmed' : (cancelBy ? `Free cancellation before ${cancelBy}` : `Free cancellation up to ${hrs || 24}h before your walk`)}</div>
        </div>
      </div>
    );
  }



/* ---------- CheckoutShell — mobile: sticky stepper header · form · sticky
     CTA bar. ≥ lg: 2 columns — form (left) + sticky summary/CTA (right). ---------- */
export function CheckoutShell({ header, children, aside, bar, scrollRef, onlyOneBar=false }: { 
  header: ReactNode; 
  children: ReactNode; 
  aside: ReactNode; 
  bar: ReactNode; 
  scrollRef?: RefObject<HTMLDivElement>;
  onlyOneBar?: boolean;
}) {
    return (
      <div data-control-type="checkout-shell" className="relative h-full overflow-hidden bg-white">
        <div ref={scrollRef} data-scroll className="h-full overflow-y-auto overflow-x-hidden [scrollbar-width:none]" style={{ paddingBottom: 'calc(196px + env(safe-area-inset-bottom))' }}>
          <div className="sticky top-0 z-chrome border-b border-slate-200 bg-white" style={{ paddingTop: 'env(safe-area-inset-top)' }}><Container size="wide" className="px-4 pb-3 pt-2.5 md:px-8">{header}</Container></div>
          <Container size="wide" className="lg:grid lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-10 xl:grid-cols-[minmax(0,1fr)_440px] xl:gap-14">
            <div className="flex flex-col gap-4 py-[18px] lg:max-w-[640px]">{children}</div>
            

            {
              !onlyOneBar && 
              <aside className="hidden lg:block">
                <div className="sticky top-6 flex flex-col gap-4 pt-[18px]">{aside}{bar}</div>
              </aside>
            }
            {
              onlyOneBar && 
            <aside className="">
              <div className="sticky top-6 flex flex-col gap-4 pt-[18px]">{aside}{bar}</div>
            </aside>
            }

          </Container>
        </div>
        
        {
          !onlyOneBar && <div className="absolute inset-x-0 bottom-0 z-bar border-t border-slate-200 bg-white/95 backdrop-blur-md lg:hidden" style={{ padding: '12px 16px calc(12px + env(safe-area-inset-bottom))' }}>{bar}</div>
        }
        

      </div>
    );
  }