"use client";

import { CSSProperties, KeyboardEvent, MouseEvent, ReactNode, TouchEvent, UIEvent, useCallback, useEffect, useMemo, useRef, useState, WheelEvent } from "react";
import { Icon, IconButton, IconSolid } from "./icons";
import { WIT_DATA } from "@/utils/template-demo-data";
import { useTranslations } from "next-intl";
import { tourPhotos } from "@/utils/template-utils";
import { Container, cx } from "./grid";
import { IBookingParticipants } from "@/redux/booking/bookingSlice";
import { getApiData } from "@/utils/api";
// import { ITourThumbnail } from "./cards/experiences";
import { Avatar } from "./core/avatar";
import { ITourThumbnail } from "@/utils/interface-frontend";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { setWishListCount } from "@/redux/auth/userStatsSlice";
import { Link } from "@/translations-engine/routing";
import { SaveStateHeart } from "@/components/buttons/ButtonAddHeart";
import { setShowModalAuth } from "@/redux/auth/authSlice";
import { GetPriceByCurrency } from "@/utils/strings";

export const railStyle = {
  display: 'flex', gap: 12, overflowX: 'auto', padding:
    // DZ ? '4px 20px 10px' : 
    '4px 20px 12px'
  ,
  scrollSnapType: 'x mandatory',
  scrollPaddingLeft: 20,
  scrollbarWidth: 'none',
  WebkitOverflowScrolling: 'touch',
} as CSSProperties;

export function railProps(role: string) {
  return {
    role: 'group', 'aria-label': role || 'Scrollable cards', tabIndex: 0,
    onKeyDown: (e: KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'ArrowRight') { e.currentTarget.scrollBy({ left: 220, behavior: 'smooth' }); }
      if (e.key === 'ArrowLeft') { e.currentTarget.scrollBy({ left: -220, behavior: 'smooth' }); }
    },
  };
}

export function SheetGrip({ onClose, sheetRef }: { onClose: () => void, sheetRef: any }) {
  const startY = useRef<number | null>(null);
  const setDrag = (dy: number) => {
    const el = sheetRef && sheetRef.current;
    if (el) { el.style.transition = 'none'; el.style.transform = `translateY(${Math.max(0, dy)}px)`; }
  };
  const endDrag = (dy: number) => {
    const el = sheetRef && sheetRef.current;
    if (el) { el.style.transition = ''; el.style.transform = ''; }
    if (dy > 70 && onClose) onClose();
  };
  return (
    <div role="button" tabIndex={0} aria-label="Close sheet"
      onClick={() => onClose && onClose()}
      onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClose && onClose(); } }}
      onTouchStart={(e: TouchEvent<HTMLDivElement>) => {
        startY.current = e.touches[0].clientY;
      }}
      onTouchMove={(e: TouchEvent<HTMLDivElement>) => { if (startY.current != null) setDrag(e.touches[0].clientY - startY.current); }}
      onTouchEnd={(e: TouchEvent<HTMLDivElement>) => { if (startY.current != null) { endDrag(e.changedTouches[0].clientY - startY.current); startY.current = null; } }}
      style={{ padding: '14px 0 10px', margin: '-12px -20px 4px', cursor: 'grab', touchAction: 'none' }}>
      <div style={{ width: 44, height: 5, borderRadius: 4, background: 'var(--wit-gray-300)', margin: '0 auto' }} />
    </div>
  );
}

export const partySummary = (p: IBookingParticipants) => {
  if (!p) return '2 adults';
  const parts = [`${p.adults} adult${p.adults !== 1 ? 's' : ''}`];
  if (p.children) parts.push(`${p.children} child${p.children !== 1 ? 'ren' : ''}`);
  if (p.infants) parts.push(`${p.infants} infant${p.infants !== 1 ? 's' : ''}`);
  return parts.join(', ');
};

export interface ISearchItem {
  label: string;
  sub: string;
  city: string;
  kind: 'city' | 'sight';
  tourId?: string;
}
export function PlaceField({ value, onChange, onPickTour }: { value: string, onChange: (value: string) => void, onPickTour: (searchItem: ISearchItem) => void }) {
  // const D = window.WIT_DATA;
  // const { Input: DSInput } = window.DesignSystem_1bc41e;
  const D = WIT_DATA;
  const [focus, setFocus] = useState(false);
  const q = (value || '').trim().toLowerCase();
  // const exact = (D.PLACES || []).some(p => p.city.toLowerCase() === q);
  // const sugg = (!q ? (D.PLACES || []).filter(p => p.kind === 'city') : (D.PLACES || []).filter(p => (p.label + ' ' + p.city).toLowerCase().includes(q))).slice(0, 5);
  // '{"label":"Florence","sub":"Tuscany · (666 walks demo) walks","city":"Florence","kind":"city"}'[] city
  // '{"label":"Piazzale Michelangelo","sub":"Florence · opens the sunset walk","city":"Florence","kind":"sight","tourId":"florence-sunset"}'for activity
  // const sugg = D.PLACES;
  const [sugg, setSugg] = useState<ISearchItem[]>([]);
  // console.log("sugg:", sugg);
  const open =
    focus && sugg.length > 0
    // && !exact
    ;
  // const open = true;
  const pick = (p: ISearchItem) => {
    /* a sight goes straight to its product page — never just the city */
    /*if (
      // p.tourId && onPickTour && D.ALL_TOURS && D.ALL_TOURS[p.tourId]
      1
    ) {
      // window.WIT_TRACK && window.WIT_TRACK('search_sight_direct', { sight: p.label, tour: p.tourId });
      setFocus(false);
      // onPickTour(D.ALL_TOURS[p.tourId]);
      return;
    }*/
    setFocus(false);
    onChange(p.city);
    setFocus(false);
    onPickTour(p)
  };


  const FetchCitiesAndActivities = async (search: string) => {
    const results = await getApiData<{
      ok: boolean,
      items: ISearchItem[]
    }>("/booking-public/search-cities-and-experiences", "POST", {
      search: search
    }, "not-authorize", "application/json");

    console.log("results::::", results);

    setSugg(results.items || [])
    setFocus(true)

  }

  // A ref to keep track of the debounce timer
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  const handleSearch = (value: string) => {
    // Clear the previous timer if it exists
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // Set a new timer
    debounceTimerRef.current = setTimeout(() => {
      // Call the actual API/search logic here
      console.log('Search query:', value);
      FetchCitiesAndActivities(value);
    }, 300); // 300ms delay
  };

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);




  return (
    <div onFocusCapture={() => setFocus(true)} onBlurCapture={() => setTimeout(() => setFocus(false), 150)}>

      {
        // <DSInput label="Where" icon="map-pin" placeholder="City or sight — Florence, Duomo, Uffizi…" value={value} onChange={e => onChange(e.target.value)} />
      }
      <Input label="Where" icon="map-pin" placeholder="City or sight — Florence, Duomo, Uffizi…" value={value} onChange={(e: any) => {
        onChange(e.target.value)
        handleSearch(e.target.value)
        console.log("e.target.value:", e.target.value);
      }} />
      {open && (
        <div role="listbox" aria-label="Suggestions" style={{ marginTop: 6, border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', background: 'var(--color-surface)', boxShadow: 'var(--shadow-sm)', overflow: 'hidden' }}>
          {sugg.map((p: any, i: number) => (
            <button key={p.label} role="option" onMouseDown={(e) => {
              e.preventDefault();
              pick(p);
            }} style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '10px 12px', background: 'none', border: 'none', borderTop: i ? '1px solid var(--color-border)' : 'none', cursor: 'pointer', textAlign: 'left' }}>
              <Icon name={p.kind === 'city' ? 'map-pin' : 'landmark'} size={15} color="var(--wit-yellow-600)" style={{ flex: 'none' }} />
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: 'block', fontSize: 13.5, fontWeight: 700, color: 'var(--wit-navy-800)' }}>{p.label}</span>
                <span style={{ display: 'block', fontSize: 11.5, color: 'var(--color-text-subtle)' }}>{p.sub}</span>
              </span>
              {p.tourId && <Icon name="arrow-right" size={14} color="var(--wit-gray-400)" style={{ flex: 'none' }} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}



/** Labeled text input with optional leading icon. Used across checkout & search. */
export function Input({
  label = "", optional = false, icon, hint, error, id,
  style = {}, containerStyle = {}, stripeElement, ...rest
}: {
  label?: string;
  optional?: boolean;
  icon?: string;
  hint?: string;
  error?: string;
  id?: string;
  style?: CSSProperties;
  containerStyle?: CSSProperties;
  stripeElement?: ReactNode;
  // rest?: InputHTMLAttributes<HTMLInputElement>;
  [key: string]: any;
}) {
  const [focus, setFocus] = useState(false);
  const inputId = id || (label ? `wit-${label.replace(/\s+/g, '-').toLowerCase()}` : undefined);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 7, ...containerStyle }}>
      {label && (
        <label htmlFor={inputId} style={{ fontFamily: 'var(--font-body)', fontSize: 13, fontWeight: 600, color: 'var(--color-text)' }}>
          {label}{optional && <span style={{ color: 'var(--color-text-subtle)', fontWeight: 500 }}> (optional)</span>}
        </label>
      )}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10, height: 'var(--control-h)',
        padding: '0 16px', background: 'var(--color-surface)',
        border: `1.5px solid ${error ? 'var(--wit-danger)' : focus ? 'var(--color-ring)' : 'var(--color-border-strong)'}`,
        borderRadius: 'var(--radius-md)', transition: 'border-color var(--dur-fast), box-shadow var(--dur-fast)',
        boxShadow: focus ? 'var(--shadow-ring)' : 'none',
      }}>
        {icon && <Icon name={icon} size={18} color="var(--wit-navy-400)" />}
        
        {stripeElement ? <div className="w-full">{stripeElement}</div> : null}
        
        {
          !stripeElement && (
            <input
              id={inputId} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
              style={{
                flex: 1, border: 'none', outline: 'none', background: 'transparent',
                fontFamily: 'var(--font-body)', fontSize: 16, color: 'var(--color-text)',
                minWidth: 0, ...style,
              }}
              {...rest}
            />
          )
        }

      </div>
      {(hint || error) && (
        <span style={{ fontSize: 12, color: error ? 'var(--wit-danger)' : 'var(--color-text-subtle)' }}>{error || hint}</span>
      )}
    </div>
  );
}



export function DateChips({ value, onChange }: { value: string | null, onChange: (value: string | null, label: string) => void }) {

  const tTemplate = useTranslations("TemplateClaude");

  const D = WIT_DATA;
  const days = D.AVAILABILITY.nextDays(10);
  const anyOn = value == null;
  /* Full calendar up to 15 months out — travellers plan a year ahead. */
  const [cal, setCal] = useState(false);
  const [off, setOff] = useState(0);
  const MAX_MONTHS = 15;
  const today = D.AVAILABILITY.baseToday();
  const mDate = new Date(today.getFullYear(), today.getMonth() + off, 1);
  const mDays = new Date(mDate.getFullYear(), mDate.getMonth() + 1, 0).getDate();
  const mPad = (mDate.getDay() + 6) % 7;
  const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const keyOf = (dt: Date) => `${dt.getFullYear()}-${dt.getMonth() + 1}-${dt.getDate()}`;
  const pick = (d: number) => {
    const dt = new Date(mDate.getFullYear(), mDate.getMonth(), d);
    const label = `${WD[dt.getDay()]} ${dt.getDate()} ${MO[dt.getMonth()]}${dt.getFullYear() !== today.getFullYear() ? ' ' + dt.getFullYear() : ''}`;
    onChange(keyOf(dt), label);
  };

  const daysDraggingRef = useDraggableScroll<HTMLDivElement>();

  if (cal) return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <FieldLabel>{tTemplate("when")}</FieldLabel>
        <button onClick={() => setCal(false)} style={{ background: 'none', border: 'none', padding: 0, fontSize: 12.5, fontWeight: 700, color: 'var(--wit-navy-600)', textDecoration: 'underline', cursor: 'pointer' }}>Quick dates</button>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <button aria-label="Previous month" disabled={off === 0} onClick={() => setOff(o => Math.max(0, o - 1))} style={{ width: 32, height: 32, borderRadius: '50%', border: '1px solid var(--color-border-strong)', background: 'var(--color-surface)', cursor: off === 0 ? 'not-allowed' : 'pointer', opacity: off === 0 ? .35 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="chevron-left" size={16} color="var(--wit-navy-700)" /></button>
        <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--wit-navy-800)' }}>{D.AVAILABILITY.MONTH_FULL[mDate.getMonth()]} {mDate.getFullYear()}</div>
        <button aria-label="Next month" disabled={off >= MAX_MONTHS} onClick={() => setOff(o => Math.min(MAX_MONTHS, o + 1))} style={{ width: 32, height: 32, borderRadius: '50%', border: '1px solid var(--color-border-strong)', background: 'var(--color-surface)', cursor: off >= MAX_MONTHS ? 'not-allowed' : 'pointer', opacity: off >= MAX_MONTHS ? .35 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="chevron-right" size={16} color="var(--wit-navy-700)" /></button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, marginBottom: 4 }}>
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(w => <div key={w} style={{ textAlign: 'center', fontSize: 10.5, fontWeight: 700, color: 'var(--color-text-subtle)' }}>{w}</div>)}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
        {Array.from({ length: mPad }).map((_, p) => <span key={'p' + p} />)}
        {Array.from({ length: mDays }).map((_, di) => {
          const d = di + 1;
          const dt = new Date(mDate.getFullYear(), mDate.getMonth(), d);
          const past = dt < today;
          const on = value === keyOf(dt);
          // console.log("dt:", dt)
          return (
            <button key={d} disabled={past} onClick={() => pick(d)} style={{ aspectRatio: '1', borderRadius: 'var(--radius-sm)', border: on ? '1.5px solid var(--wit-navy-600)' : '1px solid var(--color-border)', background: on ? 'var(--wit-navy-600)' : past ? 'var(--wit-gray-50)' : 'var(--color-surface)', color: on ? '#fff' : past ? 'var(--wit-gray-400)' : 'var(--wit-navy-800)', fontSize: 13, fontWeight: 700, cursor: past ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>{d}</button>
          );
        })}
      </div>
      <div style={{ fontSize: 11.5, color: 'var(--color-text-subtle)', marginTop: 8 }}>Planning ahead? Book up to {MAX_MONTHS} months in advance.</div>
    </div>
  );
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <FieldLabel>{tTemplate("when")}</FieldLabel>
        <button onClick={() => setCal(true)} style={{ background: 'none', border: 'none', padding: 0, fontSize: 12.5, fontWeight: 700, color: 'var(--wit-navy-600)', textDecoration: 'underline', cursor: 'pointer' }}>Open calendar</button>
      </div>
      <div
        className="dates-buttons-holder-inline"
        ref={daysDraggingRef.ref}
        {...daysDraggingRef.events}
        style={{ display: 'flex', gap: 8, overflowX: 'auto', margin: '0 -20px', padding: '0 20px 4px', scrollbarWidth: 'none' }}>
        <button onClick={() => {
          onChange(null, 'Any date')
        }} style={{ flex: 'none', alignSelf: 'stretch', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: anyOn ? '1.5px solid var(--wit-navy-600)' : '1px solid var(--color-border)', background: anyOn ? 'var(--wit-navy-600)' : 'var(--color-surface)', color: anyOn ? '#fff' : 'var(--wit-navy-800)', fontSize: 13, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>Any<br />date</button>
        {days.map((d) => {
          const label = d.isToday ? 'Today' : `${d.weekday} ${d.day} ${d.month}`;
          const on = value === d.key;
          return (
            <button key={d.key} onClick={() => {
              onChange(d.key, label)
            }} style={{ flex: 'none', width: 58, padding: '9px 0', borderRadius: 'var(--radius-md)', border: on ? '1.5px solid var(--wit-navy-600)' : '1px solid var(--color-border)', background: on ? 'var(--wit-navy-600)' : 'var(--color-surface)', color: on ? '#fff' : 'var(--wit-navy-800)', cursor: 'pointer', textAlign: 'center' }}>
              <div style={{ fontSize: 10.5, fontWeight: 600, opacity: .75 }}>{d.isToday ? 'Today' : d.weekday}</div>
              <div style={{ fontSize: 17, fontWeight: 800, lineHeight: 1.15, margin: '1px 0' }}>{d.day}</div>
              <div style={{ fontSize: 10, fontWeight: 600, opacity: .65 }}>{d.month}</div>
            </button>
          );
        })}
        <button onClick={() => setCal(true)} style={{ flex: 'none', width: 58, padding: '9px 0', borderRadius: 'var(--radius-md)', border: '1px dashed var(--color-border-strong)', background: 'var(--wit-gray-50)', color: 'var(--wit-navy-600)', cursor: 'pointer', textAlign: 'center' }}>
          <Icon name="calendar" size={16} color="var(--wit-navy-600)" style={{ margin: '2px auto 3px' }} />
          <div style={{ fontSize: 10, fontWeight: 700, lineHeight: 1.2 }}>More<br />dates</div>
        </button>
      </div>
    </div>
  );
}

function FieldLabel({ children }: { children: ReactNode }) {
  return <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--color-text-subtle)', margin: '2px 0 8px' }}>{children}</div>;
}


function PartyRow({ label, sub, value, onChange, min = 0 }: { label: string, sub: string, value: number, onChange: (value: number) => void, min?: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '9px 0' }}>
      <div>
        <div style={{ fontSize: 14.5, fontWeight: 700, color: 'var(--wit-navy-800)' }}>{label}</div>
        <div style={{ fontSize: 12, color: 'var(--color-text-subtle)' }}>{sub}</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button aria-label={`Fewer ${label}`} onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} style={{ width: 34, height: 34, borderRadius: '50%', border: '1.5px solid var(--color-border-strong)', background: 'var(--color-surface)', color: 'var(--wit-navy-700)', cursor: value <= min ? 'not-allowed' : 'pointer', opacity: value <= min ? .35 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 700, lineHeight: 1 }}>−</button>
        <span style={{ minWidth: 16, textAlign: 'center', fontSize: 15, fontWeight: 800, color: 'var(--wit-navy-800)' }}>{value}</span>
        <button aria-label={`More ${label}`} onClick={() => onChange(value + 1)} style={{ width: 34, height: 34, borderRadius: '50%', border: '1.5px solid var(--wit-navy-600)', background: 'var(--wit-navy-600)', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 700, lineHeight: 1 }}>+</button>
      </div>
    </div>
  );
}


export function PartyPicker({ party, setParty }: { party: IBookingParticipants, setParty: (party: IBookingParticipants) => void }) {
  const tTemplate = useTranslations("TemplateClaude");
  const set = (k: keyof IBookingParticipants) => (v: number) => setParty({ ...party, [k]: v });
  return (
    <div>
      <FieldLabel>{tTemplate("whos_coming")}</FieldLabel>
      <div style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: '2px 14px', background: 'var(--color-surface)' }}>
        <PartyRow label={tTemplate("adults")} sub="Age 13+" value={party.adults} onChange={set('adults')} min={1} />
        <div style={{ borderTop: '1px solid var(--color-border)' }} />
        <PartyRow label={tTemplate("children")} sub="Age 3–12" value={party.children} onChange={set('children')} />
        <div style={{ borderTop: '1px solid var(--color-border)' }} />
        <PartyRow label={tTemplate("infants")} sub="Under 3 · free" value={party.infants} onChange={set('infants')} />
      </div>
    </div>
  );
}

const SIZES = {
  xs: { h: 36, px: 14, fs: 13, gap: 6, icon: 15 },
  sm: { h: 40, px: 16, fs: 14, gap: 7, icon: 16 },
  md: { h: 52, px: 22, fs: 15, gap: 9, icon: 18 },
  lg: { h: 56, px: 28, fs: 16, gap: 10, icon: 20 },
};

function palette(variant: "accent" | "secondary" | "ghost" | "danger" | "primary") {
  switch (variant) {
    case 'accent': return { bg: 'var(--color-accent)', bgHover: 'var(--color-accent-hover)', fg: 'var(--color-accent-text)', border: 'transparent' };
    case 'secondary': return { bg: 'var(--color-surface)', bgHover: 'var(--wit-gray-50)', fg: 'var(--color-primary)', border: 'var(--color-border-strong)' };
    case 'ghost': return { bg: 'transparent', bgHover: 'var(--wit-navy-50)', fg: 'var(--color-primary)', border: 'transparent' };
    case 'danger': return { bg: 'var(--wit-danger)', bgHover: '#C41420', fg: '#fff', border: 'transparent' };
    case 'primary':
    default: return { bg: 'var(--color-primary)', bgHover: 'var(--color-primary-hover)', fg: '#fff', border: 'transparent' };
  }
}

export function Button({
  className="",
  children, variant = 'primary', size = 'md', leftIcon, rightIcon,
  fullWidth = false, disabled = false, loading = false, type = 'button',
  onClick, style = {}, link, ...rest
}: {
  className?: string;
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'accent' | "ghost";
  size?: 'sm' | 'md' | 'lg' | 'xl' | "xs";
  leftIcon?: string;
  rightIcon?: string;
  fullWidth?: boolean;
  disabled?: boolean;
  loading?: boolean;
  type?: 'button' | 'submit' | 'reset';
  onClick?: (e: any) => void;
  style?: CSSProperties;
  link?: string;
}) {
  // const s = SIZES[size] || SIZES.md;
  // const s = SIZES.md;
  const s = SIZES[size as keyof typeof SIZES] ?? SIZES.md;
  const p = palette(variant);
  const [hover, setHover] = useState(false);
  const [press, setPress] = useState(false);
  const isDisabled = disabled || loading;

  const contentButton = ()=>{
    return <>
    {loading
        ? <span style={{ width: s.icon, height: s.icon, border: '2px solid currentColor', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'wit-spin 0.7s linear infinite' }} />
        : leftIcon && <Icon name={leftIcon} size={s.icon} />}
      {children}
      {!loading && rightIcon && <Icon 
        name={rightIcon} 
        // name="check"
        size={s.icon} />}
      <style>{`@keyframes wit-spin{to{transform:rotate(360deg)}}`}</style>
    </>
  }

  const buttonStyle = {
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        gap: s.gap, height: s.h, padding: `0 ${s.px}px`, width: fullWidth ? '100%' : 'auto',
        fontFamily: 'var(--font-body)', fontSize: s.fs, fontWeight: 700, lineHeight: 1,
        color: p.fg, background: hover && !isDisabled ? p.bgHover : p.bg,
        border: `1.5px solid ${p.border === 'transparent' ? 'transparent' : p.border}`,
        textDecoration: 'none',
        borderRadius: 'var(--radius-pill)', cursor: isDisabled ? 'not-allowed' : 'pointer',
        opacity: isDisabled ? 0.5 : 1,
        transform: press && !isDisabled ? 'scale(0.975)' : 'scale(1)',
        transition: 'background var(--dur-fast) var(--ease-out), transform var(--dur-fast) var(--ease-out), box-shadow var(--dur-base) var(--ease-out)',
        boxShadow: variant === 'secondary' ? 'var(--shadow-xs)'
          : variant === 'primary' && !isDisabled ? '0 2px 12px rgba(14, 35, 60, 0.16)'
            : variant === 'accent' && !isDisabled ? '0 2px 12px rgba(214, 158, 4, 0.28)'
              : 'none',
        WebkitTapHighlightColor: 'transparent', whiteSpace: 'nowrap', ...style,
      };

  if(link && link!=="" ){
    return <Link 
    href={link}
    // type={type}
      className={className}
      // onClick={onClick}
      // onMouseEnter={() => setHover(true)}
      // onMouseLeave={() => { setHover(false); setPress(false); }}
      // onMouseDown={() => setPress(true)}
      // onMouseUp={() => setPress(false)}
      style={buttonStyle}
    >
      {contentButton()}
    </Link>
  }

  return (
    <button
      type={type}
      className={className}
      onClick={onClick}
      disabled={isDisabled}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => { setHover(false); setPress(false); }}
      onMouseDown={() => setPress(true)}
      onMouseUp={() => setPress(false)}
      style={buttonStyle}
      {...rest}
    >
      {contentButton()}
    </button>
  );
}


export function Eyebrow({ children, color }: {
  children: ReactNode;
  color?: string;
}) {
  /* default is a darker gold than the badge yellows — AA-safe on cream (brief P3 contrast pass) */
  return <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: color || '#8F6A00' }}>{children}</div>;
}


export function SectionHead({ eyebrow, title, sub, size = 23 }: {
  eyebrow?: string;
  title: string;
  sub?: string;
  size?: number;
}) {



  return (
    <div style={{
      padding: '0 20px',
      // marginBottom: DZ ? 10 : 14 
      marginBottom: 14
    }}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: size + 1, fontWeight: 700, letterSpacing: '-0.01em', color: 'var(--wit-navy-800)', margin: '6px 0 0', lineHeight: 1.18 }}>{title}</h2>
      {sub && <p style={{ fontSize: 14, color: 'var(--color-text-muted)', margin: '5px 0 0', lineHeight: 1.5 }}>{sub}</p>}
    </div>
  );
}




/**
 * Small status / urgency / promo pill. Two families:
 *  - tones: neutral | success | danger | warning | info | brand
 *  - on photos use tone="onImage" for the frosted white badge (e.g. "Likely to sell out")
 */
const TONES = {
  neutral: { bg: 'var(--wit-gray-100)', fg: 'var(--wit-gray-700)' },
  success: { bg: 'var(--wit-success-bg)', fg: 'var(--wit-success-text)' },
  danger: { bg: 'var(--wit-danger-bg)', fg: 'var(--wit-danger)' },
  warning: { bg: 'var(--wit-warning-bg)', fg: 'var(--wit-yellow-700)' },
  info: { bg: 'var(--wit-navy-50)', fg: 'var(--wit-navy-600)' },
  brand: { bg: 'var(--wit-yellow-500)', fg: 'var(--wit-navy-800)' },
  onImage: { bg: 'rgba(255,255,255,0.94)', fg: 'var(--wit-navy-800)' },
};

export function Badge({ children, tone = 'neutral', icon, dot = false, size = 'md', style = {}, ...rest }: {
  children: ReactNode;
  tone?: keyof typeof TONES;
  icon?: string;
  dot?: boolean;
  size?: 'sm' | 'md';
  style?: CSSProperties;
  [key: string]: any;
}) {
  const t =
    TONES[tone];
  // TONES.neutral;
  const fs = size === 'sm' ? 11 : 12;
  const py = size === 'sm' ? 3 : 5;
  const px = size === 'sm' ? 8 : 10;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      background: t.bg, color: t.fg, fontFamily: 'var(--font-body)',
      fontSize: fs, fontWeight: 700, lineHeight: 1.2, padding: `${py}px ${px}px`,
      borderRadius: 'var(--radius-pill)', letterSpacing: '.01em',
      boxShadow: tone === 'onImage' ? 'var(--shadow-sm)' : 'none', whiteSpace: 'nowrap', ...style,
    }} {...rest}>
      {dot && <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'currentColor', flex: 'none' }} />}
      {icon && <Icon name={icon} size={fs + 2} />}
      {children}
    </span>
  );
}



/* Star rating + optional score and review count. Gold filled stars.
   `compact` renders the count as "(324)" — for tight card meta rows. */
export function RatingStars({ value = 5, count, score, size = 14, showScore = true, compact = false, style = {}, ...rest }: {
  value?: number;
  count?: number;
  score?: number;
  size?: number;
  showScore?: boolean;
  compact?: boolean;
  style?: CSSProperties;
  [key: string]: any;
}) {
  const full = Math.floor(value);
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontFamily: 'var(--font-body)', ...style }} {...rest}>
      <span style={{ display: 'inline-flex', gap: 1 }}>
        {[0, 1, 2, 3, 4].map(i => (
          <IconSolid key={i} name="star" size={size}
            color={i < full ? 'var(--color-star)' : 'var(--wit-gray-300)'} />
        ))}
      </span>
      {showScore && (score != null) && (
        <strong style={{ fontSize: size, fontWeight: 700, color: 'var(--color-text)' }}>{score}</strong>
      )}
      {count != null && (
        <span style={{ fontSize: size - 1, color: 'var(--color-text-subtle)', whiteSpace: 'nowrap' }}>({compact ? count : `${count} reviews`})</span>
      )}
    </span>
  );
}



/* ---------- TourCard — the merchandising unit. Same props as the DS card;
   `fluid` = fill its grid cell (results/grids), default = fixed rail width. ---------- */
function TourCard({ image, badge, location, rating, title, shortTitle, duration, price, originalPrice, currency = '€', ctaLabel = 'View details', privateOption = false, soldOut = false, wishlisted = false, onWishlist, onClick, ctaVariant = 'primary', fluid = false, style, className,
  // absorb data-model fields so they never land on the DOM
  id, icon, city, category, freeCancel, skipLine, smallGroup, goodToKnow, description, operator, ...rest }: {
    image?: string;
    badge?: {
      tone?: keyof typeof TONES;
      icon?: string;
      dot?: boolean;
      label: string;
    };
    location?: string;
    rating?: {
      score?: number;
      count?: number;
    };
    title?: string;
    shortTitle?: string;
    duration?: string;
    price?: number;
    originalPrice?: number;
    currency?: string;
    ctaLabel?: string;
    privateOption?: boolean;
    soldOut?: boolean;
    wishlisted?: boolean;
    onWishlist?: () => void;
    onClick?: () => void;
    ctaVariant?: "primary" | "accent" | "secondary";
    fluid?: boolean;
    style?: CSSProperties;
    className?: string;
    id?: string;
    icon?: string;
    city?: string;
    category?: string;
    freeCancel?: boolean;
    skipLine?: boolean;
    smallGroup?: boolean;
    goodToKnow?: string;
    description?: string;
    operator?: string;
    [key: string]: any;
  }) {
  const displayTitle = shortTitle || title;

  const rateState = useAppSelector((state) => state.controls.rate);
  const fromPrice = GetPriceByCurrency({
    priceEuros: price || 0,
    rate: rateState.selectedRate,
    decimals: 2
  });

  return (
    <article className={cx('group flex h-full flex-col overflow-hidden rounded-[var(--card-radius)] border border-slate-200 bg-white shadow-card transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-card-hover focus-within:ring-2 focus-within:ring-navy-400', className ? className : '')} style={style} {...rest}>

      <div className="relative aspect-[3/2] bg-gradient-to-br from-yellow-100 to-navy-100">

        {image && <img src={image} alt={title} loading="lazy" className={`TourCard-image ${cx('h-full w-full object-cover', soldOut ? 'grayscale' : '')}`} />}

        {badge && <div className="absolute left-3 top-3"><Badge tone={badge.tone || 'onImage'} icon={badge.icon} dot={badge.dot}>{badge.label}</Badge></div>}
        <div className="absolute right-2.5 top-2.5"><IconButton icon="heart" label="Save to wishlist" size="sm" variant="glass" active={wishlisted} onClick={onWishlist} /></div>
      </div>
      <div className="flex flex-1 flex-col gap-[7px] px-3.5 pb-3.5 pt-3">
        {location && <span className="text-[10.5px] font-bold uppercase tracking-[.07em] text-slate-600">{location}</span>}
        <h3 className={cx('m-0 line-clamp-2 text-[15.5px] font-bold leading-[1.35] text-navy-700 lg:text-[16.5px]', !fluid ? 'min-h-[2.7em]' : "")}>{displayTitle}</h3>
        <div className={cx('flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12.5px] text-slate-600', !fluid ? 'min-h-[18px]' : "")}>
          {rating && <RatingStars value={Math.round(rating.score || 5)} score={rating.score} count={rating.count} compact size={12} style={{ flex: 'none' }} />}
          {rating && duration && <span aria-hidden="true" className="text-slate-300">|</span>}
          {duration && <span className="inline-flex items-center gap-1"><Icon name="clock" size={12} color="var(--wit-gray-500)" />{duration}</span>}
          {privateOption && (rating || duration) && <span aria-hidden="true" className="text-slate-300">|</span>}
          {privateOption && <span title="Private option available" className="inline-flex items-center gap-1"><Icon name="user" size={12} color="var(--wit-gray-500)" />Private available</span>}
        </div>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2.5 gap-y-2 pt-1.5">
          
          <div className="flex flex-none items-baseline gap-1 whitespace-nowrap" data-component-type="from-value-price">
            <span className="text-[10.5px] font-semibold text-slate-600">from</span>
            {originalPrice && <span className="text-[11.5px] text-slate-600 line-through">{currency}{originalPrice}</span>}
            <span className={cx('text-[16.5px] font-extrabold tracking-[-0.01em]', originalPrice ? 'text-success-text' : 'text-navy-700')}>
              {
              // currency
              }{
                // price
                }
                {fromPrice.symbolAndPrice}

            </span>
          </div>

          {soldOut ? <Button variant="secondary" size="xs" disabled>Sold out</Button> : 
          <Button link={`/tour/${id}`} variant={ctaVariant} size="xs" onClick={()=>{
             // onClick
          }}>
            {ctaLabel}
          </Button>
          }
        </div>
      </div>
    </article>
  );
}

function CardTap({ onOpen, style, children }: { onOpen: () => void; style: any; children: any; }) {
  return (
    <div onClick={(e: any) => { if (e.target && e.target.closest && e.target.closest('button')) return; onOpen && onOpen(); }} style={{ cursor: 'pointer', ...style }}>{children}</div>
  );
}

export function SwipeTourCard({ t, 
  // wished, 
  // onWishlist, 
  onOpen, ctaLabel = 'View details', fluid = false }: {
  t: ITourThumbnail;
  // wished: boolean;
  // onWishlist: () => void;
  onOpen: () => void;
  ctaLabel?: string;
  fluid?: boolean;
}) {
  // const TourCard = (window.WIT_LAYOUT && window.WIT_LAYOUT.TourCard) || window.DesignSystem_1bc41e.TourCard;
  // t.wished


  

  const [wishedLocal, setWishedLocal] = useState<boolean>(t.wished === true);
  const [hov, setHov] = useState(false);
  const [slide, setSlide] = useState(0);
  const frosted = (t.badge && (t.badge.tone || 'onImage') === 'onImage')
    ? { background: 'rgba(255,255,255,.78)', backdropFilter: 'saturate(160%) blur(10px)', WebkitBackdropFilter: 'saturate(160%) blur(10px)' }
    : undefined;

  const dispatch = useAppDispatch();
  const wishListCount = useAppSelector((state) => state.userStats.wishListCount);
  const user = useAppSelector(state => state.auth.user);

  // console.log("tour ::::::", t);

  
  const SaveStateHeart_do = async (tour: ITourThumbnail) => {
    const details = await SaveStateHeart({
      subject_id: tour.id_db,
      target_type: "experience",
      like_type: "heart"
    })
    console.log("details adding - removing cart:", details);
  }


  return (
    <CardTap onOpen={() => {
      onOpen();
    }} style={{ position: 'relative' }}>
      <div onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}>
        <TourCard
          // {...cardProps(t)} 
          fluid={fluid} badge={undefined} wishlisted={wishedLocal} 
          // onWishlist={onWishlist} 
          onWishlist={()=>{
          }}
          onClick={() => {
            onOpen();
          }} ctaLabel={ctaLabel}
          privateOption={true}
          location={t.location}
          price={Number(t.price)}
          title={t.title}
          duration={t.duration}
          rating={t.rating}
          id={t.id}

        />
        <div style={{ position: 'absolute', top: 1, left: 1, right: 1, aspectRatio: '3 / 2', borderRadius: 'calc(var(--card-radius) - 1px) calc(var(--card-radius) - 1px) 0 0', overflow: 'hidden', transform: hov ? 'translateY(-2px)' : 'none', transition: 'transform var(--dur-base) var(--ease-out)' }}>
          <MediaCarousel
            tour={t}
            hero={false}
            onIndex={setSlide}
            onOpen={() => {
              onOpen();
            }}
          />
          {t.badge && (
            <div style={{ position: 'absolute', top: 12, left: 12, opacity: slide === 0 ? 1 : 0, transform: slide === 0 ? 'none' : 'translateY(-4px)', transition: 'opacity .22s, transform .22s', pointerEvents: 'none' }}>
              <Badge tone={t.badge.tone || 'onImage'} icon={t.badge.icon} dot={t.badge.dot} style={frosted}>{t.badge.label}</Badge>
            </div>
          )}
          <div style={{ position: 'absolute', top: 10, right: 10 }}>
            <IconButton icon="heart" label="Save to wishlist" size="sm" variant="glass" active={
              // wished
              wishedLocal
            } onClick={() => {
              // onWishlist()

              
              if (user === null) {
                dispatch(setShowModalAuth({
                  show: true,
                  contentType: "login"
                }))
              }
              else {
                SaveStateHeart_do(t)
                setWishedLocal(!wishedLocal)
                const newStateWished = !wishedLocal;
                const new_wishListCount = wishListCount + (newStateWished === true ? 1 : -1);
                dispatch(setWishListCount(new_wishListCount))

              }




            }} />
          </div>
        </div>
      </div>
    </CardTap>
  );
}


/* function MediaCarousel({ tour, hero, onIndex, onOpen }: {
  tour: any;
  hero?: boolean;
  onIndex: (index: number, count: number) => void;
  onOpen: (index: number) => void;
}) {
  const D = WIT_DATA;
  const t = tour;
  const [idx, setIdx] = useState(0);
  const videoRef = useRef(null);
  const V = D.VIDEO || {};
  // 7 unique photos: cover + curated gallery; cycle if a tour ships fewer 
  const photos = useMemo(() => tourPhotos(t), [t]);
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
    if (videoRef.current === null) return;
    const v = videoRef.current as HTMLVideoElement; if (!v) return;
    if (slides[idx] && slides[idx].k === 'video') { const p = v.play(); if (p && p.catch) p.catch(() => { }); }
    else v.pause();
  }, [idx]);
  const booked = D.AVAILABILITY.bookedToday ? D.AVAILABILITY.bookedToday(t.id) : 21;
  const sc = D.AVAILABILITY.soonestScarcity(t.id);
  const slideBase = { flex: 'none', width: '100%', height: '100%', scrollSnapAlign: 'start', position: 'relative', boxSizing: 'border-box' } as CSSProperties;
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div

        onScroll={onScroll}

        role="group" aria-label={`${t.shortTitle || t.title} — media, swipe to browse`} style={{ display: 'flex', height: '100%', overflowX: 'auto', overflowY: 'hidden', scrollSnapType: 'x mandatory', scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}>
        {slides.map((s, i) => {
          // on the detail hero every photo opens the fullscreen gallery 
          const open =
            hero
              // && onOpen 
              && s.src ? () => onOpen(photos.indexOf(s.src)) : undefined;
          if (s.k === 'photo') {
            return (
              <div key={i} onClick={open} role={open ? 'button' : undefined} aria-label={open ? `Open photo ${photos.indexOf(s.src) + 1} of ${photos.length} fullscreen` : undefined} style={{ ...slideBase, cursor: open ? 'zoom-in' : undefined }}>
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
            //  live-demand photo slide — real trend data, inset so it clears the heart, badge zone and dots (no instructions, no overlap) 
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
          // fomo — a real photo with an honest live-demand overlay (detail hero only) 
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
      {
      // position dots 
      }
      <div aria-hidden="true" style={{ position: 'absolute', left: 0, right: 0, bottom: hero ? 10 : 8, display: 'flex', justifyContent: 'center', gap: 5, pointerEvents: 'none' }}>
        {slides.map((s, i) => <span key={i} style={{ width: i === idx ? 14 : 5, height: 5, borderRadius: 3, background: i === idx ? '#fff' : 'rgba(255,255,255,.6)', boxShadow: '0 0 4px rgba(10,37,71,.45)', transition: 'width .25s' }} />)}
      </div>
    </div>
  );
}*/
function MediaCarousel({ tour, hero, onIndex, onOpen }: {
  tour: any;
  hero?: boolean;
  onIndex: (index: number, count: number) => void;
  onOpen: (index: number) => void;
}) {
  const D = WIT_DATA;
  const t = tour;
  const [idx, setIdx] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hasDragged = useRef(false);

  const V = D.VIDEO || {};
  const photos = useMemo(() => tourPhotos(t), [t]);
  const slides = hero
    ? [{ k: 'photo', src: photos[0] }, { k: 'video' }, { k: 'photo', src: photos[1] }, { k: 'fomo', src: photos[2] }].concat(photos.slice(3).map(src => ({ k: 'photo', src })))
    :
    [{ k: 'photo', src: photos[0] }, { k: 'photo', src: photos[1] }, { k: 'photo', src: photos[2] }, { k: 'trend', src: photos[3] }].concat(photos.slice(4).map(src => ({ k: 'photo', src })));

  const onScroll = (e: UIEvent<HTMLDivElement>) => {
    const c = e.currentTarget; if (!c.clientWidth) return;
    const i = Math.max(0, Math.min(slides.length - 1, Math.round(c.scrollLeft / c.clientWidth)));
    if (i !== idx) setIdx(i);
  };

  useEffect(() => { if (onIndex) onIndex(idx, slides.length); }, [idx]);

  useEffect(() => {
    const v = videoRef.current; if (!v) return;
    if (slides[idx] && slides[idx].k === 'video') { const p = v.play(); if (p && p.catch) p.catch(() => { }); }
    else v.pause();
  }, [idx]);

  // Robust Native Mouse Drag for Desktop
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let isDown = false;
    let startX = 0;
    let scrollLeftPos = 0;

    const handleMouseDown = (e: any) => {
      isDown = true;
      hasDragged.current = false;
      startX = e.clientX - el.getBoundingClientRect().left;
      scrollLeftPos = el.scrollLeft;
    };

    const handleMouseUp = () => {
      isDown = false;
    };

    const handleMouseMove = (e: any) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.clientX - el.getBoundingClientRect().left;
      const walk = x - startX;
      if (Math.abs(walk) > 4) {
        hasDragged.current = true;
      }
      el.scrollLeft = scrollLeftPos - walk;
    };

    el.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      el.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  const booked = D.AVAILABILITY.bookedToday ? D.AVAILABILITY.bookedToday(t.id) : 21;
  const sc = D.AVAILABILITY.soonestScarcity(t.id);
  const slideBase = { flex: 'none', width: '100%', height: '100%', scrollSnapAlign: 'start', position: 'relative', boxSizing: 'border-box' } as CSSProperties;

  // return null;

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div
        ref={containerRef}
        onScroll={onScroll}
        role="group"
        aria-label={`${t.shortTitle || t.title} — media, drag or swipe to browse`}
        style={{
          display: 'flex',
          height: '100%',
          overflowX: 'auto',
          overflowY: 'hidden',
          scrollSnapType: 'x mandatory',
          scrollbarWidth: 'none',
          WebkitOverflowScrolling: 'touch',
          cursor: 'grab',
          userSelect: 'none'
        }}
      >
        {slides.map((s, i) => {



          const open = hero && s.src
            ? () => {
              // Prevent opening full-screen gallery if the user was dragging/panning
              if (!hasDragged.current) onOpen(photos.indexOf(s.src));
            }
            : undefined;

          if (s.k === 'photo') {
            return (
              <div key={i} onClick={open} role={open ? 'button' : undefined} aria-label={open ? `Open photo ${photos.indexOf(s.src) + 1} of ${photos.length} fullscreen` : undefined} style={{ ...slideBase, cursor: open ? 'zoom-in' : 'grab' }} className="slider-item-photo">
                <img src={s.src} alt={i === 0 ? t.title : `${t.shortTitle || t.title} — photo ${i + 1}`} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', pointerEvents: 'none' }} />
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
            return (
              <div key={i} style={slideBase} className="slider-photo-trend">
                <img src={s.src} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', pointerEvents: 'none' }} />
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
          return (
            <div key={i} onClick={open} role={open ? 'button' : undefined} style={{ ...slideBase, cursor: open ? 'zoom-in' : 'grab' }} className="default-slider-item">
              <img src={s.src} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', pointerEvents: 'none' }} className="slider-photo" />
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



export function Band({ tone = 'tint', children, pad = 30 }: {
  tone?: 'tint' | 'cream' | 'navy';
  children: ReactNode;
  pad?: number;
}) {
  const bg = tone === 'cream' ? 'var(--wit-cream)' : tone === 'navy' ? 'var(--wit-navy-800)' : 'var(--wit-gray-50)';
  return (
    <div className="wit-bleed" style={{ background: bg, paddingBottom: pad, borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)', boxShadow: 'inset 0 2px 4px rgba(10,37,71,.03)' }}>
      <div className="mx-auto w-full max-w-wide 2xl:max-w-wide-2xl">{children}</div>
    </div>
  );
}



/*export function Reveal({ children }: {
  children: ReactNode;
}) {
  const ref = useRef<null | HTMLDivElement>(null);
  const [vis, setVis] = useState(() => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches));
  useEffect(() => {
    if (vis) return undefined;
    const el = ref.current;
    if (!el) { setVis(true); return undefined; }
    let done = false;
    const show = () => { if (!done) { done = true; setVis(true); cleanup(); } };
   
    let scroller = el.parentElement;
    while (scroller && scroller !== document.body) {
      const s = getComputedStyle(scroller);
      if (/(auto|scroll)/.test(s.overflowY)) break;
      scroller = scroller.parentElement;
    }
    const inView = () => {
      const r = el.getBoundingClientRect();
      const vh = (scroller && scroller !== document.body) ? scroller.getBoundingClientRect().bottom : (window.innerHeight || document.documentElement.clientHeight);
      return r.top < vh - 40 && r.bottom > 0;
    };
    const onScroll = () => { if (inView()) show(); };
    const tgt = (scroller && scroller !== document.body) ? scroller : window;
    tgt.addEventListener('scroll', onScroll, { passive: true });
    let o: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      try {
        o = new IntersectionObserver((es) => { if (es.some(e => e.isIntersecting)) show(); }, { root: (scroller && scroller !== document.body) ? scroller : null, threshold: 0.05 });
        o.observe(el);
      } catch (e) { o = null; }
    }
    const t0 = setTimeout(onScroll, 350);      
    const t1 = setTimeout(show, 6000);          
    function cleanup() { tgt.removeEventListener('scroll', onScroll); if (o) o.disconnect(); clearTimeout(t0); clearTimeout(t1); }
    return cleanup;
  }, [vis]);
  return <div ref={ref} style={{ opacity: vis ? 1 : 0, transform: vis ? 'none' : 'translateY(10px)', transition: 'opacity .55s ease, transform .55s cubic-bezier(.22,1,.36,1)' }}>{children}</div>;
}*/
export function Reveal({ children }: { children: ReactNode }) {
  const ref = useRef<null | HTMLDivElement>(null);

  /*const [vis, setVis] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  });*/
  const [vis, setVis] = useState(false)

  useEffect(() => {
    if (vis) return;
    const el = ref.current;
    if (!el) {
      setVis(true);
      return;
    }

    let done = false;
    const show = () => {
      if (!done) {
        done = true;
        setVis(true);
        cleanup();
      }
    };

    // Find custom scroll parent if any
    let scroller = el.parentElement;
    while (scroller && scroller !== document.body) {
      const s = getComputedStyle(scroller);
      if (/(auto|scroll)/.test(s.overflowY)) break;
      scroller = scroller.parentElement;
    }

    const tgt = (scroller && scroller !== document.body) ? scroller : window;

    // IntersectionObserver handles custom roots natively and efficiently
    let o: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      try {
        o = new IntersectionObserver(
          (es) => {
            if (es.some((e) => e.isIntersecting)) show();
          },
          {
            root: (scroller && scroller !== document.body) ? scroller : null,
            threshold: 0.05,
            rootMargin: '0px 0px -40px 0px', // Replaces manual offset calculation
          }
        );
        o.observe(el);
      } catch (e) {
        o = null;
      }
    }

    // Fallbacks
    const t0 = setTimeout(show, 350);
    const t1 = setTimeout(show, 6000);

    function cleanup() {
      if (o) o.disconnect();
      clearTimeout(t0);
      clearTimeout(t1);
    }

    return cleanup;
  }, []); // Run once on mount

  return (
    <div
      ref={ref}
      style={{
        opacity: vis ? 1 : 0,
        transform: vis ? 'none' : 'translateY(10px)',
        transition: 'opacity .55s ease, transform .55s cubic-bezier(.22,1,.36,1)',
      }}
    >
      {children}
    </div>
  );
}



export function useDraggableScroll<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  // 1. Wheel scroll handler
  const handleWheel = useCallback((e: WheelEvent<T>) => {
    if (e.deltaY !== 0 && ref.current) {
      ref.current.scrollLeft += e.deltaY;
    }
  }, []);

  // 2. Start drag on mouse down
  const handleMouseDown = useCallback((e: MouseEvent<T>) => {
    if (!ref.current) return;
    setIsDragging(true);
    setStartX(e.clientX - ref.current.offsetLeft);
    setScrollLeft(ref.current.scrollLeft);
  }, []);

  // 3. Global window listeners while dragging active
  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: any) => {
      if (!ref.current) return;
      e.preventDefault(); // Prevents selection while dragging globally
      const x = e.clientX - ref.current.offsetLeft;
      const walk = (x - startX) * 1.5; // Drag sensitivity
      ref.current.scrollLeft = scrollLeft - walk;
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    // Attach to window so drag continues outside the component
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, startX, scrollLeft]);

  return {
    ref,
    isDragging,
    events: {
      onWheel: handleWheel,
      onMouseDown: handleMouseDown,
    },
  };
}



export function Reviews({ eyebrow = 'Social proof', title = 'Real stories from real walks', showTrust = true, tourId }: {
  eyebrow?: string,
  title?: string,
  showTrust?: boolean,
  tourId?: string
}) {
  const D = WIT_DATA;
  /* On a product page show only THIS walk's reviews (+ brand-level generics) */
  // const list = tourId && D.reviewsFor ? D.reviewsFor(tourId) : D.REVIEWS;
  const list = D.REVIEWS;
  const byId: any = {};
  D.PLATFORMS.forEach(p => { byId[p.id] = p; });
  /* paginated wall — 4 at a time + "view more", with sort (owner feedback Aug 19:
     the full dump made product pages feel endless) */
  const PAGE = 4;
  const [sort, setSort] = useState('relevant');
  const [shown, setShown] = useState(PAGE);
  const when = (r: any) => { const t = Date.parse('1 ' + r.date); return isNaN(t) ? 0 : t; };
  const SORTS = [['relevant', 'Most relevant'], ['newest', 'Newest'], ['highest', 'Highest rated'], ['lowest', 'Lowest rated'], ['oldest', 'Oldest']];
  const sorted = useMemo(() => {
    const a = list.slice();
    if (sort === 'newest') a.sort((x, y) => when(y) - when(x));
    else if (sort === 'oldest') a.sort((x, y) => when(x) - when(y));
    else if (sort === 'highest') a.sort((x, y) => y.score - x.score || when(y) - when(x));
    else if (sort === 'lowest') a.sort((x, y) => x.score - y.score || when(y) - when(x));
    return a;
  }, [list, sort]);
  const visible = sorted.slice(0, shown);
  return (
    <section style={{
      paddingTop:
        // DZ ? 18 : 24 
        24
    }}>
      <SectionHead eyebrow={eyebrow} title={title} sub={`${
        // (D.PLATFORMS.reduce((s, p) => s + p.count, 0)).toLocaleString()
        688
        } independent reviews in one place — each with its source badge.`} />
      {showTrust && <PlatformStrip />}
      <div style={{ display: 'flex', gap: 7, overflowX: 'auto', scrollbarWidth: 'none', padding: '0 20px 12px' }} role="group" aria-label="Sort reviews">
        {SORTS.map(([id, label]) => {
          const on = sort === id;
          return (
            <button key={id} aria-pressed={on} onClick={() => {
              // setSort(id); setShown(PAGE); window.WIT_TRACK && window.WIT_TRACK('reviews_sort', { sort: id }); 
            }} style={{ flex: 'none', padding: '7px 13px', borderRadius: 'var(--radius-pill)', border: on ? '1.5px solid var(--wit-navy-600)' : '1px solid var(--color-border-strong)', background: on ? 'var(--wit-navy-50)' : 'var(--color-surface)', color: 'var(--wit-navy-800)', fontSize: 12.5, fontWeight: on ? 700 : 600, cursor: 'pointer', whiteSpace: 'nowrap' }}>{label}</button>
          );
        })}
      </div>
      {/* two-up grid under the platform cards — full-height cards, no clamping */}
      <div className="wit-reviews" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, padding: '0 20px' }}>
        {visible.map((r, i) => {
          // const p = byId[r.platform] || D.PLATFORMS[0];
          const p = D.PLATFORMS[0];
          return (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 13, boxShadow: 'var(--shadow-xs)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <Avatar name={r.name} size={"sm"} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--wit-navy-800)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.name}</div>
                  <RatingStars value={5} score={r.score} size={10} />
                </div>
              </div>
              <p style={{ fontSize: 12.5, lineHeight: 1.5, color: 'var(--color-text-muted)', margin: 0 }}>“{r.text}”</p>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, marginTop: 'auto', paddingTop: 9 }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: p.color, background: 'var(--wit-gray-50)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-pill)', padding: '2px 7px', whiteSpace: 'nowrap' }}>{p.name}</span>
                <span style={{ fontSize: 11, color: 'var(--color-text-subtle)', whiteSpace: 'nowrap' }}>{r.date}</span>
              </div>
            </div>
          );
        })}
      </div>
      {sorted.length > shown && (
        <div style={{ padding: '14px 20px 0' }}>
          <Button variant="secondary" size="md" fullWidth onClick={() => {
            // setShown(n => n + 6); window.WIT_TRACK && window.WIT_TRACK('reviews_more', { from: shown }); 
          }}>{`View more reviews (${sorted.length - shown})`}</Button>
        </div>
      )}
    </section>
  );
}



/* ---------- mixed-platform social proof ----------
   Proof aggregated across marketplaces: summary strip for both platforms,
   then one rail of reviews mixed between them, each tagged with its source. */
/* One aggregate header instead of per-platform cards (Elfsight-style):
   the wall below mixes every platform; each review keeps its source badge. */
function PlatformStrip() {
  const D = WIT_DATA;
  const total = D.PLATFORMS.reduce((s, p) => s + p.count, 0);
  return (
    <div style={{ margin: '0 20px 14px', background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: '14px 16px', boxShadow: 'var(--shadow-xs)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ fontSize: 34, fontWeight: 800, color: 'var(--wit-navy-800)', letterSpacing: '-0.02em', lineHeight: 1 }}>4.8</span>
        <span style={{ minWidth: 0 }}>
          <span style={{ display: 'block', color: 'var(--wit-yellow-500)', fontSize: 14, letterSpacing: 2 }}>★★★★★</span>
          <span style={{ display: 'block', fontSize: 12, color: 'var(--color-text-subtle)', marginTop: 2 }}>{
            // total.toLocaleString()
            3666
          } reviews · every platform, one wall</span>
        </span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 12 }}>
        {D.PLATFORMS.map(p => (
          <a key={p.id} href={p.url} target="_blank" rel="noopener" aria-label={p.name + ' profile — opens in a new tab'} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 10px', background: 'var(--wit-gray-50)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', textDecoration: 'none', cursor: 'pointer' }}>
            <span style={{ fontSize: 12, fontWeight: 800, color: p.color, flex: 1, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</span>
            <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--wit-navy-800)' }}>{p.score}</span>
            <span style={{ fontSize: 10.5, color: 'var(--color-text-subtle)' }}>({
              // p.count.toLocaleString()
              1130
            })</span>
          </a>
        ))}
      </div>
    </div>
  );
}




export function Guides({ city, eyebrow = 'Meet the locals', title, sub }: {
  city?: string,
  eyebrow?: string,
  title?: string,
  sub?: string
}) {
  const D = WIT_DATA;
  /* only guides who lead in THIS city — a city with none yet hides the section */
  const list = //city ? D.GUIDES.filter(g => g.city === city) : 
    D.GUIDES;
  if (!list.length) return null;
  return (
    <section style={{
      paddingTop:
        // DZ ? 18 : 24 
        24
    }}>
      <SectionHead eyebrow={eyebrow} title={title || `Meet your ${city} guides`} sub={sub} />
      <div className="wit-rail" style={railStyle} {...railProps('Local guides')}>
        {list.map((g, i) => (
          <div key={i} style={{ scrollSnapAlign: 'start', flex: 'none', width: 200, display: 'flex', flexDirection: 'column', background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 16, boxShadow: 'var(--shadow-xs)' }}>
            <Avatar name={g.name} size={"lg"} />
            <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--wit-navy-800)', margin: '10px 0 2px' }}>{g.name}</div>
            <div style={{ fontSize: 12.5, color: 'var(--wit-yellow-700)', fontWeight: 600, minHeight: '2.4em', lineHeight: 1.35 }}>{g.role}</div>
            <div style={{ height: 1, background: 'var(--color-border)', margin: '10px 0' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginTop: 'auto' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: 'var(--color-text-muted)' }}><Icon name="map-pin" size={13} color="var(--wit-navy-600)" />{g.tours}</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: 'var(--color-text-muted)' }}><Icon name="globe" size={13} color="var(--wit-navy-600)" />{g.languages}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/*function useSheetHistory(open:boolean, onClose:()=>void) {
    const ref = useRef(onClose);
    ref.current = onClose;
    useEffect(() => {
      if (!open) return undefined;
      return SHEET.openHist(() => { if (ref.current) ref.current(); });
    }, [open]);
  }*/


  /* Live cart state — one persistent store (cart.js) shared by every screen. */
  export function useCart() {
    /*const C = window.WIT_CART;
    const [items, setItems] = useState(() => (C ? C.all() : []));
    useEffect(() => (C ? C.subscribe(() => setItems(C.all())) : undefined), []);
    return { items, count: items.length };*/
    return { items: [], count: 0 };
  }




  export function PageShell({ title, icon, meta, onBack, right, children, bottom, scrollRef, onScroll, column = 'read', headerClass, bg = 'bg-white', padBottom }:{
    title: string;
    icon: React.ReactNode;
    meta?: string | null;
    onBack?: () => void;
    right?: React.ReactNode;
    children?: React.ReactNode;
    bottom: React.ReactNode;
    scrollRef?: React.RefObject<HTMLDivElement>;
    onScroll?: () => void;
    column: 'read' | 'wide';
    headerClass?: string;
    bg?: string;
    padBottom: number;
  }) {
    return (
      <div data-control-type="page-shell" className={cx('relative h-full overflow-hidden', bg)}>
        <div ref={scrollRef} data-scroll onScroll={onScroll} className="h-full overflow-y-auto overflow-x-hidden [scrollbar-width:none]" style={{ paddingBottom: padBottom }}>
          {(title || onBack) && (
            <div className={cx('sticky top-0 z-chrome bg-white/90 backdrop-blur-md border-b border-slate-200 lg:hidden', headerClass ? headerClass : '')} style={{ paddingTop: 'env(safe-area-inset-top)' }}>
              <div className="flex items-center gap-2.5 px-4 py-3">
                {onBack && <IconButton icon="chevron-left" label="Back" size="sm" variant="surface" onClick={onBack} />}
                {icon}
                <span className="text-[16px] font-extrabold text-navy-800">{title}</span>
                {meta && <span className="whitespace-nowrap text-[12.5px] font-semibold text-slate-600">{meta}</span>}
                {right && <span className="ml-auto flex items-center gap-2">{right}</span>}
              </div>
            </div>
          )}
          {title && (
            <Container size={column} className="hidden lg:block pt-8 pb-2">
              <h1 className="m-0 font-serif text-h1 font-bold text-navy-800 flex items-center gap-3">{icon}{title}{meta && <span className="font-sans text-[15px] font-semibold text-slate-600">{meta}</span>}</h1>
            </Container>
          )}
          <Container size={column} className="px-0 md:px-8 xl:px-10">{children}</Container>
        </div>
        {bottom && (
          <div className="absolute inset-x-0 bottom-0 z-bar border-t border-slate-200 bg-white/90 backdrop-blur-lg shadow-[0_-8px_24px_rgba(14,35,60,.08)]" style={{ padding: '12px 16px calc(12px + env(safe-area-inset-bottom))' }}>
            <Container size={column} className="px-0 md:px-0">{bottom}</Container>
          </div>
        )}
      </div>
    );
  }