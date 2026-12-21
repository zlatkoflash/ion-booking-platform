"use client";

import { Icon, IconButton, SuitcaseIcon } from "@/components-tailwind/icons";
import { BookingBar, BookingPanel, BookingSheet, BP, MediaCarousel, ProductGallery, useBP } from "@/components-tailwind/layout";
import { Badge, Button, RatingStars, Reviews, useCart, useDraggableScroll } from "@/components-tailwind/shared";
import { Tabs } from "@/components-tailwind/tabs";
import { Tag } from "@/components-tailwind/tag";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { WIT_DATA } from "@/utils/template-demo-data";
import { CSSProperties, ReactNode, Ref, RefObject, useEffect, useMemo, useRef, useState } from "react";
import { Fragment } from "react/jsx-runtime";
import { CupolinoAsk } from "../../help/help";
import { NeedHelp } from "@/components-tailwind/booking/need-help";
import { Footer } from "@/components-tailwind/footers/footer";
import { IFrontendAvailabilitySlot, IFrontendRate, IFrontendRateWithPrices, ITimeSlotForOption, ITourThumbnail } from "@/utils/interface-frontend";
import { SaveStateHeart } from "@/components/buttons/ButtonAddHeart";
import { setCartCount, setWishListCount } from "@/redux/auth/userStatsSlice";
import { resetTour, setLightbox, setTour, setTourByUser } from "@/redux/tour/tourSlice";
import { IBookingTypeDetails, EBookingTypeKind } from "@/utils/interface-database";
import { zconfig } from "@/config/config";
import { IBokunBookingRate, IBokunBookingStartTime } from "@/utils/interface-bokun";
import { updateUrlParam } from "@/utils/navigation";
import { IBookingParticipants, ICartBooking, IPanelSelectingTime, setPanelSelectingTime, setPopupAfterAddingActivityToCart } from "@/redux/booking/bookingSlice";
import { getPrice } from "@/redux/booking/bookingUtils";
import { AddActivityToCart, UpdateCartItem } from "@/utils/cart";
import { useLocale } from "next-intl";
import { useRouter } from "@/translations-engine/routing";
import { getBookingPrice, ProcessTheCartToReservedBooking } from "@/utils/booking-client";
import { setReserving30min } from "@/redux/booking/checkoutSlice";
import RouteMap from "./RouteMap";
import TitleBlock from "./parts/TitleBlock";
import MeetingPart from "./parts/MeetingPart";
import { isUserLoggedIn } from "@/utils/supabaseServer";
import { LoadTourByUser } from "@/utils/tour-server";
import { GetPriceByCurrency } from "@/utils/strings";
import { LoadSlots } from "@/utils/booking-server";

export function TDSection({ title, children, sref }: {
  title: string;
  children: ReactNode;
  sref?: Ref<HTMLDivElement>;
}) {
  return (
    <div ref={sref} style={{ padding: '22px 20px', borderTop: '8px solid var(--wit-gray-50)' }}>
      <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--wit-navy-800)', margin: '0 0 14px' }}>{title}</h3>
      {children}
    </div>
  );
}




function GuestRow({ label, sub, value, set, min }: {
  label: string;
  sub: string;
  value: number;
  set: (v: number) => void;
  min: number;
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0' }}>
      <div>
        <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--wit-navy-800)' }}>{label}</div>
        <div style={{ fontSize: 12.5, color: 'var(--color-text-subtle)' }}>{sub}</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <button aria-label={`Remove ${label}`} onClick={() => set(Math.max(min, value - 1))} disabled={value <= min} style={{ width: 36, height: 36, borderRadius: '50%', border: '1.5px solid var(--color-border-strong)', background: 'var(--color-surface)', color: 'var(--wit-navy-700)', cursor: value <= min ? 'not-allowed' : 'pointer', opacity: value <= min ? .4 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="minus" size={16} /></button>
        <span style={{ minWidth: 18, textAlign: 'center', fontSize: 16, fontWeight: 800, color: 'var(--wit-navy-800)' }}>{value}</span>
        <button aria-label={`Add ${label}`} onClick={() => set(value + 1)} style={{ width: 36, height: 36, borderRadius: '50%', border: '1.5px solid var(--wit-navy-600)', background: 'var(--wit-navy-600)', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="plus" size={16} /></button>
      </div>
    </div>
  );
}

/* Step label with optional right-side hint */
function StepLabel({ children, hint, sref, style }: {
  children: ReactNode;
  hint?: ReactNode;
  sref?: Ref<HTMLDivElement> | null;
  style?: CSSProperties;
}) {
  return (
    <div ref={sref} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, margin: '18px 0 10px', ...style }}>
      <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--color-text-subtle)' }}>{children}</span>
      {hint}
    </div>
  );
}

const addActivityToCartDetails = async (
  {
    payload
  }: {
    payload: {
      panelSelectingTime: IPanelSelectingTime;
      tour: ITourThumbnail;
      cart: ICartBooking;
      browserGuestId: string;
      locale: string;
    }
  }
) => {

  console.log("payload::::", payload);
  console.log("payload.tour::::", payload.tour);

  const details = await AddActivityToCart(payload.cart.cart_session_id, {
    startTimeId: payload.panelSelectingTime.selectedTime || 0,
    activityId: payload.tour.experience_id,
    tour_id: payload.tour.id_db,
    participantsCount: payload.panelSelectingTime.participants,
    date_start: payload.panelSelectingTime.date,
    rateId: payload.panelSelectingTime.selectedRateId || 0,
    booking_type: payload.panelSelectingTime.selectedType,
    // booking_type_details: panelSelectingTime.bookingTypes.find((bt:IBookingTypeDetails) => bt.id === panelSelectingTime.selectedType) as IBookingTypeDetails,
    browserGuestId: payload.browserGuestId || "",
    locale: payload.locale
  });
  return details;
}

/* ---------- availability sheet ----------
   Order matters: date → language (auto-detected, filters the options) →
   experience (each option carries its OWN departure times — VIP may run 10:30
   while the small group runs 09:30; selecting an option expands its strip) →
   guests. Every pick auto-advances one step, never jumps to the end. */
/* AvailabilityPicker — ONE picker, two homes: the mobile BookingSheet (open/
   onClose) and the desktop BookingPanel (`inline`). Footer = Book now (primary)
   + Add to cart (secondary); pay-later is supporting text only. `editing` =
   re-picking a cart line (single primary: update & return to cart). */
function AvailabilityPicker({
  // open = true, 
  // bookingTypes,
  // selectedType,
  // rates,
  // selectedRateId,
  // times,
  // inline = false, 
  tour, onClose, onConfirm,
  // editing, 
  className,
  // selectedDate,
  // selectedTime
}: {
  // open?: boolean;
  // inline?: boolean;
  tour: ITourThumbnail;
  onClose?: () => void;
  onConfirm?: (data: any, arg2: any) => void;
  // editing?: any;
  className?: string;
  // bookingTypes: IBookingTypeDetails[];
  // selectedType: string | null;
  // rates: IFrontendRate[];
  // selectedRateId: number | null;
  // times: IBokunBookingStartTime[];
  // selectedDate: string;
  // selectedTime: string | null;
}) {


  const panelSelectingTime = useAppSelector(state => state.booking.manageBooking.panelSelectingTime)
  const panelSelectingTimePrice = useAppSelector(getPrice);
  const editing = panelSelectingTime?.booking_id_for_editing && typeof panelSelectingTime.booking_id_for_editing === 'string' && panelSelectingTime.booking_id_for_editing !== "";
  const auth = useAppSelector(state => state.auth);
  const cartState = useAppSelector(state => state.booking.cart);
  const checkoutState = useAppSelector(state => state.checkout);
  const rateState = useAppSelector(state => state.controls.rate);
  const dispatch = useAppDispatch();
  const router = useRouter();

  const priceAdultsRate = GetPriceByCurrency({
    decimals: 2,
    priceEuros: panelSelectingTimePrice.price_adults,
    rate: rateState.selectedRate,
  });
  const priceChildren = GetPriceByCurrency({
    decimals: 2,
    priceEuros: panelSelectingTimePrice.price_children,
    rate: rateState.selectedRate,
  });

  const {
    ref: datesInlineRef,
    isDragging: datesInlineIsDragging,
    events: datesInlineEvents
  } = useDraggableScroll<HTMLDivElement>();

  const D = WIT_DATA;
  // const ALL_LANGS = D.ALL_LANGS || ['English', 'Italiano', 'Español', 'Français'];
  // const ALL_LANGS = ['English', 'Italiano', 'Español', 'Français'];
  const MAX_MONTHS = 15; // book up to 15 months ahead
  // const opts = D.optionsFor ? D.optionsFor(tour) : (tour.options || []);
  // const opts = (tour.options || [])
  /*const opts = [
    { id: 'small', name: 'Small group', note: 'Max 9 walkers', kind: 'pp', add: 0, langs: ['English', 'Italiano'] },
    { id: 'vip', name: 'Premium small group', note: 'Max 8 walkers · extra room to ask', kind: 'pp', add: 16, cap: 8, langs: ['English', 'Français'] },
    { id: 'private', name: 'Private group', note: 'Just your party · 2.5h · priced by party size', kind: 'flat', price: 350, tiers: [[8, 350], [15, 480]], langs: ['English', 'Italiano', 'Español', 'Français'] },
  ];*/
  // const cap = 15;
  // const opts = [{ id: 'default', name: cap && cap <= 15 ? 'Small group' : 'Group walk', note: cap ? 'Max ' + cap + ' walkers' : 'Group size varies', kind: 'pp', add: 0, langs: ['English', 'Italiano'] }];
  // const opts = bookingTypes;
  const panelRef = useRef<HTMLDivElement>(null);
  // useSheetHistory(!inline && open, onClose);
  const detectLang = () => {
    try {
      // const p = window.WIT_DATA.PREFS && window.WIT_DATA.PREFS.get().lang;
      const p = 'English';
      if (p) return p;
      const n = ((navigator.languages && navigator.languages[0]) || navigator.language || 'en').slice(0, 2).toLowerCase();
      return { it: 'Italiano', es: 'Español', fr: 'Français' }[n] || 'English';
    } catch (e) { return 'English'; }
  };
  const [month, setMonth] = useState(false);
  const [monthOff, setMonthOff] = useState(0);

  // console.log("panelSelectingTime.date:::::", panelSelectingTime.date);
  const chips = D.AVAILABILITY.nextDays(8);
  const today = D.AVAILABILITY.baseToday();
  const selectedDatedObj = new Date(`${panelSelectingTime.date} 00:00:00`);
  // Subtract the dates to get the difference in milliseconds, then convert to days
  // console.log("selectedDatedObj.getTime():::::", selectedDatedObj.getTime(), "today.getTime():::::", today.getTime(), `${panelSelectingTime.date} 00:00:00`);
  const diffInTime = Math.abs(selectedDatedObj.getTime() - today.getTime());
  const diffInDays = Math.ceil(diffInTime / (1000 * 60 * 60 * 24));
  // console.log("diffInDays::::", diffInDays, "diffInTime::::", diffInTime);

  const [dayIdx, setDayIdx] = useState(diffInDays);
  useEffect(() => {
    setDayIdx(diffInDays);
  }, [diffInDays]);
  const [lang, setLang] = useState(detectLang);
  // const [rateId, setRateId] = useState<number>(!isNaN(Number(selectedRateId)) ? Number(panelSelectingTime.selectedRateId) : panelSelectingTime.rates[0].id);
  // const [autoLang, setAutoLang] = useState(true);
  // const [optId, setOptId] = useState<string | null>(selectedType);
  // times[0].
  /*const [slotTime, setSlotTime] = useState<string | null>(
    times.find(t=>t.id === Number(selectedTime as number))?.minute as number || null
  );*/
  /*const [slotTime, setSlotTime] = useState<string | null>(() => {
    const selected = panelSelectingTime.times.find(t => t.id === Number(panelSelectingTime.selectedTime));
    if (!selected) return null;

    // Pad both hour and minute with a leading zero if they are single digits
    const formattedHour = String(selected.hour).padStart(2, '0');
    const formattedMinute = String(selected.minute).padStart(2, '0');

    return `${formattedHour}:${formattedMinute}`;
  });*/
  const slotTime = (() => {
    const selected = panelSelectingTime.times.find(t => t.id === Number(panelSelectingTime.selectedTime));
    if (!selected) return null;

    // Pad both hour and minute with a leading zero if they are single digits
    const formattedHour = String(selected.hour).padStart(2, '0');
    const formattedMinute = String(selected.minute).padStart(2, '0');

    return `${formattedHour}:${formattedMinute}`;
  })();
  // const [adults, setAdults] = useState(2);
  // const [kids, setKids] = useState(1);
  // const [infants, setInfants] = useState(0);
  const [lateOk, setLateOk] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);
  const optsRef = useRef<HTMLDivElement>(null);
  const guestsRef = useRef<HTMLDivElement>(null);


  const updateUrlParamFor = updateUrlParam();

  /*const party = useAppSelector(
    state=>state.booking.search_activities.filters.participantsCount
  );*/

  // const langOk = (o:any) => !o.langs || o.langs.indexOf(lang) !== -1;
  // const firstFor = (l:any) => panelSelectingTime.bookingTypes.filter((o:IBookingTypeDetails) => !o.langs || o.langs.indexOf(l) !== -1)[0] || null;

  const [inline, setInline] = useState(false);
  useEffect(() => {
    const checkWidth = () => {
      // 1024 matches Tailwind's 'lg' breakpoint
      setInline(window.innerWidth >= BP.lg);
    };

    // Set correct state immediately on client mount
    checkWidth();

    window.addEventListener('resize', checkWidth);
    return () => window.removeEventListener('resize', checkWidth);
  }, []);


  /* init on open (sheet) or on mount (inline desktop panel) */
  useEffect(() => {
    if (
      // open 
      panelSelectingTime.panelMobileOpened
      || inline) {
      const dl = detectLang();
      // setDayIdx(0); 
      // setSlotTime(null); 
      setMonth(false);
      setMonthOff(0);
      setLateOk(false);
      setLang(dl);
      // setAutoLang(true);
      // const first = firstFor(dl);
      // setOptId(first ? first.id : (opts[0] ? opts[0].id : null));
      // const p = window.WIT_STATE && window.WIT_STATE.party;
      // const p = party
      // if (p) { setAdults(p.adults || 2); setKids(p.children || 0); setInfants(p.infants || 0); }
    }
  }, [
    // open, 
    inline
  ]);

  const scrollToRef = (ref: any, off: number = 66) => setTimeout(() => {
    const c: any = bodyRef.current, el = ref.current;
    if (c && el) c.scrollTo({ top: Math.max(0, el.offsetTop - off), behavior: 'smooth' });
  }, 170);

  // const today = new Date("2026-11-14");
  // // console.log("today:::::", today);
  const selDate = D.AVAILABILITY.dateFor(dayIdx);
  const isToday = dayIdx === 0;
  const now = new Date();
  /*const minsTo = (time:any) => { const [h, m] = time.split(':').map(Number); 
    const t = new Date(selDate); 
    t.setHours(h, m, 0, 0); 
    return Math.round((t - now) / 60000); 
  };*/
  const minsTo = (time: string): number => {
    if (!time || typeof time !== 'string' || !time.includes(':')) return 0;

    const [h, m] = time.split(':').map(Number);

    // Clone base date to prevent mutating original reference
    const t = new Date(selDate);
    if (isNaN(t.getTime())) return 0;

    t.setHours(h, m, 0, 0);

    const nowMs = now instanceof Date ? now.getTime() : new Date(now).getTime();
    const targetMs = t.getTime();

    return Math.round((targetMs - nowMs) / 60000);
  };
  // Same-day honesty: departed slots are gone; slots leaving soon need an explicit reachability check.
  const withState = (arr: ITimeSlotForOption[]): ITimeSlotForOption[] => arr.map(s => {
    const mins = isToday ? minsTo(s.time) : Infinity;
    return {
      ...s,
      departed: isToday && mins <= 0,
      soon: isToday && mins > 0 && mins <= 120,
      mins
    };
  });
  /*const slotsOf = (o:any) => withState(
    D.AVAILABILITY.slotsForOption(tour.id, dayIdx, o.id)
  );*/
  const slotsOf = (o: IBookingTypeDetails) => withState(
    D.AVAILABILITY.slotsForOptionV2(
      panelSelectingTime.times,
      panelSelectingTime.availableTimes,
      // panelSelectingTime.rates.find((r:IFrontendRate) => r.id === panelSelectingTime.selectedRateId)!,
      panelSelectingTime.rate as IFrontendRate,
      tour.id, dayIdx, o.id
    )
  );
  // const opt = opts.find((o:any) => o.id === optId) || null;
  const opt = panelSelectingTime.bookingTypes.find((o: IBookingTypeDetails) => o.id === panelSelectingTime.selectedType) || null;
  const optSlots = opt ? slotsOf(opt) : [];
  const slot = slotTime != null ? (optSlots.find(s => s.time === slotTime) || null) : null;

  // const P = D.PRICING.unit(tour.price);
  // const P = '';
  /* Option-aware pricing: per-person options adjust the unit price; a private
     group is one flat price for the whole party (up to its cap). */
  const flat = !!(opt && opt.kind === 'flat');
  /* size-priced private groups: first tier whose max covers the party */
  const tierFor = (o: any, n: any) => { const ts = (o && o.tiers) || []; for (let i = 0; i < ts.length; i++) if (n <= ts[i][0]) return ts[i]; return ts.length ? ts[ts.length - 1] : null; };
  // const unitAdult = P.adult + (opt && opt.kind === 'pp' ? (opt.add || 0) : 0);
  // const unitAdult = 300;
  // const unitChild = Math.round(unitAdult * 50) / 100;
  // const guests = adults + kids; // infants join free, on laps or walking along
  const guests = panelSelectingTime.participants.adults + panelSelectingTime.participants.children;
  const lines: any[] = [];
  // let totalNum = 0;

  const bookingPrice = getBookingPrice({
    participants: panelSelectingTime.participants,
    bookingType: panelSelectingTime.selectedType,
    bookingTypes: panelSelectingTime.bookingTypes,
    rates: panelSelectingTime.rates,
    prices: panelSelectingTime.prices,
    rateId: panelSelectingTime.selectedRateId,
    timeId: panelSelectingTime.selectedTime,
  });

  if (flat) {
    //const fp = (tierFor(opt, Math.max(guests, 1)) || [0, opt.price])[1];
    lines.push({
      label: `Private group · party of ${guests}`,
      // amount: fp
      amount: bookingPrice.price
    });
    if (panelSelectingTime.participants.infants) lines.push({ label: panelSelectingTime.participants.infants + ' × Infant (under 3)', amount: 0, free: true });
    // totalNum = fp;
  } else {
    if (panelSelectingTime.participants.adults) lines.push({
      label: panelSelectingTime.participants.adults + ' × Adult (13+)',
      // amount: unitAdult * adults
      amount:
        panelSelectingTimePrice.price_adults
        * panelSelectingTime.participants.adults
    });
    if (panelSelectingTime.participants.children) lines.push({
      label: panelSelectingTime.participants.children + ' × Child (3–12)',
      // amount: unitChild * kids 
      amount: panelSelectingTimePrice.price_children * panelSelectingTime.participants.children
    });
    if (panelSelectingTime.participants.infants) lines.push({ label: panelSelectingTime.participants.infants + ' × Infant (under 3)', amount: 0, free: true });
    // totalNum = unitAdult * adults + unitChild * kids;
    // totalNum = panelSelectingTimePrice.price_adults * panelSelectingTime.participants.adults + panelSelectingTimePrice.price_children * panelSelectingTime.participants.children;
  }
  // const total = totalNum.toFixed(2);
  const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const partyLabel = `${panelSelectingTime.participants.adults} Adult${panelSelectingTime.participants.adults > 1 ? 's' : ''}${panelSelectingTime.participants.children ? `, ${panelSelectingTime.participants.children} Child${panelSelectingTime.participants.children > 1 ? 'ren' : ''}` : ''}${panelSelectingTime.participants.infants ? `, ${panelSelectingTime.participants.infants} Infant${panelSelectingTime.participants.infants > 1 ? 's' : ''}` : ''}`;
  const capMax = slot ? (flat ? (opt.tiers ? opt.tiers[opt.tiers.length - 1][0] : (opt.cap || 8)) : Math.min(slot.left || 0, (opt && opt.cap) || 999)) : 0;
  const canConfirm =
    !!(
      opt
      // && langOk(opt) 
      && slot
      && !slot.soldOut
      && !slot.departed
      && guests > 0
      && guests <= capMax
      && (!slot.soon || lateOk));
  const dateLabel = `${WD[selDate.getDay()]}, ${MO[selDate.getMonth()]} ${selDate.getDate()}`;


  const loadSlotsDo = async (
    payload: {
      date: string,
      tourSlug: string
    }
  ) => {

    const details = await LoadSlots({
      date: payload.date,
      tourSlug: payload.tourSlug
    });

    // console.log("details::::", details);

    dispatch(setPanelSelectingTime({
      bookingTypes: details.bookingTypes,
      availableTimes: details.availabilities,
      // date: "2026-12-10"
    }))

  }

  const pickDate = (i: number, dateStr: string) => {
    setDayIdx(i);
    // setSlotTime(null); 
    dispatch(setPanelSelectingTime({
      // selectedType: null,
      selectedTime: null,
      // selectedDate: dateStr
      date: dateStr
    }));
    setLateOk(false);
    scrollToRef(langRef);
    updateUrlParamFor(
      // "date", dateStr
      [{
        paramName: 'date',
        paramValue: dateStr
      }],
      ["time"],
      true
    )
    loadSlotsDo({
      date: dateStr,
      tourSlug: tour.id
    });
  };
  /*const pickLang = (l:string) => {
    setLang(l); 
    setAutoLang(false);
    if (opt && o_langOk(opt, l)) { 
    // keep option + slot
    } else {
      const first = firstFor(l);
      setOptId(first ? first.id : null); 
      setSlotTime(null); 
      setLateOk(false);
    }
    scrollToRef(optsRef);
  };*/
  // const o_langOk = (o:any, l:string) => !o.langs || o.langs.indexOf(l) !== -1;
  const pickOpt = (o: IBookingTypeDetails) => {
    // if (!langOk(o)) return; // language is removed from here, we are using the rates for the experiences.
    // if (o.id !== optId) { 
    if (o.id !== panelSelectingTime.selectedType) {
      // setOptId(o.id); 
      // setSlotTime(null); 
      dispatch(setPanelSelectingTime({
        selectedType: o.id,
        selectedTime: null
      }));
      setLateOk(false);
    }
  };
  const pickSlot = (s: ITimeSlotForOption) => {

    // // console.log("pickSlot::::", s);

    if (s.soldOut || s.departed) return;
    // setSlotTime(s.time);
    dispatch(setPanelSelectingTime({
      selectedTime: s.startTimeId
    }));
    setLateOk(false);
    if (!(isToday && s.soon)) {
      scrollToRef(guestsRef);
    }

    updateUrlParamFor(
      // "time", s.startTimeId
      [{
        paramName: 'time',
        paramValue: s.startTimeId
      }], [], true
    )
  };
  /*const confirm = (mode:string) => onConfirm?.({
    tourId: tour.id, title: tour.shortTitle || tour.title, image: tour.image,
    dateLabel, time: slot?.time, guests, party: partyLabel,
    counts: { adults:panelSelectingTime.participants.adults, children: panelSelectingTime.participants.children, infants: panelSelectingTime.participants.infants },
    option: opt ? opt.name : null, optionId: opt ? opt.id : null,
    lines, totalNum, total: '€' + total, lang, isToday, daysAhead: dayIdx, dateISO: selDate.toISOString(),
  }, mode);*/

  /* --- month grid for the calendar view (real months, up to 15 ahead) --- */
  const mDate = new Date(today.getFullYear(), today.getMonth() + monthOff, 1);
  // const mDate = new Date("2026-11-14")
  const mDays = new Date(mDate.getFullYear(), mDate.getMonth() + 1, 0).getDate();
  const mPad = (mDate.getDay() + 6) % 7; // Monday-first
  // const idxOf = (d:any) => Math.round((new Date(mDate.getFullYear(), mDate.getMonth(), d) - today) / 86400000);
  const idxOf = (d: any) => Math.round((new Date(mDate.getFullYear(), mDate.getMonth(), d).getTime() - today.getTime()) / 86400000);

  const slotLine = (s: any) => {
    if (s.departed) return { text: 'Departed', color: 'var(--color-text-subtle)' };
    if (s.soldOut) return { text: flat ? 'Booked' : 'Sold out', color: 'var(--color-text-subtle)' };
    if (s.tag === 'Likely to sell out') return { text: 'Likely to sell out', color: 'var(--wit-warning-text)' };
    if (!flat && s.left === 1) return { text: 'Last spot', color: 'var(--wit-warning-text)' };
    if (!flat && s.left <= 4) return { text: `Only ${s.left} left`, color: 'var(--wit-warning-text)' };
    if (s.tag) return { text: s.tag, color: s.tag === 'Golden hour' ? 'var(--wit-yellow-700)' : 'var(--wit-navy-500)' };
    return { text: 'Available', color: 'var(--wit-success-text)' };
  };

  const browserGuestId = useAppSelector((state) => state.auth.browser_user_id);
  const locale = useLocale();
  const cart = useAppSelector((state) => state.booking.cart);
  const [loadingAddingActivityOnCart, set_loadingAddingActivityOnCart] = useState(false);
  const [errorMessageWhileAddingActivityToCart, set_errorMessageWhileAddingActivityToCart] = useState<string | null>(null);


  const cartCount = useAppSelector((state) => state.userStats.cartCount);

  const addActivityToCart = async () => {
    set_loadingAddingActivityOnCart(true)
    set_errorMessageWhileAddingActivityToCart(null)

    const details = await addActivityToCartDetails({
      payload: {
        panelSelectingTime,
        tour,
        cart,
        browserGuestId: browserGuestId || "",
        locale
      }
    });

    console.log("details::::", details);

    if (details.ok) {
      dispatch(setPopupAfterAddingActivityToCart({
        open: true,
        lastItem: details.lastItem,
        pair: details.pair
        // cart: details.cart
      }));
      dispatch(setCartCount(
        // details.cart.items.length
        cartCount + 1
      ))
    }
    else {
      set_errorMessageWhileAddingActivityToCart(details.message || 'Failed to add activity to cart');
    }

    set_loadingAddingActivityOnCart(false)
  }

  // const { BookingSheet } = window.WIT_LAYOUT;
  // const pol = D.policyFor ? D.policyFor(tour) : { cancelHours: 24, payLater: true };
  const pol = { cancelHours: 24, payLater: true };
  const support = `Free cancellation up to ${pol.cancelHours}h before${pol.payLater !== false && !isToday ? ' · Reserve now, pay later at checkout' : ''}`;
  // const rateState = useAppSelector((state) => state.controls.rate);


  const [updatingCartItem, setUpdatingCartItem] = useState(false);
  const [updateCartItemError, setUpdateCartItemError] = useState<string | null>(null);

  const UpdateTheCartItemDo = async () => {
    setUpdatingCartItem(true)
    setUpdateCartItemError(null)
    const details = await UpdateCartItem(
      cart.cart_session_id,
      panelSelectingTime?.booking_id_for_editing || "",
      {
        startTimeId: panelSelectingTime.selectedTime || 0,
        participantsCount: panelSelectingTime.participants,
        date_start: panelSelectingTime.date,
        rateId: panelSelectingTime.selectedRateId || 0,
        booking_type: panelSelectingTime.selectedType,
        browserGuestId: browserGuestId || "",
        locale: locale
      }
    );

    if (details.ok === true) {
      router.push(`/cart`);
    }
    else {
      setUpdateCartItemError(
        // details.message || 
        'Failed to update cart item'
      );
      console.error("UpdateTheCartItemDo error:::", details.message);
    }

    setUpdatingCartItem(false)
  }

  const reserveTheCart30minDo = async () => {
    // TODO: Implement reservation logic
    dispatch(setReserving30min({
      loading: true,
      error: null
    }));

    const details = await ProcessTheCartToReservedBooking(
      {
        userAuth: auth.user,
        browserGuestId: auth.browser_user_id || "",
        cart_session_id: cartState.cart_session_id || "",
        locale: locale
      }
    );

    if (!details.ok) {
      dispatch(setReserving30min({
        error: details.message
      }));
      dispatch(setReserving30min({
        loading: false,
        // error: null
      }));
    }
    else {
      router.push(`/checkout?bid=${details.booking.id}`);
    }

  }

  const AddItemToCartAndProceedToCheckout = async () => {
    dispatch(setReserving30min({
      loading: true,
      error: null
    }));
    // const activityAddingDetails = await addActivityToCart();
    const details = await addActivityToCartDetails({
      payload: {
        panelSelectingTime,
        tour,
        cart,
        browserGuestId: browserGuestId || "",
        locale
      }
    });
    if (!details.ok) {
      dispatch(setReserving30min({
        error: details.message || 'Failed to add activity to cart',
        loading: false
      }));
    }
    else {
      const reserveTheCart30minDoResult = await reserveTheCart30minDo();
    }
  }

  const totalPriceRate = GetPriceByCurrency({
    // priceEuros: Number(total),
    // priceEuros: totalNum,
    priceEuros: bookingPrice.price,
    rate: rateState.selectedRate,
    decimals: 2
  });

  const footer = (
    <Fragment>
      <div className={`availability-picker-footer ${className}`} style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 10 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--wit-navy-800)', lineHeight: 1.35 }}>{partyLabel}{opt ? ` · ${opt.name}` : ''}</div>
          {slot && !slot.soldOut && !slot.departed && <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-subtle)', marginTop: 2 }}>{dateLabel} · {slot.time} · {
            // lang
            panelSelectingTime.rate ? panelSelectingTime.rate.title : "-"
          }</div>}
        </div>
        <div style={{ flex: 'none', fontSize: 18, fontWeight: 800, color: 'var(--wit-navy-800)' }}>{
          // D.CUR ? D.CUR.fmt(total) : '€' + total
          totalPriceRate.symbolAndPrice
        }</div>
      </div>
      {canConfirm ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Button
            data-button="book-now"
            variant="accent"
            size="lg"
            loading={updatingCartItem || checkoutState.reserving30min.loading}
            fullWidth rightIcon="arrow-right" onClick={() => {
              // confirm(editing ? 'edit' : 'checkout')
              // confirm(
              if (editing) {
                UpdateTheCartItemDo();
              }
              else {
                AddItemToCartAndProceedToCheckout()
              }
            }}>{
              editing
                ?
                'Update & return to cart'
                // : window.WIT_T('Book now')
                : 'Book now'
            }</Button>

          {updateCartItemError && (
            <div className="text-error" style={{ fontSize: 12, color: 'var(--color-danger)', marginTop: 4, textAlign: 'center' }}>
              {updateCartItemError}
            </div>
          )}
          {
            checkoutState.reserving30min.error && (
              <div className="text-error" style={{ fontSize: 12, color: 'var(--color-danger)', marginTop: 4, textAlign: 'center' }}>
                {checkoutState.reserving30min.error}
              </div>
            )
          }
          {!editing && <><Button
            variant="secondary"
            size="lg"
            loading={loadingAddingActivityOnCart || checkoutState.reserving30min.loading}
            fullWidth leftIcon="plus" onClick={() => {
              // confirm('cart')
              addActivityToCart()
            }}>{
              // window.WIT_T('Add to cart')
              'Add to cart'
            }</Button>
            {errorMessageWhileAddingActivityToCart && (
              <div className="text-error" style={{ fontSize: 12, color: 'var(--wit-error-text)', marginTop: 4, textAlign: 'center' }}>
                {errorMessageWhileAddingActivityToCart}
              </div>
            )}
          </>}
        </div>
      ) : (
        <Button
          className="button-submit-the-booking"
          variant="secondary"
          size="lg"
          fullWidth
          disabled
        >
          {slot && slot.soon && !lateOk ? 'Confirm you can make it' : 'Select a time to continue'}
        </Button>
      )}
      <div style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--color-text-subtle)', textAlign: 'center', marginTop: 8 }}>{support}</div>
    </Fragment>
  );
  const body = (
    <div ref={inline ? bodyRef : undefined} className={inline ? 'max-h-[calc(100dvh-340px)] overflow-y-auto overflow-x-hidden [scrollbar-width:thin]' : undefined}>
      {/* 1 · date — quick chips + full calendar up to 15 months out */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '4px 0 10px' }}>
        <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--color-text-subtle)' }}>1 · Choose a date</span>
        <button onClick={() => {

          setMonth(m => !m);
          // updateUrlParamFor("date", )

        }} style={{ background: 'none', border: 'none', padding: 0, fontSize: 12.5, fontWeight: 700, color: 'var(--wit-navy-600)', textDecoration: 'underline', cursor: 'pointer' }}>{month ? 'Quick dates' : 'Open calendar'}</button>
      </div>
      {month ? (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <button aria-label="Previous month" disabled={monthOff === 0} onClick={() => {
              setMonthOff(o => Math.max(0, o - 1))
            }} style={{ width: 32, height: 32, borderRadius: '50%', border: '1px solid var(--color-border-strong)', background: 'var(--color-surface)', cursor: monthOff === 0 ? 'not-allowed' : 'pointer', opacity: monthOff === 0 ? .35 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="chevron-left" size={16} color="var(--wit-navy-700)" /></button>
            <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--wit-navy-800)' }}>{D.AVAILABILITY.MONTH_FULL[mDate.getMonth()]} {mDate.getFullYear()}</div>
            <button aria-label="Next month" disabled={monthOff >= MAX_MONTHS} onClick={() => {
              setMonthOff(o => Math.min(MAX_MONTHS, o + 1))
            }} style={{ width: 32, height: 32, borderRadius: '50%', border: '1px solid var(--color-border-strong)', background: 'var(--color-surface)', cursor: monthOff >= MAX_MONTHS ? 'not-allowed' : 'pointer', opacity: monthOff >= MAX_MONTHS ? .35 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="chevron-right" size={16} color="var(--wit-navy-700)" /></button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, marginBottom: 4 }}>
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(w => <div key={w} style={{ textAlign: 'center', fontSize: 10.5, fontWeight: 700, color: 'var(--color-text-subtle)' }}>{w}</div>)}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
            {Array.from({ length: mPad }).map((_, p) => <span key={'p' + p} />)}
            {Array.from({ length: mDays }).map((_, di) => {
              const d = di + 1;
              const idx = idxOf(d);
              const past = idx < 0;
              const full = !past && D.AVAILABILITY.slotsFor(tour.id, idx).every(s => s.soldOut);
              const on = idx === dayIdx;
              const off = past || full;
              return (
                <button key={d} disabled={off} onClick={() => {
                  const monthFor = mDate.getMonth() + 1;
                  pickDate(idx, `${mDate.getFullYear()}-${monthFor < 10 ? `0${monthFor}` : monthFor}-${d}`)
                  // console.log("d:::::", d, monthOff, month, mDate);
                }} style={{ aspectRatio: '1', borderRadius: 'var(--radius-sm)', border: on ? '1.5px solid var(--wit-navy-600)' : '1px solid var(--color-border)', background: on ? 'var(--wit-navy-600)' : off ? 'var(--wit-gray-50)' : 'var(--color-surface)', color: on ? '#fff' : off ? 'var(--wit-gray-400)' : 'var(--wit-navy-800)', fontSize: 13, fontWeight: 700, cursor: off ? 'not-allowed' : 'pointer', textDecoration: full ? 'line-through' : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>
                  {d}
                </button>
              );
            })}
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--color-text-subtle)', marginTop: 8 }}>Planning ahead? You can book up to {MAX_MONTHS} months in advance.</div>
        </div>
      ) : (
        <div
          ref={datesInlineRef}
          {...datesInlineEvents}
          className="inline-dates-container" style={{
            cursor: datesInlineIsDragging ? 'grabbing' : 'grab',
            display: 'flex', gap: 9, overflowX: 'auto', paddingBottom: 4, scrollbarWidth: 'none', margin: '0 -20px', padding: '0 20px 4px'
          }}>
          {chips.map((d, i) => {
            const on = i === dayIdx;
            // console.log("d:::::", d, "i:::::", i, "dayIdx:::::", dayIdx);
            return (
              <button className="inline-dates" key={d.key} onClick={() => {
                pickDate(i, d.key)
                // // console.log("d:::::::", d);
              }} style={{
                // pointerEvents: datesInlineIsDragging ? 'none' : 'auto',
                flex: 'none', width: 60, padding: '10px 0', borderRadius: 'var(--radius-md)', border: on ? '1.5px solid var(--wit-navy-600)' : '1px solid var(--color-border)', background: on ? 'var(--wit-navy-600)' : 'var(--color-surface)', color: on ? '#fff' : 'var(--wit-navy-800)',
                cursor: 'pointer',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: 11, fontWeight: 600, opacity: .8 }}>{d.isToday ? 'Today' : d.weekday}</div>
                <div style={{ fontSize: 19, fontWeight: 800, lineHeight: 1.1, margin: '2px 0' }}>{d.day}</div>
                <div style={{ fontSize: 10.5, fontWeight: 600, opacity: .7 }}>{d.month}</div>
              </button>
            );
          })}
          <button onClick={() => setMonth(true)} style={{ flex: 'none', width: 60, padding: '10px 0', borderRadius: 'var(--radius-md)', border: '1px dashed var(--color-border-strong)', background: 'var(--wit-gray-50)', color: 'var(--wit-navy-600)', cursor: 'pointer', textAlign: 'center' }}>
            <Icon name="calendar" size={17} color="var(--wit-navy-600)" style={{ margin: '2px auto 3px' }} />
            <div style={{ fontSize: 10.5, fontWeight: 700, lineHeight: 1.2 }}>More<br />dates</div>
          </button>
        </div>
      )}

      {/* 2 · tour language — auto-detected, changeable; filters the experiences */}
      <StepLabel sref={langRef}
      /*hint={autoLang ? (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11.5, fontWeight: 600, color: 'var(--wit-navy-500)' }}>
          <Icon name="sparkles" size={12} color="var(--wit-yellow-600)" />Auto-detected from your device
        </span>
      ) : null}*/
      >2 · {
          // Walk language
        }Walk Rate Category</StepLabel>
      {
        // `panelSelectingTime.selectedRateId: ${panelSelectingTime.selectedRateId} ${JSON.stringify(panelSelectingTime.rates.find((r:any) => r.id === panelSelectingTime.selectedRateId))}`
      }
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {
          /**
           * Our tour has multiple rates, some of the tours have rates different languaget some have only different rates or one rate, so here we can't use language in this case. We use the rates, no language.
           * */
          // ALL_LANGS.map(l => {
          // zconfig.languages.map(l => {
          panelSelectingTime.rates.map(r => {
            // const on = l.code === lang;
            const on = r.id === panelSelectingTime.selectedRateId;
            // const nOpts = opts.filter((o:any) => o_langOk(o, l.code)).length;
            return (
              <button
                // key={l.code} 
                key={r.id}
                className={`lang-btn`}
                onClick={() => {
                  // pickLang(l.code)
                  // setRateId(r.id);
                  // console.log("rate clicked:::::::", r);
                  dispatch(setPanelSelectingTime({
                    selectedRateId: r.id
                  }));
                  updateUrlParamFor([
                    { paramName: 'rate', paramValue: r.id.toString() }
                  ],
                    [],
                    true);

                }} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '9px 15px', borderRadius: 'var(--radius-pill)', border: on ? '1.5px solid var(--wit-navy-600)' : '1px solid var(--color-border)', background: on ? 'var(--wit-navy-50)' : 'var(--color-surface)', color: 'var(--wit-navy-800)', fontSize: 13.5, fontWeight: on ? 700 : 600, cursor: 'pointer' }}>
                {on && <Icon name="check" size={14} color="var(--wit-navy-600)" />}
                {
                  // l.name
                  r.title
                }
                {
                  /*<span style={{ fontSize: 10.5, fontWeight: 700, color: on ? 'var(--wit-navy-500)' : 'var(--color-text-subtle)' }}>{nOpts}</span>*/
                }
              </button>
            );
          })}
      </div>
      {
        // <div style={{ fontSize: 11.5, color: 'var(--color-text-subtle)', marginTop: 7 }}>The number shows how many group options run in that language.</div>
      }

      {/* 3 · experience — options filtered by language; each expands its own departures */}
      <StepLabel sref={optsRef}>3 · Choose your group</StepLabel>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {
          // opts.map((o:any) => {
          panelSelectingTime.bookingTypes.map((o: IBookingTypeDetails) => {
            // const ok = langOk(o);
            const ok = true;
            // const on = ok && o.id === optId;
            const on = ok && o.id === panelSelectingTime.selectedType;
            // const on = true;
            const sl = ok ? slotsOf(o) : [];
            const openN = sl.filter(s => !s.soldOut && !s.departed).length;

            const PricePerPerson = o.kind === 'pp' ? (
              // P.adult
              (panelSelectingTimePrice.price_adults
                + (o.add || 0))
            ) : null;
            const ppWithRate = PricePerPerson ? GetPriceByCurrency({
              decimals: 2,
              priceEuros: PricePerPerson || 0,
              rate: rateState.selectedRate
            }) : null;

            const oPriceWithRate = GetPriceByCurrency({
              decimals: 2,
              priceEuros: o.price || 0,
              rate: rateState.selectedRate
            });
            // o.price

            return (
              <div data-control-type="booking-type" key={o.id} style={{ borderRadius: 'var(--radius-md)', border: on ? '1.5px solid var(--wit-navy-600)' : '1px solid var(--color-border-strong)', background: on ? 'var(--wit-navy-50)' : 'var(--color-surface)', opacity: ok ? 1 : .55, overflow: 'hidden', transition: 'border-color .15s, background .15s' }}>

                <button onClick={() => {

                  // console.log("pickOpt", o);
                  pickOpt(o);
                  updateUrlParamFor(
                    // "option", o.id.toString()
                    [{
                      paramName: 'option',
                      paramValue: o.id.toString()
                    }],
                    [],
                    true
                  );

                }}
                  disabled={!ok}
                  aria-expanded={on} style={{ display: 'flex', alignItems: 'center', gap: 10, textAlign: 'left', padding: '11px 13px', width: '100%', background: 'none', border: 'none', cursor: ok ? 'pointer' : 'not-allowed' }}>
                  <span style={{ width: 17, height: 17, flex: 'none', borderRadius: '50%', border: `2px solid ${on ? 'var(--wit-navy-600)' : 'var(--color-border-strong)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{on && <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--wit-navy-600)' }} />}</span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: 'block', fontSize: 14, fontWeight: 700, color: 'var(--wit-navy-800)' }}>{o.name}</span>
                    <span style={{ display: 'block', fontSize: 11.5, color: ok ? 'var(--color-text-subtle)' : 'var(--wit-warning-text)' }}>{ok ? `${o.note} · ${openN} time${openN !== 1 ? 's' : ''} on ${dateLabel.split(', ')[1]}` : `Not offered in ${lang} — pick another language`}</span>
                  </span>
                  <span style={{ flex: 'none', fontSize: 13.5, fontWeight: 800, color: 'var(--wit-navy-800)' }}>{ppWithRate == null && o.tiers ? 'From ' : ''}{
                    // D.CUR ? D.CUR.fmt(pp != null ? pp : o.price, 0) :
                    (
                      ppWithRate !== null ? ppWithRate.symbolAndPrice : oPriceWithRate.symbolAndPrice
                    )

                  }<span style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--color-text-subtle)' }}> {ppWithRate != null ? 'pp' : '· group'}</span></span>
                </button>
                {/* the option's own departure strip — expands when selected */}
                <div style={{ maxHeight: on ? 320 : 0, overflow: 'hidden', transition: 'max-height .32s cubic-bezier(.22,1,.36,1)' }}>
                  <div style={{ padding: '2px 13px 13px' }}>
                    <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '.05em', textTransform: 'uppercase', color: 'var(--color-text-subtle)', margin: '4px 0 8px' }}>Departures · {dateLabel}</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      {sl.map(s => {
                        const sOn = on && slotTime === s.time;
                        const off = s.soldOut || s.departed;
                        // // console.log("s:::::", s);
                        const line = slotLine(s);
                        return (
                          <button
                            className="button-slot"
                            key={s.time}
                            disabled={off}
                            onClick={() => {
                              pickSlot(s)


                            }} style={{ textAlign: 'left', padding: '10px 12px', borderRadius: 'var(--radius-md)', cursor: off ? 'not-allowed' : 'pointer', border: sOn ? '1.5px solid var(--wit-navy-600)' : `1px solid ${off ? 'var(--color-border)' : 'var(--color-border-strong)'}`, background: sOn ? 'var(--wit-navy-600)' : 'var(--color-surface)', opacity: off ? .55 : 1 }}>
                            <div style={{ fontSize: 15.5, fontWeight: 800, color: sOn ? '#fff' : 'var(--wit-navy-800)' }}>{s.time}</div>
                            <div style={{ fontSize: 11.5, fontWeight: 700, marginTop: 2, color: sOn ? 'rgba(255,255,255,.85)' : line.color }}>{line.text}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
      </div>
      {slot && slot.soon && !slot.departed && !slot.soldOut && (
        <div style={{ marginTop: 10, padding: '12px 14px', background: 'var(--wit-warning-bg)', border: '1px solid var(--wit-yellow-200)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
            <Icon name="clock" size={16} color="var(--wit-warning)" style={{ flex: 'none', marginTop: 1 }} />
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--wit-navy-800)' }}>This walk departs in {slot.mins < 60 ? `${slot.mins} min` : `${Math.floor(slot.mins / 60)}h ${slot.mins % 60}m`} — can you reach the meeting point in time?</span>
          </div>
          <label style={{ display: 'flex', gap: 9, alignItems: 'center', marginTop: 10, cursor: 'pointer' }}>
            <input type="checkbox" checked={lateOk} onChange={e => setLateOk(e.target.checked)} style={{ width: 18, height: 18, accentColor: 'var(--wit-navy-600)' }} />
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--wit-navy-800)' }}>Yes — I can be at Piazza del Duomo by {slot.time}</span>
          </label>
        </div>
      )}

      {/* 4 · guests — per-type price lives here, and only here */}
      <div ref={guestsRef} style={{ fontSize: 12, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--color-text-subtle)', margin: '20px 0 2px' }}>4 · Who's coming</div>
      <div style={{ borderTop: '1px solid var(--color-border)', marginTop: 8 }}>
        <GuestRow label="Adults" sub={flat ? 'Age 13+' : `Age 13+ · ${
          /*D.CUR ? 
          // D.CUR.fmt2(unitAdult)
          D.CUR.fmt2(panelSelectingTimePrice.price_adults) 
          : 
          '€' 
          + 
          // unitAdult.toFixed(2)
          panelSelectingTimePrice.price_adults.toFixed(2)*/
          priceAdultsRate.symbolAndPrice
          } each`} value={panelSelectingTime.participants.adults} set={(c: number) => {
            // console.log("c::::", c);
            dispatch(setPanelSelectingTime({
              participantsAdults: c
            }))
            updateUrlParamFor([{
              paramName: 'cadults',
              paramValue: c
            }], [], true)
          }} min={1} />
        <div style={{ borderTop: '1px solid var(--color-border)' }} />
        <GuestRow label="Children" sub={flat ? 'Age 3–12' : `Age 3–12 · ${
          /*D.CUR 
          ? 
          // D.CUR.fmt2(unitChild) 
          D.CUR.fmt2(panelSelectingTimePrice.price_children)
          : 
          '€' 
          + 
          // unitChild.toFixed(2)
          panelSelectingTimePrice.price_children.toFixed(2)*/
          priceChildren.symbolAndPrice
          } each · ${Math.round((1 - panelSelectingTimePrice.price_children / (panelSelectingTimePrice.price_adults !== 0 ? panelSelectingTimePrice.price_adults : 1)) * 100)}% off`} value={panelSelectingTime.participants.children} set={(c: number) => {
            dispatch(setPanelSelectingTime({
              participantsChildren: c
            }))
            updateUrlParamFor([{
              paramName: 'cchildren',
              paramValue: c
            }], [], true)
          }} min={0} />
        <div style={{ borderTop: '1px solid var(--color-border)' }} />
        <GuestRow label="Infants" sub="Under 3 · free"
          value={panelSelectingTime.participants.infants}
          set={(c: number) => {
            dispatch(setPanelSelectingTime({
              participantsInfants: c
            }))

            updateUrlParamFor([{
              paramName: 'cinfants',
              paramValue: c
            }], [], true)
          }}
          min={0} />
      </div>
      {slot && !slot.soldOut && guests > capMax && (
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 10, padding: '10px 12px', background: 'var(--wit-warning-bg)', borderRadius: 'var(--radius-md)' }}>
          <Icon name="users" size={16} color="var(--wit-warning)" />
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--wit-navy-800)' }}>{flat ? `Private walks are booked online for parties up to ${capMax} — for a larger group, contact us and we’ll arrange it privately.` : (opt && opt.cap && guests > opt.cap) ? `${opt.name} hosts up to ${opt.cap} guests — pick Small group or reduce your party.` : `Only ${slot.left} spot${slot.left > 1 ? 's' : ''} left at ${slot.time} — reduce your group or pick another time.`}</span>
        </div>
      )}
      {isToday && slot && !slot.soldOut && !slot.departed && (
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 10, padding: '10px 12px', background: 'var(--wit-gray-50)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
          <Icon name="clock" size={15} color="var(--wit-navy-600)" style={{ flex: 'none' }} />
          <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--color-text-muted)' }}>This walk starts today, so the booking is non-refundable once confirmed.</span>
        </div>
      )}
    </div>
  );
  if (inline) return <Fragment>{body}<div className="mt-2 border-t border-slate-200 pt-3">{footer}</div></Fragment>;
  return (
    <BookingSheet
      // open={open}
      open={panelSelectingTime.panelMobileOpened}
      // open={true} 
      onClose={() => {
        dispatch(setPanelSelectingTime({ panelMobileOpened: false }))
      }} title={editing ? 'Change date, time & guests' : 'Date, time & guests'} sub="Pick a date and language, choose your group and departure time." sheetRef={panelRef} bodyRef={bodyRef} footer={footer}>{body}</BookingSheet>
  );
}

/* ---------- added-to-cart popup ----------
   Confirms the add, pairs one complementary walk (no discount — none approved),
   and "Continue shopping" returns to the destination results — the traveller
   has already charted this product. */
function AddedSheet({
  // booking, cartCount, hadBooking, pair,
  onClose,
  onCheckout,
  onCart,
  onPair,
  onContinue,
}: {
  // booking: any;
  // cartCount: number;
  // hadBooking: boolean;
  // pair: any;
  onClose: () => void;
  onCheckout: () => void;
  onCart: () => void;
  onPair: (pair: any) => void;
  onContinue: () => void;
}) {
  // useSheetHistory(!!booking, onClose);
  const popupAfterAddingActivityToCart = useAppSelector(
    (state) => state.booking.manageBooking.popupAfterAddingActivityToCart
  );

  const lastAddedItem = popupAfterAddingActivityToCart.lastItem;
  const pair = popupAfterAddingActivityToCart.pair;

  const userStats = useAppSelector((state) => state.userStats);
  const dispatch = useAppDispatch();
  const auth = useAppSelector((state) => state.auth);
  const checkoutState = useAppSelector((state) => state.checkout);
  const locale = useLocale();
  const cartState = useAppSelector((state) => state.booking.cart);
  const D = WIT_DATA;
  const router = useRouter();
  const rateState = useAppSelector((state) => state.controls.rate);

  const priceLastAddedItem = GetPriceByCurrency({
    priceEuros: lastAddedItem?.price.total || 0,
    // rate: D.RATES.EUR,
    rate: rateState.selectedRate,
    decimals: 2,
  });
  const pricePair = GetPriceByCurrency({
    priceEuros: pair?.price ? Number(pair.price) : 0,
    // rate: D.RATES.EUR,
    rate: rateState.selectedRate,
    decimals: 2,
  });

  // if (!booking) return null;
  if (
    !popupAfterAddingActivityToCart.open ||
    !lastAddedItem
    // || !popupAfterAddingActivityToCart.cart || !popupAfterAddingActivityToCart.cart.lastItem
  ) {
    return null;
  }

  /*const reserveTheCart30minDo = async () => {
    // TODO: Implement reservation logic
    dispatch(
      setReserving30min({
        loading: true,
        error: null,
      })
    );

    const details = await ProcessTheCartToReservedBooking({
      userAuth: auth.user,
      browserGuestId: auth.browser_user_id || "",
      cart_session_id: cartState.cart_session_id || "",
      locale: locale,
    });

    if (!details.ok) {
      dispatch(
        setReserving30min({
          error: details.message,
        })
      );
      dispatch(
        setReserving30min({
          loading: false,
          // error: null
        })
      );
    } else {
      router.push(`/checkout?bid=${details.booking.id}`);
    }
  };*/

  const promo =
    userStats.cartCount > 1
      ? "All your walks are in one order — one checkout, one confirmation."
      : "Add another walk to this order and pay for both in one checkout.";
  const pairPrice = pair
    ? Number(String(pair.price).replace(/[^0-9.]/g, "")) || 0
    : 0;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 96,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <div
        onClick={onClose}
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(10,37,71,.5)",
          backdropFilter: "blur(3px)",
          WebkitBackdropFilter: "blur(3px)",
        }}
      />
      <div
        role="dialog"
        aria-label="Added to your cart"
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 340,
          background: "var(--color-surface)",
          borderRadius: "var(--radius-xl)",
          boxShadow: "var(--shadow-xl)",
          padding: "18px 18px 14px",
          animation: "wit-screen .28s cubic-bezier(.22,1,.36,1)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            marginBottom: 12,
          }}
        >
          <span
            style={{
              width: 34,
              height: 34,
              flex: "none",
              borderRadius: "50%",
              background: "var(--wit-success-bg)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon
              name="check-circle"
              size={19}
              color="var(--wit-success)"
              strokeWidth={2.4}
            />
          </span>
          <span
            style={{
              fontSize: 17,
              fontWeight: 800,
              color: "var(--wit-navy-800)",
            }}
          >
            Added to your cart
          </span>
        </div>

        <div
          style={{
            display: "flex",
            gap: 11,
            alignItems: "center",
            padding: 10,
            background: "var(--wit-gray-50)",
            border: "1px solid var(--color-border)",
            borderRadius: "var(--radius-md)",
          }}
        >
          <img
            src={
              // booking.image
              lastAddedItem.booking.photo.thumbnail
            }
            alt=""
            style={{
              width: 48,
              height: 48,
              borderRadius: 10,
              objectFit: "cover",
              flex: "none",
            }}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: "var(--wit-navy-800)",
                lineHeight: 1.3,
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              {
                // booking.title
                lastAddedItem.title
              }
            </div>
            <div
              style={{
                fontSize: 11.5,
                color: "var(--color-text-subtle)",
                marginTop: 2,
              }}
            >
              {
                // booking.dateLabel
                lastAddedItem.booking.dateLabel
              }{" "}
              ·{" "}
              {
                // booking.time
                lastAddedItem.booking.time
              }{" "}
              ·{" "}
              {
                // booking.party
                lastAddedItem.booking.party
              }
            </div>
          </div>
          <div
            style={{
              fontSize: 13.5,
              fontWeight: 800,
              color: "var(--wit-navy-800)",
              flex: "none",
            }}
          >
            {
              // booking.total
              // `€${lastAddedItem.price.total.toFixed(2)}`
              priceLastAddedItem.symbolAndPrice
            }
          </div>
        </div>

        {/* pair-well-with — one curated complement */}
        {pair ? (
          <div
            style={{
              marginTop: 10,
              background: "var(--wit-yellow-50)",
              border: "1px solid var(--wit-yellow-200)",
              borderRadius: "var(--radius-md)",
              padding: "10px 11px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: 10.5,
                fontWeight: 800,
                letterSpacing: ".06em",
                textTransform: "uppercase",
                color: "var(--wit-yellow-700)",
              }}
            >
              <Icon name="sparkles" size={12} color="var(--wit-yellow-600)" />
              Pairs well with
            </div>
            <div
              onClick={() => onPair && onPair(pair)}
              style={{
                display: "flex",
                gap: 10,
                alignItems: "center",
                marginTop: 8,
                cursor: "pointer",
              }}
            >
              <img
                src={pair.image}
                alt=""
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 9,
                  objectFit: "cover",
                  flex: "none",
                }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: 12.5,
                    fontWeight: 700,
                    color: "var(--wit-navy-800)",
                    lineHeight: 1.3,
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {pair.shortTitle || pair.title}
                </div>
                <div style={{ fontSize: 11.5, marginTop: 2 }}>
                  <span
                    style={{ fontWeight: 800, color: "var(--wit-navy-800)" }}
                  >
                    {
                      // window.WIT_DATA.CUR.fmt2(pairPrice)
                      // D.CUR.fmt2(pairPrice)
                      priceLastAddedItem.symbolAndPrice
                    }
                  </span>
                  <span style={{ color: "var(--color-text-subtle)" }}> pp</span>
                </div>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={() => onPair && onPair(pair)}
              >
                Pair it
              </Button>
            </div>
          </div>
        ) : (
          <div
            style={{
              display: "flex",
              gap: 8,
              alignItems: "flex-start",
              marginTop: 10,
              padding: "9px 11px",
              background: "var(--wit-yellow-50)",
              border: "1px solid var(--wit-yellow-200)",
              borderRadius: "var(--radius-md)",
            }}
          >
            <Icon
              name="sparkles"
              size={14}
              color="var(--wit-yellow-600)"
              style={{ flex: "none", marginTop: 1 }}
            />
            <span
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: "var(--wit-navy-800)",
                lineHeight: 1.4,
              }}
            >
              {promo}
            </span>
          </div>
        )}

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
            marginTop: 12,
          }}
        >
          <Button
            variant="accent"
            size="lg"
            fullWidth
            rightIcon="arrow-right"
            loading={checkoutState.reserving30min.loading}
            onClick={() => {
              // reserveTheCart30minDo();
              onCheckout()
            }}
          >
            Proceed to checkout
          </Button>
          {checkoutState.reserving30min.error && (
            <div
              style={{
                color: "var(--wit-red-600)",
                fontSize: 12,
                marginTop: 4,
              }}
            >
              {checkoutState.reserving30min.error}
            </div>
          )}

          <Button
            variant="secondary"
            disabled={checkoutState.reserving30min.loading}
            size="lg"
            fullWidth
            onClick={onContinue || onClose}
          >
            Continue shopping
          </Button>
        </div>

        <button
          disabled={checkoutState.reserving30min.loading}
          onClick={() => {
            router.push(`/cart`);
          }}
          style={{
            display: "block",
            margin: "10px auto 0",
            background: "none",
            border: "none",
            padding: 0,
            fontSize: 12.5,
            fontWeight: 700,
            color: "var(--wit-navy-600)",
            textDecoration: "underline",
            cursor: "pointer",
          }}
        >
          View cart ({userStats.cartCount})
        </button>
      </div>
    </div>
  );
}

/* ---------- fullscreen photo gallery ----------
   Opened by tapping the hero media or the photo-count pill. Swipe (or arrow
   keys / wheel) to browse, thumbnails jump, Esc · X · tapping the dark area
   (or the system back gesture) closes. */
function GalleryLightbox({ photos, start, title, onClose }: {
  photos: string[];
  start: number;
  title: string;
  onClose: () => void;
}) {
  const clamp = (n: number) => Math.max(0, Math.min(photos.length - 1, n));
  const [i, setI] = useState(() => clamp(start || 0));
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbsRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const wheelAt = useRef(0);
  // useSheetHistory(true, onClose);
  const go = (d: number) => { const c = trackRef.current; if (c) c.scrollTo({ left: clamp(i + d) * c.clientWidth, behavior: 'smooth' }); };
  const goRef = useRef(go); goRef.current = go;
  useEffect(() => {
    const c = trackRef.current;
    if (c) c.scrollLeft = clamp(start || 0) * c.clientWidth;
    if (closeRef.current) closeRef.current.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') goRef.current(1);
      else if (e.key === 'ArrowLeft') goRef.current(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => {
    /* trackpad/mouse-wheel browsing — non-passive so the page behind never scrolls */
    const el = trackRef.current; if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const now = Date.now();
      if (Math.abs(d) < 16 || now - wheelAt.current < 340) return;
      wheelAt.current = now;
      goRef.current(d > 0 ? 1 : -1);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);
  useEffect(() => {
    const c = thumbsRef.current; if (!c) return;
    const th = c.children[i] as HTMLElement;
    if (!th) return;
    c.scrollTo({ left: Math.max(0, th.offsetLeft - c.clientWidth / 2 + 23), behavior: 'smooth' });
  }, [i]);
  const onScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const c = e.currentTarget; if (!c.clientWidth) return;
    const n = clamp(Math.round(c.scrollLeft / c.clientWidth));
    if (n !== i) setI(n);
  };
  const navBtn: any = { position: 'absolute', top: '50%', transform: 'translateY(-50%)', width: 38, height: 38, borderRadius: '50%', border: '1px solid rgba(255,255,255,.22)', background: 'rgba(10,37,71,.45)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: 0 };
  return (
    <div
      role="dialog"
      className="gallery-light-box"
      aria-modal="true" aria-label={`${title} — photos`} onClick={onClose} style={{ position: 'absolute', inset: 0, zIndex: 320, background: 'rgba(6,16,31,.96)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', display: 'flex', flexDirection: 'column', animation: 'wit-screen .24s ease' }}>
      <div onClick={(e) => e.stopPropagation()} style={{ flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 'calc(env(safe-area-inset-top) + 10px) 14px 8px' }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,.92)', letterSpacing: '.02em', fontVariantNumeric: 'tabular-nums' }}>{i + 1} / {photos.length}</span>
        <button ref={closeRef} aria-label="Close gallery" onClick={onClose} style={{ width: 40, height: 40, borderRadius: '50%', border: '1px solid rgba(255,255,255,.25)', background: 'rgba(255,255,255,.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: 0 }}>
          <Icon name="x" size={20} color="#fff" />
        </button>
      </div>
      <div style={{ flex: 1, position: 'relative', minHeight: 0 }}>
        <div ref={trackRef} onScroll={onScroll} style={{ position: 'absolute', inset: 0, display: 'flex', overflowX: 'auto', overflowY: 'hidden', scrollSnapType: 'x mandatory', scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch', touchAction: 'pan-x pinch-zoom', overscrollBehavior: 'contain' }}>
          {photos.map((src, j) => (
            <div key={j} style={{ flex: 'none', width: '100%', height: '100%', scrollSnapAlign: 'start', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '4px 0' }}>
              <img src={src} alt={`${title} — photo ${j + 1} of ${photos.length}`} onClick={(e) => e.stopPropagation()} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', display: 'block' }} />
            </div>
          ))}
        </div>
        {photos.length > 1 && i > 0 && (
          <button
            aria-label="Previous photo"
            onClick={(e) => { e.stopPropagation(); go(-1); }}
            style={{ ...navBtn, left: 10 }}>
            <Icon name="chevron-left" size={20} color="#fff" />
          </button>
        )}
        {photos.length > 1 && i < photos.length - 1 && (
          <button aria-label="Next photo" onClick={(e) => { e.stopPropagation(); go(1); }} style={{ ...navBtn, right: 10 }}><Icon name="chevron-right" size={20} color="#fff" /></button>
        )}
      </div>
      <div ref={thumbsRef} onClick={(e) => e.stopPropagation()} style={{ flex: 'none', display: 'flex', gap: 8, padding: '12px 14px calc(env(safe-area-inset-bottom) + 14px)', overflowX: 'auto', scrollbarWidth: 'none' }}>
        {photos.map((src, j) => (
          <button key={j} aria-label={`Photo ${j + 1}`} aria-current={j === i ? 'true' : undefined} onClick={() => { const c = trackRef.current; if (c) c.scrollTo({ left: j * c.clientWidth, behavior: 'smooth' }); }} style={{ flex: 'none', width: 46, height: 46, borderRadius: 10, padding: 0, overflow: 'hidden', border: j === i ? '2px solid var(--wit-yellow-500)' : '2px solid rgba(255,255,255,.18)', opacity: j === i ? 1 : .55, cursor: 'pointer', background: 'none', transition: 'opacity .2s, border-color .2s' }}>
            <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          </button>
        ))}
      </div>
    </div>
  );
}


function TourDetail({
  tour,
  // bookingTypes,
  // selectedType,
  // rates,
  // selectedRateId,
  // times,
  // selectedTime,
  // selectedDate,
  onBack, onBook, onHelp, openAvail, onCart, onCheckoutCart, onExplore, onPairTour, editUid }: {
    tour: ITourThumbnail;
    // bookingTypes: IBookingTypeDetails[];
    // selectedType: string | null;
    // rates: IFrontendRate[],
    // selectedRateId: number | null,
    // times: IBokunBookingStartTime[],
    onBack: () => void;
    onBook: () => void;
    onHelp: () => void;
    openAvail: boolean;
    onCart: () => void;
    onCheckoutCart: () => void;
    onExplore: () => void;
    onPairTour: () => void;
    editUid: string;
    // selectedDate: string;
    // selectedTime: string | null;
  }) {

  const statsApp = useAppSelector(state => state.userStats)
  const statsTour = useAppSelector(state => state.tour)
  const userStats = useAppSelector(state => state.userStats)
  const auth = useAppSelector(state => state.auth)
  const reserving30min = useAppSelector(state => state.checkout.reserving30min);
  // const tour = useAppSelector(state=>state.tour.tour) as ITourThumbnail;
  const tourByUser = useAppSelector(state => state.tour.tourByUser);

  const cart = useAppSelector((state) => state.booking.cart);
  const browserGuestId = useAppSelector((state) => state.auth.browser_user_id);

  const panelSelectingTime = useAppSelector((state) => state.booking.manageBooking.panelSelectingTime);

  const locale = useLocale();

  const dispatch = useAppDispatch()
  const router = useRouter()
  // statsApp.

  const D = WIT_DATA;
  // const { useBP, ProductGallery, BookingPanel, BookingBar } = window.WIT_LAYOUT;
  // const bp = useBP();
  // const t = tour || D.TOURS[0];
  const t = tour;
  // // console.log("Tour:::::", t);
  const [tab, setTab] = useState('about');
  // const W = window.WIT_WISH;
  // const [saved, setSaved] = useState(() => !!(W && W.has(t.id)));
  const [saved, setSaved] = useState<boolean>(
    // tour.wished
    false
  );
  useEffect(() => {
    // console.log("tourByUser::::", tourByUser);
    if (tourByUser !== null) {
      setSaved(tourByUser.wished);
    }
  }, [tourByUser]);
  // useEffect(() => (W ? W.subscribe(() => setSaved(W.has(t.id))) : undefined), [t.id]);
  // const [avail, setAvail] = useState(!!openAvail);
  /* next departure for the sticky bar — same slot engine as the booking sheet */
  const nextAvail = useMemo(() => {
    try {
      const days = D.AVAILABILITY.nextDays(8);
      const now = new Date();
      for (let i = 0; i < days.length; i++) {
        const s = (D.AVAILABILITY.slotsFor(t.id, i) || []).find(x => {
          if (x.soldOut) return false;
          if (i > 0) return true;
          const hm = x.time.split(':'); const dt = new Date(); dt.setHours(+hm[0], +hm[1], 0, 0);
          return dt > now;
        });
        if (s) return (i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : days[i].weekday + ' ' + days[i].day) + ' ' + s.time;
      }
    } catch (e) { }
    return null;
  }, [t.id]);
  // const NeedHelp = window.NeedHelp;
  const scRef = useRef(null);
  const reviewsRef = useRef(null);
  /* cart affordance + fly-to-suitcase animation */
  const cartBtnRef = useRef(null);
  const { count: cartCount } = useCart();
  const [fly, setFly] = useState<any>(null);
  const [bump, setBump] = useState(false);
  // const [added, setAdded] = useState(null);
  const [gIdx, setGIdx] = useState(0);
  const [gTotal, setGTotal] = useState(0);
  // const [lb, setLb] = useState<any>(null);
  /* the same 7-photo set the carousel shows (shared helper) — feeds the fullscreen gallery */
  // const lbPhotos = (window.WIT_UI && window.WIT_UI.tourPhotos) ? window.WIT_UI.tourPhotos(t) : [t.image].filter(Boolean);
  // const lbPhotos = [D.PHOTOS.gDuomoTrees, D.PHOTOS.gBottega]
  const lbPhotos = tour.gallery || [];
  /* hero slide order is photo · video · photo · fomo · photos — map a slide to its photo */
  const photoFromSlide = (s: number) => (s <= 1 ? 0 : s === 2 ? 1 : s === 3 ? 2 : Math.min(s - 1, lbPhotos.length - 1));
  const openGallery = (pi: number) => {
    // window.WIT_TRACK && window.WIT_TRACK('gallery_open', { tour: t.title, photo: (pi || 0) + 1 }); setLb({ i: pi || 0 }); 
    dispatch(setLightbox({ i: pi || 0 }));
  };
  /* every language this walk is offered in — across all its ticket options */
  const langsAll = useMemo(() => {
    // const out:any = []; (D.optionsFor ? D.optionsFor(t) : []).forEach(o => (o.langs || []).forEach(l => { if (out.indexOf(l) < 0) out.push(l); })); return out.length ? out : ['English']; 
    return ['English'];
  }, [t]);

  /**
   * The bokun activity is giving array of categories, so we need to check if the category is in the array it will be this label, so if Ion ask different maybe we will get the data from the database
   */
  // // console.log("t.category:::::", t.category);
  // const guideKind = 'Local history guides';

  const hadBooking = useMemo(() => {
    // try { return !!(window.WIT_CART && window.WIT_CART.hadRecentBooking()); } catch (e) { return false; } 
    return false;
  }, []);
  const goReviews = () => {
    /*window.WIT_TRACK && window.WIT_TRACK('reviews_jump', { tour: t.title });
    const c = scRef.current, el = reviewsRef.current;
    if (c && el) c.scrollTo({ top: el.offsetTop - 48, behavior: 'smooth' });*/
  };
  const secRefs = { about: useRef<HTMLDivElement>(null), route: useRef<HTMLDivElement>(null), incl: useRef<HTMLDivElement>(null), meet: useRef<HTMLDivElement>(null) };
  const goTab = (id: string) => {
    /**/
    setTab(id);
    const elRef = secRefs[id as keyof typeof secRefs];
    const el = elRef.current;
    const c = scRef.current;
    // el = secRefs[id] && (secRefs as any)[id].current;
    if (c && el) (c as any).scrollTo({ top: el.offsetTop - 56 });
  };
  const onScroll = (e: any) => {
    /*const y = e.currentTarget.scrollTop + 72;
    let cur = 'about';
    ['about', 'route', 'incl', 'meet'].forEach(id => { const el = secRefs[id].current; if (el && el.offsetTop <= y) cur = id; });
    setTab(cur);*/
  };
  /* Detail copy comes from the tour itself — DETAIL_DEFAULTS only carries
     brand-level facts true for every walk, never another walk's specifics. */
  // const DF = D.DETAIL_DEFAULTS || {};
  // const DF = {};
  // const included = t.included || DF.included || [];
  // t.
  const included: string[] = t.included || [];
  // const notIncluded = t.notIncluded || DF.notIncluded || [];
  const notIncluded: string[] = t.notIncluded || [];
  const route = t.route || null;
  // console.log("route::::", route);
  // const meeting = t.meeting || DF.meeting || {};
  const meeting: any = t.meeting;
  // const policyNote = D.policyFor ? D.policyFor(t).policyNote : null;
  // const policyNote = null;
  // const priceStr = D.CUR ? D.CUR.fmt(t.price, 0) : '€' + t.price;
  // const priceStr = '€' + t.price;
  const rateState = useAppSelector(state => state.controls.rate);
  const priceByRate = GetPriceByCurrency({
    decimals: 2,
    priceEuros: Number(t.price),
    rate: rateState.selectedRate
  });
  const priceStr = priceByRate.symbolAndPrice;
  // const cancelHrs = (D.policyFor ? D.policyFor(t) : { cancelHours: 24 }).cancelHours;
  const cancelHrs = 24;
  // const editing = 

  const picker = <AvailabilityPicker
    // open={avail} 
    // bookingTypes={bookingTypes}
    // selectedType={selectedType}
    // rates={rates}
    // selectedRateId={selectedRateId}
    // times={times}
    // selectedDate={selectedDate}
    // selectedTime={selectedTime}
    // inline={bp.desktop} 
    // editing={!!editUid} 
    tour={t}
    onClose={() => {
      // window.WIT_TRACK && window.WIT_TRACK('availability_close', { tour: t.title }); setAvail(false); 
    }} onConfirm={() => {
      // handleConfirm
    }} />;



  const reserveTheCart30minDo = async () => {
    // TODO: Implement reservation logic
    dispatch(setReserving30min({
      loading: true,
      error: null
    }));

    const details = await ProcessTheCartToReservedBooking(
      {
        userAuth: auth.user,
        browserGuestId: auth.browser_user_id || "",
        cart_session_id: cart.cart_session_id || "",
        locale: locale
      }
    );

    if (!details.ok) {
      dispatch(setReserving30min({
        error: details.message
      }));
      dispatch(setReserving30min({
        loading: false,
        // error: null
      }));
    }
    else {
      router.push(`/checkout?bid=${details.booking.id}`);
    }

  }


  const AddItemToCartAndProceedToCheckout = async () => {
    dispatch(setReserving30min({
      loading: true,
      error: null
    }));
    // const activityAddingDetails = await addActivityToCart();
    const details = await addActivityToCartDetails({
      payload: {
        panelSelectingTime,
        tour,
        cart,
        browserGuestId: browserGuestId || "",
        locale
      }
    });
    if (!details.ok) {
      dispatch(setReserving30min({
        error: details.message || 'Failed to add activity to cart',
        loading: false
      }));
    }
    else {
      const reserveTheCart30minDoResult = await reserveTheCart30minDo();
    }
  }



  return (
    <div style={{ height: '100%', position: 'relative', overflow: 'hidden', background: 'var(--color-bg)' }}>
      <div data-scroll ref={scRef} onScroll={onScroll} className="pb-[calc(104px+env(safe-area-inset-bottom))] lg:pb-0" style={{ height: '100%', position: 'relative', overflowY: 'auto', overflowX: 'hidden', background: 'var(--color-bg)', scrollbarWidth: 'none' }}>
        <div className="lg:mx-auto lg:max-w-wide lg:px-10 lg:pt-5 2xl:max-w-wide-2xl">
          {/* desktop toolbar — breadcrumb back + save + cart (mobile uses the glass buttons over the photo) */}
          <div className="mb-4 hidden items-center justify-between lg:flex">
            <button onClick={onBack} className="inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 text-[13.5px] font-bold text-navy-600 hover:underline"><Icon name="chevron-left" size={16} color="var(--wit-navy-600)" />Back</button>
            <div className="flex gap-2">

              <Button
                data-type="button-saving-cart-heart"
                variant="secondary"
                size="sm" leftIcon="heart"
                type="button"
                onClick={() => {
                  // (W ? W.toggle(t.id) : setSaved(s => !s))
                  setSaved(!saved);

                  const newCount = statsApp.wishListCount + (saved ? -1 : 1);
                  dispatch(setWishListCount(newCount));

                  SaveStateHeart({
                    like_type: "heart",
                    subject_id: t.id_db,
                    target_type: "experience"
                  })

                }}>{saved ? 'Saved' : 'Save'}
              </Button>

              {
                // cartCount > 0 && 
                userStats.cartCount > 0 &&
                <Button variant="secondary" size="sm" onClick={onCart}>{`Cart · ${userStats.cartCount}`}</Button>
              }

            </div>
          </div>
          {/* gallery — mobile: swipeable carousel (photo → teaser video → photo → live-demand photo → more) · lg: 1 + 4 tile grid */}
          <ProductGallery photos={lbPhotos} title={t.shortTitle || t.title} onOpen={openGallery} overlay={t.badge && <div className="pointer-events-none absolute left-4 top-4"><Badge tone={t.badge.tone || 'onImage'} icon={t.badge.icon} style={(t.badge.tone || 'onImage') === 'onImage' ? { background: 'rgba(255,255,255,.78)', backdropFilter: 'saturate(160%) blur(10px)', WebkitBackdropFilter: 'saturate(160%) blur(10px)' } : undefined}>{t.badge.label}</Badge></div>}>
            <MediaCarousel tour={t} hero onIndex={(i, n) => { setGIdx(i); if (n && n !== gTotal) setGTotal(n); }} onOpen={openGallery} />
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 92, background: 'linear-gradient(180deg, rgba(10,37,71,.35) 0%, rgba(0,0,0,0) 100%)', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', top: 'calc(env(safe-area-inset-top) + 12px)', left: 14, right: 14, display: 'flex', justifyContent: 'space-between' }}>
              <IconButton icon="chevron-left" label="Back" variant="glass" onClick={onBack} />
              <div style={{ display: 'flex', gap: 8 }}>
                <IconButton icon="heart" label="Save" variant={
                  // saved ? 'accent' : 'glass'
                  "glass"
                } active={saved} onClick={() => {
                  // (W ? W.toggle(t.id) : setSaved(s => !s))
                }} />
                <span ref={cartBtnRef} style={{ position: 'relative', display: 'inline-flex' }}>
                  <button aria-label={`Cart, ${cartCount} item${cartCount !== 1 ? 's' : ''}`} onClick={onCart} style={{ width: 40, height: 40, borderRadius: '50%', border: '1px solid rgba(255,255,255,.55)', background: 'rgba(255,255,255,.88)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: 0, transform: bump ? 'scale(1.22)' : 'none', transition: 'transform .3s cubic-bezier(.34,1.56,.64,1)' }}>
                    <SuitcaseIcon size={19} />
                  </button>
                  {cartCount > 0 && (
                    <span aria-hidden="true" style={{ position: 'absolute', top: -3, right: -3, minWidth: 17, height: 17, padding: '0 4px', borderRadius: 9, background: 'var(--wit-yellow-500)', color: 'var(--wit-navy-800)', fontSize: 10.5, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 1px 4px rgba(10,37,71,.25)', boxSizing: 'border-box' }}>{cartCount}</span>
                  )}
                </span>
              </div>
            </div>
            {t.badge && (
              <div style={{ position: 'absolute', bottom: 26, left: 14, display: 'flex', gap: 8, pointerEvents: 'none', opacity: gIdx === 0 ? 1 : 0, transform: gIdx === 0 ? 'none' : 'translateY(4px)', transition: 'opacity .22s, transform .22s' }}>
                <Badge tone={t.badge.tone || 'onImage'} icon={t.badge.icon} style={(t.badge.tone || 'onImage') === 'onImage' ? { background: 'rgba(255,255,255,.78)', backdropFilter: 'saturate(160%) blur(10px)', WebkitBackdropFilter: 'saturate(160%) blur(10px)' } : undefined}>{t.badge.label}</Badge>
              </div>
            )}
            {/* photo counter — opens the fullscreen gallery (hidden on the live-demand slide so nothing overlaps) */}
            {gIdx !== 3 && (
              <button aria-label={`View all ${lbPhotos.length} photos`} onClick={() => openGallery(photoFromSlide(gIdx))} style={{ position: 'absolute', right: 14, bottom: 24, display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 11px', borderRadius: 'var(--radius-pill)', border: '1px solid rgba(255,255,255,.32)', background: 'rgba(10,37,71,.5)', color: '#fff', fontSize: 12, fontWeight: 700, backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)', cursor: 'pointer', fontVariantNumeric: 'tabular-nums' }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 3h6v6"></path><path d="M9 21H3v-6"></path><path d="M21 3l-7 7"></path><path d="M3 21l7-7"></path></svg>
                {Math.min(gIdx + 1, gTotal || 8)}/{gTotal || 8}
              </button>
            )}
          </ProductGallery>

          <div data-heading-details="true" className="lg:grid lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-10 xl:grid-cols-[minmax(0,1fr)_440px] xl:gap-14">
            <div className="min-w-0">
              {/* title block */}
              {
              }
              <TitleBlock t={t} />

              {/* tabs */}
              <div style={{ position: 'sticky', top: 0, zIndex: 40, background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)', padding: '10px 20px 0' }}>
                <Tabs value={tab} onChange={goTab} tabs={[{ id: 'about', label: 'Overview' }, { id: 'route', label: 'Walk Route' }, { id: 'incl', label: "What's Included" }, { id: 'meet', label: 'Meeting Point' }]} />
              </div>

              <TDSection title="About this walk" sref={secRefs.about}>
                <p style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--color-text-muted)', margin: 0 }}>
                  {t.description ? t.description + ' ' : ''}Led by a local expert who unravels the stories behind every corner, this small-group walk blends the must-see landmarks with the details most visitors miss — at a relaxed pace, with plenty of time for photos, questions and discoveries along the way.
                </p>
              </TDSection>

              {(
                t.goodToKnow
                // || t.ticketing === 'day-before' || t.ticketing === 'guide'
              ) && (
                  <TDSection title="Good to know">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
                      {(t.goodToKnow || []).concat(
                        // t.ticketing === 'day-before' ? 
                        ['Venue tickets are timed and named — we email them the day before your walk']
                        // : t.ticketing === 'guide' ? ['Your guide brings any entry tickets on the day — nothing to print or download'] 
                        // : []
                      ).map((x: string, i: number) => (
                        <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                          <Icon name="check-circle" size={17} color="var(--wit-navy-400)" style={{ marginTop: 1, flex: 'none' }} />
                          <span style={{ fontSize: 14, color: 'var(--color-text-muted)', lineHeight: 1.45 }}>{x}</span>
                        </div>
                      ))}
                    </div>
                  </TDSection>
                )}

              {
                // window.CupolinoAsk && <div style={{ padding: '0 20px', marginTop: 18 }}><window.CupolinoAsk tour={t} /></div>
              }
              <div style={{ padding: '0 20px', marginTop: 18 }}>
                <CupolinoAsk tour={t} />
              </div>

              {route && (
                <TDSection title="Walk route" sref={secRefs.route}>
                  <div style={{ fontSize: 13, color: 'var(--color-text-subtle)', margin: '-6px 0 14px' }}>In visit order — your guide sets a relaxed pace between stops.</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                    {route.map((r, i: number) => (
                      <div key={r.n} style={{ display: 'flex', gap: 12, position: 'relative', paddingBottom: i < route.length - 1 ? 18 : 0 }}>
                        {i < route.length - 1 && <span aria-hidden="true" style={{ position: 'absolute', left: 11.5, top: 26, bottom: 2, width: 1.5, background: 'var(--wit-yellow-200)' }} />}
                        <span style={{ width: 24, height: 24, flex: 'none', borderRadius: '50%', background: 'var(--wit-yellow-500)', color: 'var(--wit-navy-800)', fontSize: 12, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>{
                          i + 1
                        }</span>
                        <div><div style={{ fontSize: 14.5, fontWeight: 700, color: 'var(--wit-navy-800)', display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>{r.name}{r.top && <span style={{ fontSize: 9.5, fontWeight: 800, letterSpacing: '.05em', textTransform: 'uppercase', color: 'var(--wit-yellow-700)', background: 'var(--wit-yellow-50)', border: '1px solid var(--wit-yellow-200)', borderRadius: 'var(--radius-pill)', padding: '2px 7px', flex: 'none' }}>Don't miss</span>}</div>

                          <div style={{ fontSize: 13.5, lineHeight: 1.5, color: 'var(--color-text-muted)', margin: '2px 0 0' }}>
                            <span dangerouslySetInnerHTML={{ __html: r.d || '' }} />
                          </div>

                        </div>
                      </div>
                    ))}
                  </div>
                  {route.some((r: any) => r.geo) && <RouteMap route={route} photo={
                    meeting?.photo
                  } />}
                </TDSection>
              )}

              <TDSection title="What's included" sref={secRefs.incl}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
                  {included.map((x, i) => (
                    <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                      <Icon name="check-circle" size={18} color="var(--wit-success)" style={{ marginTop: 1, flex: 'none' }} />
                      <span style={{ fontSize: 14.5, color: 'var(--color-text)' }}>{x}</span>
                    </div>
                  ))}
                  {notIncluded.map((x, i) => (
                    <div key={'n' + i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                      <Icon name="minus" size={18} color="var(--wit-gray-400)" style={{ marginTop: 1, flex: 'none' }} />
                      <span style={{ fontSize: 14.5, color: 'var(--color-text-subtle)' }}>{x}</span>
                    </div>
                  ))}
                </div>
              </TDSection>

              {
                /* <TDSection title="Meeting & pickup" sref={secRefs.meet}>
                  <div style={{ display: 'flex', gap: 12 }}>
                    <span style={{ width: 36, height: 36, flex: 'none', borderRadius: '50%', background: 'var(--wit-yellow-500)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="map-pin" size={18} color="var(--wit-navy-800)" /></span>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--color-text-subtle)' }}>Meeting point</div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--wit-navy-800)', margin: '2px 0' }}>{meeting.name}</div>
                      <p style={{ fontSize: 13.5, color: 'var(--color-text-muted)', margin: '0 0 8px' }}>{meeting.address}</p>
                      <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--wit-navy-800)', margin: '0 0 12px', display: 'flex', gap: 7, alignItems: 'flex-start' }}><Icon name="clock" size={15} color="var(--wit-yellow-600)" style={{ flex: 'none', marginTop: 1 }} />{meeting.note}</p>
                      {meeting.photo && <img src={meeting.photo} alt={'Meeting point — ' + (meeting.name || '')} style={{ width: '100%', maxWidth: 340, height: 130, borderRadius: 'var(--radius-md)', objectFit: 'cover', display: 'block', margin: '0 0 12px' }} />}
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <Button variant="secondary" size="sm">Copy address</Button>
                        <Button variant="secondary" size="sm" rightIcon="map-pin">Open in Maps</Button>
                      </div>
                    </div>
                  </div>
                </TDSection>*/
              }
              <MeetingPart tour={t} sref={secRefs.meet || null} />

              {/* full reviews — after all the practical info, before help */}
              <div ref={reviewsRef}>
                {
                  // window.WIT_UI && window.WIT_UI.Reviews && <window.WIT_UI.Reviews eyebrow="Reviews" title="What travellers say about this walk" tourId={t.id} />
                }
                <Reviews tourId={t.id} />
              </div>

              {
                // NeedHelp && <NeedHelp title="Questions about this walk?" blurb="Dates, group size, accessibility, the perfect walk for you — ask a local before you book. We reply in minutes." />
              }
              <NeedHelp title="Questions about this walk?" />
            </div>
            {/*bp.desktop && (
        <div className="pt-5 ">
          <BookingPanel 

            price={priceStr} priceSuffix={
            // window.WIT_T('pp')
            'pp'
            } nextAvail={
              // nextAvail
              'Next: 2025-10-25'
              } policyNote={
                // policyNote
                'policy note'
                } rating={<RatingStars value={5} score={t.rating ? t.rating.score : 4.9} count={t.rating ? t.rating.count : 324} size={13} />}>{picker}</BookingPanel>
        </div>
      )*/}
            <div className="pt-5 show-only-on-desktop">
              <BookingPanel

                price={priceStr}
                priceSuffix={
                  // window.WIT_T('pp')
                  'pp'
                } nextAvail={
                  // nextAvail
                  'Tomorrow 09:00'
                } policyNote={
                  // policyNote
                  'Free cancellation up to 24 hours before the tour starts. After that, the tour is non-refundable.'
                } rating={<RatingStars value={5} score={t.rating ? t.rating.score : 4.9} count={t.rating ? t.rating.count : 324} size={13} />}>{picker}</BookingPanel>
            </div>
          </div>
        </div>
        {
          // window.WIT_Footer && <window.WIT_Footer pad={110} />
          <Footer pad={110} logoSrc="/logo.png" />
        }

      </div>
      {/* mobile sticky booking bar — ONE primary action; pay-later is supporting text. The policyNote slot renders above the price row when a venue-driven exception applies (empty on standard-policy walks) */}
      <BookingBar
        loading={reserving30min.loading}
        errorMessage={reserving30min.error}
        price={priceStr}
        priceSuffix={
          // window.WIT_T('pp')
          'pp'
        }
        policyNote={
          // policyNote
          "policy note"
        }
        label={
          // window.WIT_T('Book now')
          'Book now'
        } onBook={() => {
          // window.WIT_TRACK && window.WIT_TRACK('availability_open', { src: 'bar', tour: t.title }); setAvail(true); 
          // AddItemToCartAndProceedToCheckout()
          dispatch(setPanelSelectingTime({ panelMobileOpened: true }))
        }}
        sub={nextAvail ? <span style={{ color: 'var(--wit-success-text)', fontWeight: 700 }}>Next: {nextAvail}</span> : `Free cancellation up to ${cancelHrs}h before`}
        support={`Free ${cancelHrs}h cancellation · Reserve now, pay later at checkout`} />
      {
        // !bp.desktop && picker
        <div className="show-only-on-mobile">
          {picker}
        </div>
      }
      {/* fly-to-suitcase */}
      {fly && (
        <img src={fly.img} alt="" aria-hidden="true" style={{
          position: 'fixed', zIndex: 300, width: 68, height: 68, borderRadius: 16, objectFit: 'cover',
          boxShadow: 'var(--shadow-lg)', border: '2px solid #fff', pointerEvents: 'none',
          left: fly.from.x, top: fly.from.y,
          transform: fly.go ? `translate(${fly.to.x - fly.from.x}px, ${fly.to.y - fly.from.y}px) scale(.32)` : 'translate(0, 0) scale(1)',
          opacity: fly.go ? .9 : 1,
          transition: 'transform .66s cubic-bezier(.32,.72,.35,1.02), opacity .66s ease',
        }} />
      )}
      <AddedSheet

        // booking={added} cartCount={cartCount} hadBooking={hadBooking} pair={pairTour}

        onClose={() => {
          // setAdded(null)
          dispatch(setPopupAfterAddingActivityToCart({ open: false }))
          router.push(`/experiences-search`)
        }}
        onCheckout={() => {
          // setAdded(null); 
          // (onCheckoutCart || onBook)(window.WIT_CART ? window.WIT_CART.all() : [added]); 
          // dispatch(setPopupAfterAddingActivityToCart({ open: false }))
          // router.push(`/checkout`)
          // reserveTheCart30minDo()
          reserveTheCart30minDo().then(() => {
            // router.push(`/checkout`)
            dispatch(setPopupAfterAddingActivityToCart({ open: false }))
          });
        }}
        onCart={() => {
          // setAdded(null); 
          // onCart && onCart(); 
          router.push(`/cart`)
          dispatch(setPopupAfterAddingActivityToCart({ open: false }))
        }}
        onPair={(pair: ITourThumbnail) => {
          // window.WIT_TRACK && window.WIT_TRACK('pair_open', { from: t.title, to: x.title }); setAdded(null); (onPairTour || (() => {}))(x); 
          dispatch(setPopupAfterAddingActivityToCart({ open: false }))
          router.push(`/tour/${pair.id}`)
        }}
        onContinue={() => {
          // window.WIT_TRACK && window.WIT_TRACK('continue_shopping', { from: t.title }); setAdded(null); onExplore ? onExplore(t.city || 'Florence') : null; 
          dispatch(setPopupAfterAddingActivityToCart({ open: false }))
          router.push(`/experiences-search`)
        }} />
      {statsTour.lightBox && <GalleryLightbox photos={lbPhotos} start={statsTour.lightBox.i} title={t.shortTitle || t.title} onClose={() => {
        dispatch(setLightbox(null));
      }} />}
    </div>
  );
}


export default function TourDetailWrap({ tour,
  // bookingTypes, 
  rates, times, selectedRateId, selectedType, selectedDate, selectedTime, prices, participants,
  // availabilities, 
  booking_id_for_editing }: {
    tour: ITourThumbnail;
    // bookingTypes: IBookingTypeDetails[];
    rates: IFrontendRate[];
    times: IBokunBookingStartTime[];
    selectedRateId: number | null;
    selectedType: EBookingTypeKind;
    selectedDate: string;
    selectedTime: number | null;
    prices: IFrontendRateWithPrices[];
    participants: IBookingParticipants;
    // availabilities: IFrontendAvailabilitySlot[];
    booking_id_for_editing: string | null;
  }) {


  const dispatch = useAppDispatch();
  const router = useRouter();
  const tourState = useAppSelector(state => state.tour.tour);

  useEffect(() => {

    return () => {
      dispatch(resetTour());
    }

  }, [tour, dispatch]);

  // const refInitialized = useRef(false);
  const [refInitialized, setrefInitialized] = useState(false)

  useEffect(() => {
    // if (refInitialized) return;
    setrefInitialized(true)
    dispatch(setPanelSelectingTime({
      selectedType: selectedType,
      selectedRateId: selectedRateId,
      // selectedDate: selectedDate,
      selectedTime: selectedTime,
      // bookingTypes: bookingTypes,
      rates: rates,
      times: times,
      prices: prices,
      participants: participants,
      // availableTimes:availabilities,
      date: selectedDate,
      booking_id_for_editing: booking_id_for_editing
    }));



    LoadTourByUserDo()
    // dispatch(setTour(tour));
  }, [
    selectedType,
    selectedRateId,
    selectedDate,
    selectedTime,
    // bookingTypes,
    rates,
    times,
    prices,
    participants,
    // tour
    // tour
    // availabilities,
  ]);

  const LoadTourByUserDo = async () => {
    // const tour = await
    /**
     * We are trying to load the tour by user if is logged in
     */
    // console.log("LoadTourByUserDo:::", tour?.id_db);

    const tourForUser = await LoadTourByUser(tour?.id_db || "")
    if (tourForUser !== null) {
      dispatch(setTourByUser(tourForUser));
    }
    // console.log("LoadTourByUserDo result:::", tourForUser);

  }

  /*if (!refInitialized) {
    return null;
  }*/

  return <>
    <TourDetail
      tour={tour}

      onBack={() => {
        router.back()
      }} onBook={() => { }} onHelp={() => { }} openAvail={false}
      onCart={() => {
        router.push(`/cart`)
      }}
      onCheckoutCart={() => { }} onExplore={() => { }} onPairTour={() => { }}

      editUid=""

    />
  </>
}