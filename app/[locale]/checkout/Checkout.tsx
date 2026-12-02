"use client";

import { Stepper } from "@/components-tailwind/core/stepper";
import { Icon, IconButton } from "@/components-tailwind/icons";
import { CheckoutShell, OrderSummary } from "@/components-tailwind/layout";
import { Badge, Button, Input } from "@/components-tailwind/shared";
import { setShowModalAuth } from "@/redux/auth/authSlice";
import {
  ECheckoutStep,
  setBooking,
  setCheckoutDetails,
  setCheckoutStep,
  setContactDetails,
  setPassangersInfo,
  setPayWith,
  setWhenToPay,
  steBasicStates,
  TPayWithMethod,
  TWhenToPay,
} from "@/redux/booking/checkoutSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { useRouter } from "@/translations-engine/routing";
import {
  AddCustomerBookingDetails,
  processReservedBookingBackToCart,
} from "@/utils/booking-client";
import {
  DateMSIsToday,
  formatWeekdayMonthDayTime,
  isTimestampStartingTodayMs,
} from "@/utils/dates-times";
import {
  EBookingStatus,
  ICustomerDetails,
  IDBBookingDetails,
  IPaymentMethodRecord,
} from "@/utils/interface-database";
import {
  ICartFrontend,
  ICartListItemBooking,
  ICartListItemFrontend,
} from "@/utils/interface-frontend";
import { updateUrlParam } from "@/utils/navigation";
import {
  CardCvcElement,
  CardExpiryElement,
  CardNumberElement,
  Elements,
  ExpressCheckoutElement,
} from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { useLocale } from "next-intl";
import {
  ChangeEvent,
  ChangeEventHandler,
  ReactNode,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Fragment } from "react/jsx-runtime";
import ConfirmationButtons from "./ConfirmationButtons";
import ConfirmationContent from "./ConfirmationContent";
import { IBookedPassangersForUpdate } from "@/utils/interface-bokun";

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PK!);

/* ---------- named-ticket participant details (owner brief Aug 2026) ----------
   One component, both surfaces: the post-booking sheet on the confirmation
   screen and the My-trips sheet. Fields driven by
   participantDetails: 'names' | 'namesDob' — DOB only where the venue
   requires it. */
function walkerLabels(counts: any, includeInfants: any[], bands: any[]) {
  /* Age bands are PRODUCT-driven (venue rules differ) — data.js may set ageBands
     per walk; these are catalogue defaults. participantScope 'all' venues need
     details for every ticket holder, infants included. */
  const band = Object.assign(
    { childMin: 3, childMax: 12, infantMax: 3 },
    bands || {},
  );
  const out = [];
  for (let i = 0; i < ((counts && counts.adults) || 0); i++)
    out.push({ kind: "adult", band });
  for (let i = 0; i < ((counts && counts.children) || 0); i++)
    out.push({ kind: "child", band });
  if (includeInfants)
    for (let i = 0; i < ((counts && counts.infants) || 0); i++)
      out.push({ kind: "infant", band });
  return out.length ? out : [{ kind: "adult", band }];
}
function ageFrom(dob: any) {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec((dob || "").trim());
  if (!m) return null;
  const d = new Date(+m[3], +m[2] - 1, +m[1]);
  if (d.getDate() !== +m[1] || d.getMonth() !== +m[2] - 1 || d > new Date())
    return null;
  return Math.floor((Date.now() - d.getTime()) / (365.25 * 86400000));
}
function validateWalkers(vals: any[], labels: any[], mode: any) {
  const errs = {};
  /*labels.forEach((w, i) => {
    const v = vals[i] || {};
    const b = w.band || { childMin: 3, childMax: 12, infantMax: 3 };
    if (!(v.first || '').trim()) errs['f' + i] = 'The venue prints each walker\u2019s name on the ticket — first name needed.';
    else if (!(v.last || '').trim()) errs['l' + i] = 'Last name too — exactly as on their ID.';
    if (mode === 'namesDob') {
      const dob = (v.dobD && v.dobM && v.dobY) ? v.dobD + '/' + v.dobM + '/' + v.dobY : (v.dob || '');
      const age = ageFrom(dob);
      if (age == null) errs['d' + i] = 'A complete date of birth is needed — the venue checks it against ID.';
      else if (w.kind === 'child' && (age < b.childMin || age > b.childMax)) errs['d' + i] = 'This date of birth makes them ' + age + ', which doesn\u2019t match the child ticket (ages ' + b.childMin + '\u2013' + b.childMax + '). Please update this walker\u2019s category in your booking to continue.';
      else if (w.kind === 'adult' && age <= b.childMax) errs['d' + i] = 'This date of birth makes them ' + age + ' — they\u2019ll need a child ticket (ages ' + b.childMin + '\u2013' + b.childMax + '). Please update this walker\u2019s category in your booking to continue.';
      else if (w.kind === 'infant' && age >= b.infantMax) errs['d' + i] = 'This date of birth makes them ' + age + ' — infant tickets cover under-' + b.infantMax + 's. Please update this walker\u2019s category in your booking to continue.';
    }
  });*/
  return errs;
}

// window.WIT_Participants = { Form: ParticipantForm, validate: validateWalkers, labels: walkerLabels };

/* ---------- add-ons (max 3) ---------- */
function AddOnRow({
  a,
  on,
  paying,
  onToggle,
}: {
  a: any;
  on: boolean;
  paying: number;
  onToggle: () => void;
}) {
  return (
    <div
      onClick={onToggle}
      style={{
        border: `1.5px solid ${on ? "var(--wit-navy-600)" : "var(--color-border-strong)"}`,
        borderRadius: "var(--radius-md)",
        padding: 14,
        cursor: "pointer",
        background: on ? "var(--wit-navy-50)" : "var(--color-surface)",
        transition: "all .15s",
      }}
    >
      <div style={{ display: "flex", gap: 12 }}>
        <span
          style={{
            width: 40,
            height: 40,
            flex: "none",
            borderRadius: "var(--radius-md)",
            background: on ? "var(--wit-navy-600)" : "var(--wit-yellow-50)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon
            name={a.icon}
            size={20}
            color={on ? "#fff" : "var(--wit-yellow-600)"}
            strokeWidth={2.2}
          />
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span
              style={{
                fontSize: 14.5,
                fontWeight: 700,
                color: "var(--wit-navy-800)",
              }}
            >
              {a.title}
            </span>
            {a.tag && (
              <span
                style={{
                  fontSize: 10.5,
                  fontWeight: 700,
                  letterSpacing: ".04em",
                  textTransform: "uppercase",
                  color: "var(--wit-yellow-700)",
                  background: "var(--wit-yellow-100)",
                  padding: "2px 7px",
                  borderRadius: "var(--radius-pill)",
                }}
              >
                {a.tag}
              </span>
            )}
          </div>
          <p
            style={{
              fontSize: 13,
              lineHeight: 1.45,
              color: "var(--color-text-muted)",
              margin: "4px 0 0",
            }}
          >
            {a.body}
          </p>
          <div
            style={{
              fontSize: 13,
              fontWeight: 700,
              color: "var(--wit-navy-700)",
              marginTop: 7,
            }}
          >
            +
            {
              // window.WIT_DATA.CUR.fmt2(a.price)
              6666
            }{" "}
            <span
              style={{ fontWeight: 500, color: "var(--color-text-subtle)" }}
            >
              · {a.unit}
              {a.perPerson && paying > 1
                ? ` · €${(a.price * paying).toFixed(2)} for ${paying}`
                : ""}
            </span>
          </div>
        </div>
        <span
          style={{
            width: 26,
            height: 26,
            flex: "none",
            borderRadius: 7,
            border: `2px solid ${on ? "var(--wit-navy-600)" : "var(--color-border-strong)"}`,
            background: on ? "var(--wit-navy-600)" : "transparent",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {on && <Icon name="check" size={15} color="#fff" strokeWidth={3} />}
        </span>
      </div>
    </div>
  );
}

function AddOns({
  addons,
  toggle,
  list,
  paying,
}: {
  addons: any;
  toggle: (id: string) => void;
  list: string[];
  paying: number;
}) {
  return (
    <Fragment>
      <div
        style={{ borderTop: "1px solid var(--color-border)", paddingTop: 16 }}
      >
        <h3
          style={{
            fontSize: 18,
            fontWeight: 800,
            color: "var(--wit-navy-800)",
            margin: 0,
          }}
        >
          Enhance your walk
        </h3>
        <p
          style={{
            fontSize: 13.5,
            color: "var(--color-text-muted)",
            margin: "4px 0 0",
          }}
        >
          Optional — confirmed instantly with your booking.
        </p>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {list.map((a: any) => (
          <AddOnRow
            key={a.id}
            a={a}
            paying={paying}
            on={!!addons[a.id]}
            onToggle={() => toggle(a.id)}
          />
        ))}
      </div>
    </Fragment>
  );
}

function PayMethod({
  icon,
  label,
  sub,
  selected,
  onClick,
  children,
}: {
  icon: string;
  label: string;
  sub?: string;
  selected: boolean;
  onClick: () => void;
  children?: ReactNode;
}) {
  return (
    <div
      onClick={onClick}
      style={{
        border: `1.5px solid ${selected ? "var(--wit-navy-600)" : "var(--color-border-strong)"}`,
        borderRadius: "var(--radius-md)",
        padding: 14,
        cursor: "pointer",
        background: selected ? "var(--wit-navy-50)" : "var(--color-surface)",
        transition: "all .15s",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span
          style={{
            width: 18,
            height: 18,
            borderRadius: "50%",
            border: `2px solid ${selected ? "var(--wit-navy-600)" : "var(--color-border-strong)"}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flex: "none",
          }}
        >
          {selected && (
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: "var(--wit-navy-600)",
              }}
            />
          )}
        </span>
        <Icon name={icon} size={18} color="var(--wit-navy-600)" />
        <span
          style={{
            fontSize: 14.5,
            fontWeight: 700,
            color: "var(--wit-navy-800)",
          }}
        >
          {label}
        </span>
        {sub && (
          <span
            style={{
              marginLeft: "auto",
              fontSize: 12.5,
              color: "var(--color-text-subtle)",
            }}
          >
            {sub}
          </span>
        )}
      </div>
      {selected && children && (
        <div
          style={{
            marginTop: 14,
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          {children}
        </div>
      )}
    </div>
  );
}

/* Honest hold timer — spots are capacity-constrained, so the selected slots
   are held while you check out. From the cross-model review. */
function HoldBar({ afterExpired }: { afterExpired?: () => void }) {
  const MillisecondsCreating = useAppSelector(
    (state) => state.checkout.checkoutDetails.creationMilliseconds,
  );

  const getRemainingSeconds = () => {
    if (!MillisecondsCreating) return null;
    const elapsedSec = Math.floor((Date.now() - MillisecondsCreating) / 1000);
    return Math.max(0, 30 * 60 - elapsedSec);
  };

  const [sec, setSec] = useState<number | null>(getRemainingSeconds);

  useEffect(() => {
    setSec(getRemainingSeconds());

    if (!MillisecondsCreating) return;
    const id = setInterval(() => {
      setSec(getRemainingSeconds());

      if (sec !== null && sec <= 0) {
        if (afterExpired) {
          afterExpired();
        }
        console.log("Timer expired");
        clearInterval(id);
      }

      // console.log("sec::::", sec);
    }, 1000);

    return () => clearInterval(id);
  }, [MillisecondsCreating]);

  if (sec === null) return null;

  const isExpired = sec <= 0;
  const mm = String(Math.floor(sec / 60)).padStart(2, "0");
  const ss = String(sec % 60).padStart(2, "0");

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        marginTop: 12,
        padding: "8px 12px",
        background: isExpired
          ? "var(--wit-red-50, #fef2f2)"
          : "var(--wit-yellow-50)",
        border: `1px solid ${isExpired ? "var(--wit-red-200, #fecaca)" : "var(--wit-yellow-200)"}`,
        borderRadius: "var(--radius-md)",
      }}
    >
      <Icon
        name="clock"
        size={15}
        color={
          isExpired ? "var(--wit-red-700, #b91c1c)" : "var(--wit-yellow-700)"
        }
        style={{ flex: "none" }}
      />
      <span
        style={{
          fontSize: 12.5,
          fontWeight: 700,
          color: isExpired
            ? "var(--wit-red-800, #991b1b)"
            : "var(--wit-navy-800)",
        }}
      >
        {isExpired
          ? "Your spot hold has expired. Please return to the cart to check availability."
          : "We're holding your spots"}
      </span>
      <span
        style={{
          marginLeft: "auto",
          fontSize: 13,
          fontWeight: 800,
          color: isExpired
            ? "var(--wit-red-700, #b91c1c)"
            : "var(--wit-yellow-700)",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {mm}:{ss}
      </span>
    </div>
  );
}

function Checkout({
  tour,
  booking,
  items: itemsProp,
  onBack,
  onHome,
  onAccount,
  onHelp,
  onTour,
}: {
  tour: any;
  booking: any;
  items: any[];
  onBack: () => void;
  onHome: () => void;
  onAccount: () => void;
  onHelp: () => void;
  onTour: (t: any) => void;
}) {
  const auth = useAppSelector((state) => state.auth);
  const checkout = useAppSelector((state) => state.checkout);
  const cart = useAppSelector((state) => state.booking.cart);
  const dispatch = useAppDispatch();
  const locale = useLocale();
  const router = useRouter();
  const updateUrlParamFor = updateUrlParam();

  const stripeElementOptions = {
    style: {
      base: {
        fontFamily: 'Inter, "Inter Fallback", sans-serif',
        fontSize: "16px",
        fontSmoothing: "antialiased",
        color: "rgb(33, 37, 41)", // Match your font color specs
        fontWeight: "400",
        lineHeight: "24px",
        "::placeholder": {
          color: "rgb(173, 181, 189)", // Custom subtle placeholder color
        },
      },
      invalid: {
        color: "rgb(220, 53, 69)", // Bootstrap error red if validation fails
      },
    },
  };

  // const D = window.WIT_DATA;
  // const t = tour || D.TOURS[0];
  const t = tour || {};
  /*const [step, setStep] = useState(
    // () => (window.WIT_QA && window.WIT_QA.step) || 0
    0
  );*/
  // const [pay, setPay] = useState('card');
  // const [payWhen, setPayWhen] = useState('now');
  /*const choosePayWhen = (w:any) => {
    // window.WIT_TRACK && window.WIT_TRACK('pay_when', { w }); setPayWhen(w);
  };*/
  /*const [done, setDone] = useState(
    // () => !!(window.WIT_QA && window.WIT_QA.confirmed)
    false
  );*/
  /*const choosePay = (m:any) => {
    // window.WIT_TRACK && window.WIT_TRACK('pay_method', { m }); setPay(m);
   };*/
  const [addons, setAddons] = useState({});
  /* §C designed states: inline contact errors, declined payment, availability race */
  // const [contact, setContact] = useState({ first: '', last: '', email: '', phone: '' });
  const [errs, setErrs] = useState<{
    first?: string;
    last?: string;
    email?: string;
    phoneBase?: string;
  }>({
    first: "",
    last: "",
    email: "",
    phoneBase: "",
  });
  /*const setC = (k:any) => (e:any) => {
    // const v = e.target.value;
    // setContact(c => ({ ...c, [k]: v }));
    // setErrs(er => ({ ...er, [k]: undefined }));
  };*/
  /**/
  const validateContact = () => {
    /*const er = {};
    if (!contact.first.trim()) er.first = 'Your first name helps your guide greet you.';
    if (!contact.last.trim()) er.last = 'We need your last name for the booking.';
    if (!contact.email.trim()) er.email = 'Tickets go by email — we need an address.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email.trim())) er.email = 'That email looks incomplete — mind checking it?';
    if (!contact.phone.trim()) er.phone = 'A phone number lets your guide reach you on the day.';
    setErrs(er);
    return !Object.keys(er).length;*/
    const errors: any = {};
    if (!checkout.contactDetails.firstName.trim())
      errors.first = "Your first name helps your guide greet you.";
    if (!checkout.contactDetails.lastName.trim())
      errors.last = "We need your last name for the booking.";
    if (!checkout.contactDetails.email.trim())
      errors.email = "Tickets go by email — we need an address.";
    else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(checkout.contactDetails.email.trim())
    )
      errors.email = "That email looks incomplete — mind checking it?";
    if (!checkout.contactDetails.phoneBase.trim())
      errors.phoneBase = "A phone number lets your guide reach you on the day.";
    setErrs(errors);
    console.log("errors::::", errors);
    return !Object.keys(errors).length;
  };
  const [payErr, setPayErr] = useState(false);
  const [race, setRace] = useState(
    // () => !!(window.WIT_QA && window.WIT_QA.raceFilled)
    false,
  );
  const [movedTo, setMovedTo] = useState(null);
  const [cardHolderName, setCardHolderName] = useState("");
  const [cardHolderError, setCardHolderError] = useState("");
  const namedItems: ICartListItemFrontend[] =
    checkout.checkoutDetails.details?.items.filter(
      (it) => it.booking?.party_object !== null,
    ) || [];
  /* Payment details are mandatory — card fields validate before Pay. */
  // const [card, setCard] = useState({ name: '', num: '', exp: '', cvc: '' });
  // const [cardErrs, setCardErrs] = useState({});
  // const setCd = (k:any) => (e:any) => { const v = e.target.value; setCard(c => ({ ...c, [k]: v })); setCardErrs(er => ({ ...er, [k]: undefined })); };
  const validateCard = () => {
    /*if (pay !== 'card') return true;
    if (window.WIT_QA && (window.WIT_QA.payDeclined || window.WIT_QA.cardOk)) return true; // QA sims bypass field entry
    const er = {};
    if (!card.name.trim()) er.name = 'The cardholder name, as printed on the card.';
    const digits = card.num.replace(/\D/g, '');
    if (digits.length < 15 || digits.length > 19) er.num = 'That card number looks incomplete — mind checking it?';
    const m = /^(\d{2})\s*\/?\s*(\d{2})$/.exec(card.exp.trim());
    if (!m || +m[1] < 1 || +m[1] > 12) er.exp = 'Expiry as MM / YY.';
    else if (new Date(2000 + +m[2], +m[1], 1) <= new Date()) er.exp = 'This card looks expired — try another one.';
    if (!/^\d{3,4}$/.test(card.cvc.trim())) er.cvc = 'The 3–4 digit code on the back.';
    setCardErrs(er);
    return !Object.keys(er).length;*/
  };
  const toggle = (id: any) => {
    // window.WIT_TRACK && window.WIT_TRACK('addon_toggle', { id, on: !addons[id] }); setAddons(a => ({ ...a, [id]: !a[id] }));
  };
  // const fromCart = !!(itemsProp && itemsProp.length);

  /* Normalize to a list of walks — a cart order, a direct booking, or the
     demo fallback — so one code path prices and confirms everything. */
  const items: ICartListItemFrontend[] =
    checkout.checkoutDetails.details?.items || [];
  /*const items = useMemo(() => {
    const raw = fromCart ? itemsProp : (booking ? [booking] : null);
    if (!raw) {
      const counts = { adults: 2, children: 1, infants: 0 };
      // const bd = D.PRICING.breakdown(t.price, counts);
      const bd = { lines: [], total: 0 };

      // const dd = D.AVAILABILITY.dateFor(5);
      const dd = new Date();
      const _W = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], _M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return [{ uid: 'x0', tourId: t.id, title: t.shortTitle || t.title, image: t.image, dateTime: `${_W[dd.getDay()]}, ${_M[dd.getMonth()]} ${dd.getDate()} · 9:00 AM`, party: '2 Adults, 1 Child', counts, lines: bd.lines, totalNum: bd.total, option: null, lang: 'English', isToday: false, daysAhead: 5 }];
    }
    return [];
  }, []);*/
  const multi = items.length > 1;
  // const cancelHrs = (D.policyFor ? D.policyFor(D.ALL_TOURS[items[0].tourId]) : { cancelHours: 24 }).cancelHours;
  const cancelHrs = { cancelHours: 24 };
  const raceAlts = useMemo(() => {
    /*if (!race) return [];
    const m = /(\d{1,2}):(\d{2})/.exec(items[0].dateTime || '');
    const day = typeof items[0].daysAhead === 'number' ? items[0].daysAhead : 3;
    const wcap = Math.min(15, (D.ALL_TOURS[items[0].tourId] || {}).capacity || 15);
    return D.AVAILABILITY.slotsFor(items[0].tourId, day).filter(s => !s.soldOut && (!m || s.time !== m[0])).slice(0, 2).map(s => ({ ...s, left: Math.min(s.left, wcap) }));*/
    return [];
  }, [race]);
  // const shownItems = movedTo ? items.map((it, i) => (i === 0 ? { ...it, dateTime: it.dateTime.replace(/\d{1,2}:\d{2}(\s?[AP]M)?/, movedTo) } : it)) : items;
  const shownItems = items;

  /* Totals come from the shared cart rule (see cart.js). */
  // const pricing = window.WIT_CART ? window.WIT_CART.pricing(items) : { subtotal: items.reduce((s, i) => s + i.totalNum, 0), discount: 0, total: items.reduce((s, i) => s + i.totalNum, 0), eligible: [] };
  /*const pricing = {
    subtotal: items.reduce((s, i) => s + i.totalNum, 0),
    discount: 0,
    total: items.reduce((s, i) => s + i.totalNum, 0),
    eligible: []
  };*/
  const pricing = {
    subtotal: checkout.checkoutDetails.details?.total as number,
    discount: 0,
    total: checkout.checkoutDetails.details?.total as number,
    eligible: [],
  };

  // const dateMaxCancellation =
  // const isToday = items.some(i => i.isToday);
  // checkout.checkoutDetails.details?.items[0].booking.
  // const isToday:boolean = checkout.checkoutDetails.details?.items.some((item: ICartListItemFrontend) => isTimestampStartingTodayMs(item.booking.dateStartMS)) || false;
  // const isToday = DateMSIsToday(checkout.checkoutDetails.)
  /* Pay-later honesty: only offered when every walk is 4+ days out (so €0.00
     today is really €0.00), and always with the explicit charge date. */
  // const daysKnown = items.map(i => i.daysAhead).filter(d => typeof d === 'number');
  const daysKnown = [5, 6, 7];
  const minDays = daysKnown.length ? Math.min.apply(null, daysKnown) : null;
  const canLater =
    !checkout.booking?.earliestActivityStartToday &&
    (minDays == null || minDays >= 4);
  const cancelBy =
    checkout.checkoutDetails.dateTill_fullBookingCancellationCanBeDone === null
      ? null
      : formatWeekdayMonthDayTime(
          checkout.checkoutDetails.dateTill_fullBookingCancellationCanBeDone,
          locale,
        );
  /* Exact cancellation deadline (Legal §4): walk start minus the walk's
     cancelHours (24h standard; venue-driven exceptions per product). */
  /*const cancelBy = useMemo(() => {
    if (isToday) return null;
    const known = items.filter(i => typeof i.daysAhead === 'number' && !i.isToday);
    if (!known.length) return null;
    const soonest = known.reduce((a, b) => (a.daysAhead <= b.daysAhead ? a : b));
    const m = /(\d{1,2}):(\d{2})/.exec(soonest.dateTime || '');
    const d = D.AVAILABILITY.dateFor(soonest.daysAhead);
    d.setHours(m ? +m[1] : 9, m ? +m[2] : 0, 0, 0);
    const hrs = (D.policyFor ? D.policyFor(D.ALL_TOURS[soonest.tourId]) : { cancelHours: 24 }).cancelHours;
    d.setTime(d.getTime() - hrs * 60 * 60 * 1000);
    const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${WD[d.getDay()]}, ${MO[d.getMonth()]} ${d.getDate()} at ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    return null;
  }, [items, isToday]);*/
  /*const chargeLabel = (() => {
    if (minDays == null) return '3 days before your walk';
    const d = D.AVAILABILITY.dateFor(minDays - 3);
    const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `on ${WD[d.getDay()]}, ${MO[d.getMonth()]} ${d.getDate()}`;
    return 'on Sat, Nov 2888';
  })();*/
  const chargeLabel = "[on Sat, Nov 2888]";
  // const optName = items.map(i => i.option).filter(Boolean)[0] || null;
  const optName = `Option Name`;
  /* Named-ticket participants — computed PER BOOKING ITEM (a cart can mix a
     standard walk with named venues, each with its own mode, party, age bands
     and age bands). POST-PAYMENT collection, IMMEDIATE (owner call Aug 9 pm):
     checkout is always lead-only — walker details never block payment, so
     Apple Pay is one tap — and the details sheet opens right after
     confirmation asking for everything NOW: venue tickets are only confirmed
     once names are in, and timed entries can sell out. No walk-relative
     deadline ("by the day before") is ever shown; My trips is the recovery
     path for skippers, not a sanctioned later. */
  // const qaP = window.WIT_QA && window.WIT_QA.participants; // 'now' | 'dob' | 'post'
  // const qaP = null;
  /*const namedItems = useMemo(() => items.map((it, idx) => {
    const wt = D.ALL_TOURS[it.tourId] || t || {};
    const p = D.policyFor ? D.policyFor(wt) : { participantDetails: 'none', nameLockHours: 24 };
    let mode = p.participantDetails || 'none';
    if (qaP === 'dob' && idx === 0) mode = 'namesDob'; else if ((qaP === 'now' || qaP === 'post') && mode === 'none' && idx === 0) mode = 'names';
    if (mode === 'none') return null;
    return { idx, title: it.title, mode, labels: walkerLabels(it.counts, wt.participantScope === 'all', wt.ageBands) };
    return [];
  }).filter(Boolean), []);*/

  const [walkersBy, setWalkersBy] = useState(
    // () => { const o = {}; namedItems.forEach(n => { o[n.idx] = n.labels.map(() => ({})); }); return o; }
    {},
  );
  const [wErrsBy, setWErrsBy] = useState({});
  /*const saveNames = () => {
    let ok = true; const errs = {};
    namedItems.forEach(n => { const e = validateWalkers(walkersBy[n.idx] || [], n.labels, n.mode); errs[n.idx] = e; if (Object.keys(e).length) ok = false; });
    setWErrsBy(errs);
    if (!ok) { window.WIT_TRACK && window.WIT_TRACK('traveller_details_error', { surface: 'confirmation' }); return; }
    window.WIT_TRACK && window.WIT_TRACK('traveller_details_saved', { surface: 'confirmation', walks: namedItems.length });
    setNamesSaved(true); setNamesOpen(false);
    try { const rec = JSON.parse(localStorage.getItem('WIT_LAST_BOOKING') || 'null'); if (rec && rec.ref === bookedRef) { delete rec.needsNames; rec.namesDone = true; localStorage.setItem('WIT_LAST_BOOKING', JSON.stringify(rec)); } } catch (e) {}
  };*/
  /* The sheet presents itself a beat after the success moment, so it reads
     as the natural next step — never a wall before payment. */

  // const paying = Math.max(1, Math.max.apply(null, items.map(i => (i.counts.adults || 0) + (i.counts.children || 0))));
  const paying = 1066;
  /* Private-guide upsell disappears when a booking is already private, the
     product is self-guided, or departure is under the add-on's lead time —
     a guide can't be arranged that late; per-person add-ons price by paying guests. */
  /*const leadHours = useMemo(() => items.reduce((min:any, it:any) => {
    const d = typeof it.daysAhead === 'number' ? it.daysAhead : (it.isToday ? 0 : null);
    if (d == null) return min;
    const m = /(\d{1,2}):(\d{2})\s*([AP]M)?/i.exec(it.dateTime || '');
    let h = m ? +m[1] : 9;
    if (m && m[3] && /pm/i.test(m[3]) && h < 12) h += 12;
    if (m && m[3] && /am/i.test(m[3]) && h === 12) h = 0;
    const dt = D.AVAILABILITY.dateFor(d); dt.setHours(h, m ? +m[2] : 0, 0, 0);
    const lh = (dt.getTime() - Date.now()) / 3600000;
    return min == null ? lh : Math.min(min, lh);
    return [];
  }, null), []);*/
  // const ADDON_LIST = D.ADDONS.filter(a => !(a.id === 'guide' && (items.some(i => i.option === 'Private group') || t.guided === false)) && !(a.minLeadHours && leadHours != null && leadHours < a.minLeadHours));
  const ADDON_LIST: any[] = [];
  const amt = (a: any) => (a.perPerson ? a.price * paying : a.price);
  // const addonsTotal = ADDON_LIST.reduce((s, a) => s + (addons[a.id] ? amt(a) : 0), 0);
  const addonsTotal = 0;
  // const addonCount = ADDON_LIST.filter((a:any) => addons[a.id]).length;
  // const addonCount = 1;
  // const selectedAddons = ADDON_LIST.filter((a:any) => addons[a.id]).map((a:any) => ({ ...a, amount: amt(a) }));
  const selectedAddons: any[] = [];
  // const total = D.CUR ? D.CUR.fmt2(pricing.total + addonsTotal) : '€' + (pricing.total + addonsTotal).toFixed(2);
  const total = pricing.total + addonsTotal;
  // const tickets = items.reduce((s, i) => s + (i.counts.adults || 0) + (i.counts.children || 0) + (i.counts.infants || 0), 0);
  // const tickets = 1068;
  // const reserved = payWhen === 'later' && canLater;
  // const reserved = checkout.whenToPay==="payment-later-reserve-now";
  /*const dayBefore = t.ticketing === 'day-before';
  const guideTix = t.ticketing === 'guide'; // food tour etc — the guide brings tickets on the day
  const emailSub = dayBefore ? 'Itinerary in your inbox — named venue tickets follow the day before' : 'Itinerary and tickets are in your inbox';*/
  // const [bookedRef] = useState(() => 'WIT-WAL-' + String(86000000 + Math.floor(Math.random() * 899999)));
  // const [voucherOpen, setVoucherOpen] = useState(false);
  /* One completion path: track, remember the booking for the Trips dashboard,
     empty the suitcase if this order came from it, then show confirmation. */
  /*const completeBooking = (method:string, extra?:any) => {
    window.WIT_TRACK && window.WIT_TRACK('booking_confirmed', Object.assign({ total, pay: method, payWhen, addons: addonCount, walks: items.length, discount: pricing.discount }, extra || {}));
    try {
      localStorage.setItem('WIT_LAST_BOOKING', JSON.stringify({
        at: Date.now(),
        ref: bookedRef, tourId: items[0].tourId, date: items[0].dateTime, party: items[0].party,
        more: items.length - 1,
        status: reserved ? 'Reserved' : 'Confirmed',
        due: reserved ? total : undefined,
        payBy: reserved ? chargeLabel.replace(/^on /, '') : undefined,
        needsNames: named ? true : undefined,
        namesMode: named ? namedItems[0].mode : undefined,
      }));
    } catch (e) {}
    if (fromCart && window.WIT_CART) window.WIT_CART.clear();
    setDone(true);
  };*/

  /*const itemsFlorence:any[] = [];

  const stripeOptionsCard:any = {
                      currency: "eur",
                      // mode: "payment" as const,
                      // amount: 0,
                      mode: "setup",

                    };
  const stripeOptionsPaypal = {};
  const stripeOptionsAppleGooglePay = {};*/

  const summary = (
    <OrderSummary
      title="Your order"
      items={shownItems}
      pricing={pricing}
      addonLines={selectedAddons}
      // total={total}
      total={
        // "1440.44"
        `€${checkout.checkoutDetails.details?.total.toFixed(2)}`
      }
      isToday={checkout.booking?.earliestActivityStartToday || false}
      cancelBy={cancelBy || undefined}
      // cancelBy={"2025-10-20"}
      // hrs={cancelHrs}
      hrs={12}
      // fmt={(x) => D.CUR.fmt2(x)}
      // fmt={() => "1440.44"}
    />
  );

  const [goingBack, setGoingBack] = useState(false);
  const RestoreTheCartDo = async () => {
    setGoingBack(true);

    await processReservedBookingBackToCart({
      booking_id: checkout.checkoutDetails.booking_parent_id as string,
      cart_session_id: cart.cart_session_id,
      userAuth: auth.user,
      locale: locale,
      browserGuestId: auth.browser_user_id as string,
    });

    router.push("/cart");
  };

  const [timerIsExpired, setTimerIsExpired] = useState(false);

  const header = (
    <Fragment>
      {
        /*`states status: ${JSON.stringify({
          payWith: checkout.payWith,
          step: checkout.step,
          whenToPay: checkout.whenToPay,
        })}`*/
      }
      <div
        className="lg:!grid lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:gap-6"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          marginBottom: 14,
        }}
      >
        <span className="flex items-center gap-2.5" style={{}}>
          <IconButton
            icon="chevron-left"
            label="Back"
            size="sm"
            variant="ghost"
            onClick={() => {
              // step === 0 ? onBack : () => setStep(0)
              if (checkout.step === ECheckoutStep.CONTACT_DETAILS) {
                RestoreTheCartDo();
              } else {
                dispatch(setCheckoutStep(ECheckoutStep.CONTACT_DETAILS));
                updateUrlParamFor(
                  [
                    {
                      paramName: "step",
                      paramValue: ECheckoutStep.CONTACT_DETAILS.toString(),
                    },
                  ],
                  [],
                  true,
                );
              }
            }}
          />

          <span
            style={{
              fontSize: 13,
              fontWeight: 700,
              color: "var(--color-text-subtle)",
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <Icon name="lock" size={14} color="var(--wit-gray-500)" /> Secure
            checkout{multi ? ` · ${items.length} walks` : ""}
          </span>
        </span>
        <div className="hidden lg:block lg:w-[420px]">
          <Stepper
            steps={["Contact", "Payment", "Done"]}
            current={checkout.step}
          />
        </div>
        <div className="hidden lg:block" />
      </div>
      <div className="lg:hidden">
        <Stepper
          steps={["Contact", "Payment", "Done"]}
          current={checkout.step}
        />
      </div>
      <HoldBar
        afterExpired={() => {
          setTimerIsExpired(true);
        }}
      />
    </Fragment>
  );

  // checkout.

  if (checkout.step === ECheckoutStep.CONFIRMED) {
    return <ConfirmationContent />;
  }

  return (
    <>
    
    <CheckoutShell
      header={header}
      aside={summary}
      onlyOneBar={true}
      // bar={bar}
      bar={
        <>
        <ConfirmationButtons
          timerIsExpired={timerIsExpired}
          validateContact={validateContact}
          total={total}
          isToday={checkout.booking?.earliestActivityStartToday || false}
          cardHolderName={cardHolderName}
        />
        </>

      }
    >
      <div className="lg:hidden">{summary}</div>
      {namedItems.map((n: ICartListItemFrontend, index) => (
        <div
          key={
            // n.idx
            index
          }
          style={{
            display: "flex",
            gap: 8,
            alignItems: "flex-start",
            padding: "10px 12px",
            background: "var(--wit-gray-50)",
            border: "1px solid var(--color-border)",
            borderRadius: "var(--radius-md)",
            marginTop: -6,
          }}
        >
          <Icon
            name="ticket"
            size={15}
            color="var(--wit-navy-600)"
            style={{ flex: "none", marginTop: 1 }}
          />
          <span
            style={{
              fontSize: 12.5,
              lineHeight: 1.5,
              fontWeight: 600,
              color: "var(--color-text-muted)",
            }}
          >
            {items.length > 1 && (
              <strong style={{ color: "var(--wit-navy-800)" }}>
                {
                  n.title
                  // `Title for this section`
                }
                :{" "}
              </strong>
            )}
            This venue issues named tickets — right after you book we’ll collect
            each walker’s details, required by the venue before your tickets can
            be issued.
          </span>
        </div>
      ))}
      {auth.user === null && (
        <>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 14px",
              background: "var(--wit-yellow-50)",
              border: "1px solid var(--wit-yellow-200)",
              borderRadius: "var(--radius-md)",
            }}
          >
            <Icon name="sparkles" size={18} color="var(--wit-yellow-600)" />
            <span
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "var(--wit-navy-800)",
              }}
            >
              Log in or sign up for faster checkout
            </span>
          </div>
        </>
      )}

      {checkout.step === ECheckoutStep.CONTACT_DETAILS && (
        <Fragment>
          {/* express lane — one tap, no form */}
          {auth.user === null && (
            <>
              <button
                onClick={() => {
                  // completeBooking('apple_express', { express: true })
                  dispatch(
                    setShowModalAuth({
                      show: true,
                      contentType: "login",
                    }),
                  );
                }}
                style={{
                  height: 52,
                  borderRadius: "var(--radius-pill)",
                  border: "none",
                  background: "#000",
                  color: "#fff",
                  fontSize: 15.5,
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  width: "100%",
                }}
              >
                <Icon name="lock" size={15} color="#fff" /> Login
              </button>
            </>
          )}
          {auth.user !== null &&
            checkout.booking?.status === EBookingStatus.RESERVED &&
            checkout.existingPaymentMethod !== null && (
              <>
               

                <ConfirmationButtons
                  timerIsExpired={timerIsExpired}
                  validateContact={() => true}
                  total={total}
                  isToday={checkout.booking.earliestActivityStartToday || false}
                  cardHolderName=""
                  expressCheckoutButton={true}
                />

              </>
            )}

          {checkout.booking?.status === EBookingStatus.RESERVED && (
            <div
              aria-hidden="true"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                margin: "-2px 0",
              }}
            >
              <span
                style={{
                  flex: 1,
                  height: 1,
                  background: "var(--color-border)",
                }}
              />
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: "var(--color-text-subtle)",
                }}
              >
                or continue with email
              </span>
              <span
                style={{
                  flex: 1,
                  height: 1,
                  background: "var(--color-border)",
                }}
              />
            </div>
          )}

          {checkout.booking?.status === EBookingStatus.RESERVED && (
            <>
              <h3
                style={{
                  fontSize: 18,
                  fontWeight: 800,
                  color: "var(--wit-navy-800)",
                  margin: 0,
                }}
              >
                {
                  // window.WIT_T("Contact details")
                  "Contact details"
                }
              </h3>
              <p
                style={{
                  fontSize: 13.5,
                  color: "var(--color-text-muted)",
                  margin: "-8px 0 0",
                }}
              >
                Tickets go to your email; your phone is only for urgent day-of
                updates.
              </p>

              <Input
                label="First name"
                placeholder="Enter your first name"
                // value={contact.first}
                value={checkout.contactDetails.firstName}
                // onChange={setC('first')}
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  // console.log("e.target.value::::", e.target.value);
                  dispatch(setContactDetails({ firstName: e.target.value }));
                  setErrs((prev) => ({ ...prev, first: undefined }));
                }}
                // error={errs.first}
                error={errs.first}
              />
              <Input
                label="Last name"
                placeholder="Enter your last name"
                // value={contact.last}
                value={checkout.contactDetails.lastName}
                // onChange={setC('last')}
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  dispatch(setContactDetails({ lastName: e.target.value }));
                  setErrs((prev) => ({ ...prev, last: undefined }));
                }}
                // error={errs.last}
                error={errs.last}
              />
              <Input
                label="Email address"
                icon="mail"
                placeholder="Enter your email"
                type="email"
                inputMode="email"
                // value={contact.email}
                value={checkout.contactDetails.email}
                // onChange={setC('email')}
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  dispatch(setContactDetails({ email: e.target.value }));
                  setErrs((prev) => ({ ...prev, email: undefined }));
                }}
                // error={errs.email}
                error={errs.email}
              />
              <div>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: "var(--wit-navy-800)",
                    marginBottom: 6,
                  }}
                >
                  Phone number{" "}
                  <span
                    style={{
                      fontWeight: 500,
                      color: "var(--color-text-subtle)",
                    }}
                  >
                    — required
                  </span>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <select
                    aria-label="Country code"
                    /*defaultValue={({
                  US: '+1', CA: '+1', GB: '+44', IT: '+39', DE: '+49', FR: '+33', ES: '+34', AU: '+61', JP: '+81',
                  MK: '+389'
                })[(((navigator.language || '').split('-')[1]) || '').toUpperCase()] || '+39'} */
                    // defaultValue={checkout.contactDetails.phoneCountryCode || '+39'}
                    value={checkout.contactDetails.phoneCountryCode || "+39"}

                    onChange={(e: ChangeEvent<HTMLSelectElement>) => {
                      // dispatch(setContactDetails({ countryCode: e.target.value }));
                      dispatch(
                        setContactDetails({ phoneCountryCode: e.target.value }),
                      );
                      setErrs((prev) => ({ ...prev, phoneBase: undefined }));
                    }}
                    style={{
                      flex: "none",
                      width: 104,
                      height: 48,
                      borderRadius: "var(--radius-md)",
                      border: "1px solid var(--color-border-strong)",
                      background: "var(--color-surface)",
                      fontSize: 14,
                      fontWeight: 600,
                      color: "var(--wit-navy-800)",
                      padding: "0 8px",
                    }}
                  >
                    {[
                      ["+39", "IT"],
                      ["+1", "US"],
                      ["+44", "UK"],
                      ["+49", "DE"],
                      ["+33", "FR"],
                      ["+34", "ES"],
                      ["+61", "AU"],
                      ["+81", "JP"],
                      ["+389", "MK"],
                    ].map(([code, cc]) => (
                      <option key={cc} value={code}>
                        {cc} {code}
                      </option>
                    ))}
                  </select>
                  <input
                    type="tel"
                    inputMode="tel"
                    required
                    aria-required="true"
                    aria-invalid={!!errs.phoneBase}
                    // aria-invalid="false"
                    placeholder="Phone number"
                    // value={contact.phone}
                    value={checkout.contactDetails.phoneBase || ""}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => {
                      // setC('phone')
                      dispatch(
                        setContactDetails({ phoneBase: e.target.value }),
                      );
                      setErrs((prev) => ({ ...prev, phoneBase: undefined }));
                    }}
                    style={{
                      flex: 1,
                      minWidth: 0,
                      height: 48,
                      borderRadius: "var(--radius-md)",
                      border: `1.5px solid ${
                        errs.phoneBase
                          ? // true
                            "var(--wit-danger)"
                          : "var(--color-border-strong)"
                      }`,
                      background: "var(--color-surface)",
                      fontSize: 14.5,
                      padding: "0 14px",
                      color: "var(--wit-navy-800)",
                      boxSizing: "border-box",
                    }}
                  />
                </div>
                {errs.phoneBase && (
                  // true
                  <div
                    role="alert"
                    style={{
                      display: "flex",
                      gap: 6,
                      alignItems: "flex-start",
                      marginTop: 7,
                    }}
                  >
                    <Icon
                      name="x"
                      size={13}
                      color="var(--wit-danger)"
                      style={{ flex: "none", marginTop: 1 }}
                    />
                    <span
                      style={{
                        fontSize: 12.5,
                        fontWeight: 600,
                        color: "var(--wit-danger)",
                      }}
                    >
                      {
                        errs.phoneBase
                        // `error phone`
                      }
                    </span>
                  </div>
                )}
                <div
                  style={{
                    display: "flex",
                    gap: 6,
                    alignItems: "flex-start",
                    marginTop: 7,
                  }}
                >
                  <Icon
                    name="shield-check"
                    size={13}
                    color="var(--wit-success)"
                    style={{ flex: "none", marginTop: 1 }}
                  />
                  <span
                    style={{
                      fontSize: 12,
                      lineHeight: 1.45,
                      color: "var(--color-text-subtle)",
                    }}
                  >
                    Needed so your guide can reach you about meeting-point
                    changes or emergencies on the day — never for marketing,
                    shared only where needed to run your booking.
                  </span>
                </div>
              </div>
              <label
                style={{
                  display: "flex",
                  gap: 10,
                  alignItems: "flex-start",
                  cursor: "pointer",
                }}
              >
                <input
                  type="checkbox"
                  style={{
                    width: 18,
                    height: 18,
                    marginTop: 1,
                    accentColor: "var(--wit-navy-600)",
                    flex: "none",
                  }}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    console.log(e.target.checked);
                    dispatch(
                      setContactDetails({
                        subscribeToNewsletter: e.target.checked,
                      }),
                    );
                  }}
                />
                <span
                  style={{
                    fontSize: 12.5,
                    lineHeight: 1.45,
                    color: "var(--color-text-muted)",
                  }}
                >
                  Email me occasional news about new walks and cities. Optional
                  — unsubscribe anytime.
                </span>
              </label>
              {ADDON_LIST.length > 0 && (
                <AddOns
                  addons={addons}
                  toggle={toggle}
                  list={ADDON_LIST}
                  paying={paying}
                />
              )}
            </>
          )}
        </Fragment>
      )}

      {checkout.step === ECheckoutStep.PAYMENT && (
        <Fragment>
          {race && !movedTo && (
            <div
              role="alert"
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 10,
                padding: "12px 14px",
                background: "var(--wit-warning-bg)",
                border: "1px solid var(--wit-yellow-200)",
                borderRadius: "var(--radius-md)",
              }}
            >
              <div
                style={{ display: "flex", gap: 9, alignItems: "flex-start" }}
              >
                <Icon
                  name="clock"
                  size={16}
                  color="var(--wit-warning)"
                  style={{ flex: "none", marginTop: 1 }}
                />
                <div>
                  <div
                    style={{
                      fontSize: 13.5,
                      fontWeight: 800,
                      color: "var(--wit-navy-800)",
                    }}
                  >
                    This time filled up while you were booking
                  </div>
                  <div
                    style={{
                      fontSize: 12.5,
                      color: "var(--color-text-muted)",
                      marginTop: 2,
                      lineHeight: 1.45,
                    }}
                  >
                    The last spots went a moment ago — nothing has been charged.
                    The two nearest times with space:
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                {raceAlts.map((s: any) => (
                  <button
                    key={s.time}
                    onClick={() => {
                      // setMovedTo(s.time); window.WIT_TRACK && window.WIT_TRACK('race_moved', { to: s.time });
                    }}
                    style={{
                      flex: 1,
                      padding: "9px 8px",
                      borderRadius: "var(--radius-md)",
                      border: "1.5px solid var(--wit-navy-600)",
                      background: "var(--color-surface)",
                      color: "var(--wit-navy-800)",
                      fontSize: 14,
                      fontWeight: 800,
                      cursor: "pointer",
                    }}
                  >
                    {s.time}
                    <span
                      style={{
                        display: "block",
                        fontSize: 11,
                        fontWeight: 600,
                        color: "var(--color-text-subtle)",
                        marginTop: 1,
                      }}
                    >
                      {s.left} spots left
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
          {race && movedTo && (
            <div
              style={{
                display: "flex",
                gap: 9,
                alignItems: "center",
                padding: "11px 13px",
                background: "var(--wit-success-bg)",
                borderRadius: "var(--radius-md)",
                fontSize: 13,
                fontWeight: 700,
                color: "var(--wit-navy-800)",
              }}
            >
              <Icon
                name="check-circle"
                size={16}
                color="var(--wit-success)"
                style={{ flex: "none" }}
              />
              Moved to {movedTo} — same price, your spots are held.
            </div>
          )}
          <h3
            style={{
              fontSize: 18,
              fontWeight: 800,
              color: "var(--wit-navy-800)",
              margin: 0,
            }}
          >{
            // window.WIT_T("Choose when to pay")
            `Choose when to pay`
          }</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <PayMethod
              icon="lock"
              label={
                // window.WIT_T("Pay now")
                `Pay now`
              }
              sub={total.toFixed(2)}
              selected={
                // payWhen === 'now' || !canLater
                checkout.whenToPay === "payment-type-pay-now"
              }
              onClick={() => {
                // choosePayWhen('now')
                dispatch(setWhenToPay("payment-type-pay-now"));
              }}
            />

            {!canLater ? (
              <div
                style={{
                  display: "flex",
                  gap: 8,
                  alignItems: "center",
                  padding: "10px 12px",
                  background: "var(--wit-gray-50)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "var(--radius-md)",
                }}
              >
                <Icon
                  name="clock"
                  size={15}
                  color="var(--wit-navy-600)"
                  style={{ flex: "none" }}
                />
                <span
                  style={{
                    fontSize: 12.5,
                    color: "var(--color-text-muted)",
                    fontWeight: 600,
                  }}
                >
                  {checkout.booking?.earliestActivityStartToday
                    ? "A walk in this order starts today — pay now to confirm your spots instantly."
                    : `Your ${multi ? "first walk" : "walk"} is less than 4 days away, so payment confirms your spots — pay-later isn\u2019t available this close to departure.`}
                </span>
              </div>
            ) : (
              <PayMethod
                icon="calendar"
                label={
                  // window.WIT_T("Reserve now & pay later")
                  `Reserve now & pay later`
                }
                // sub={`${D.CUR.fmt2(0)} today`}
                sub={`€0 today`}
                // selected={payWhen === 'later'}
                selected={checkout.whenToPay === "payment-later-reserve-now"}
                onClick={() => {
                  // choosePayWhen('later')
                  dispatch(setWhenToPay("payment-later-reserve-now"));
                }}
              >
                <p
                  style={{
                    fontSize: 13,
                    lineHeight: 1.5,
                    color: "var(--color-text-muted)",
                    margin: 0,
                  }}
                >
                  {
                    // D.CUR.fmt2(0)
                    // `$2500.00`
                    `€0.00`
                  }{" "}
                  today, no extra fees. We'll charge €{total.toFixed(2)} to your
                  card{" "}
                  <strong style={{ color: "var(--wit-navy-800)" }}>
                    {chargeLabel}
                  </strong>{" "}
                  - 3 days before your {multi ? "first walk" : "walk"}. Cancel
                  anytime before then at no cost - nothing has been charged.
                </p>
              </PayMethod>
            )}
          </div>
          <h3
            style={{
              fontSize: 16,
              fontWeight: 800,
              color: "var(--wit-navy-800)",
              margin: "4px 0 0",
            }}
          >
            {
              // window.WIT_T("Pay with")
              "Pay with"
            }
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <PayMethod
              icon="user"
              label="Apple / Google Pay"
              // selected={pay === 'apple'}
              selected={checkout.payWith === "apple-google-pay"}
              onClick={() => {
                // choosePay('apple')
                dispatch(setPayWith("apple-google-pay"));
              }}
            />
            <PayMethod
              icon="ticket"
              label="Debit / Credit Card"

              // selected={pay === 'card'}
              selected={checkout.payWith === "debit-credit-card"}

              onClick={() => {
                // choosePay('card')
                dispatch(setPayWith("debit-credit-card"));
              }}
            >
              <Input
                label="Cardholder name"
                placeholder="Enter cardholder name"
                // value={card.name}
                // onChange={setCd('name')}
                // error={cardErrs.name}
                value={cardHolderName}
                onChange={(e: any) => {
                  setCardHolderName(e.target.value);
                  setCardHolderError("");
                }}
                error={cardHolderError}
              />
              <Input
                label="Card number"
                placeholder="1234 1234 1234 1234"
                inputMode="numeric"
                // value={card.num}
                //onChange={setCd('num')}
                // error={cardErrs.num}
                // error="Card number error"
                stripeElement={
                  <CardNumberElement options={stripeElementOptions} />
                }
              />
              <div style={{ display: "flex", gap: 12 }}>
                <Input
                  label="Expiry"
                  placeholder="MM / YY"
                  inputMode="numeric"
                  // value={card.exp}
                  // onChange={setCd('exp')}
                  // error={cardErrs.exp}
                  // error={"card errs error"}
                  containerStyle={{ flex: "1 1 0", minWidth: 0 }}
                  stripeElement={
                    <CardExpiryElement options={stripeElementOptions} />
                  }
                />

                <Input
                  label="CVC"
                  placeholder="CVC"
                  inputMode="numeric"
                  // value={card.cvc}
                  // onChange={setCd('cvc')}
                  // error={cardErrs.cvc}
                  // error="cvc error"
                  containerStyle={{ flex: "1 1 0", minWidth: 0 }}
                  stripeElement={
                    <CardCvcElement options={stripeElementOptions} />
                  }
                />
              </div>
            </PayMethod>
            <PayMethod
              icon="globe"
              label="PayPal"
              selected={
                // pay === 'paypal'
                checkout.payWith === "paypal"
              }
              onClick={() => {
                // choosePay('paypal')
                dispatch(setPayWith("paypal"));
              }}
            />
          </div>
          {
            // !D.CUR.eur()
            true && (
              <div
                style={{
                  display: "flex",
                  gap: 8,
                  alignItems: "flex-start",
                  padding: "9px 12px",
                  background: "var(--wit-gray-50)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "var(--radius-md)",
                }}
              >
                <Icon
                  name="globe"
                  size={14}
                  color="var(--wit-navy-600)"
                  style={{ flex: "none", marginTop: 1 }}
                />
                <span
                  style={{
                    fontSize: 12,
                    lineHeight: 1.5,
                    fontWeight: 600,
                    color: "var(--color-text-muted)",
                  }}
                >
                  Prices are shown in{" "}
                  {
                    // D.CUR.cur().id.split(' ')[0]
                    "[cur split]"
                  }{" "}
                  at an indicative rate — your card is charged in euro and your
                  bank sets the final conversion.
                </span>
              </div>
            )
          }
          {payErr && (
            <div
              role="alert"
              style={{
                display: "flex",
                gap: 10,
                alignItems: "flex-start",
                padding: "13px 14px",
                background: "var(--wit-danger-bg)",
                border: "1px solid rgba(224,32,46,.25)",
                borderRadius: "var(--radius-md)",
              }}
            >
              <Icon
                name="x"
                size={16}
                color="var(--wit-danger)"
                style={{ flex: "none", marginTop: 2 }}
              />
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontSize: 13.5,
                    fontWeight: 800,
                    color: "var(--wit-navy-800)",
                  }}
                >
                  Your bank declined this payment
                </div>
                <div
                  style={{
                    fontSize: 12.5,
                    color: "var(--color-text-muted)",
                    marginTop: 2,
                    lineHeight: 1.5,
                  }}
                >
                  Nothing was charged. Check the card details, or try another
                  payment method — your spots are still held.
                </div>
                <div style={{ marginTop: 10 }}>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      // setPayErr(false); completeBooking(pay, { retried: true });
                      console.log("Try again clicked");
                    }}
                  >
                    Try again
                  </Button>
                </div>
              </div>
            </div>
          )}
        </Fragment>
      )}

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 10,
          marginTop: 4,
        }}
      >
        {[
          [
            "check-circle",
            checkout.booking?.earliestActivityStartToday
              ? "Instant confirmation"
              : "Free cancellation",
            checkout.booking?.earliestActivityStartToday
              ? "Your tickets arrive by email right away"
              : cancelBy
                ? "Full refund if you cancel before " + cancelBy
                : "Full refund up to " + cancelHrs + " hours before your walk",
          ],
        ]
          .concat(
            t.guided === false
              ? []
              : [
                  [
                    "shield-check",
                    "Licensed local guides",
                    "Real experts — art, history and the practical details",
                  ],
                ],
          )
          .map(([ic, t1, t2]) => (
            <div
              key={t1}
              style={{ display: "flex", gap: 10, alignItems: "flex-start" }}
            >
              <Icon
                name={ic}
                size={18}
                color="var(--wit-success)"
                style={{ marginTop: 1, flex: "none" }}
              />
              <div>
                <div
                  style={{
                    fontSize: 13.5,
                    fontWeight: 700,
                    color: "var(--wit-navy-800)",
                  }}
                >
                  {t1}
                </div>
                <div
                  style={{ fontSize: 12.5, color: "var(--color-text-subtle)" }}
                >
                  {t2}
                </div>
              </div>
            </div>
          ))}
      </div>
    </CheckoutShell>
    </>
  );
}

export default function CheckoutWrap({
  creationMilliseconds,
  details,
  booking_parent_id,
  dateTill_fullBookingCancellationCanBeDone,
  customer,
  booking,
  existingPaymentMethod,
  passangersInfo,
  detailsStates
}: {
  creationMilliseconds: number;
  details: ICartFrontend;
  booking_parent_id: string;
  dateTill_fullBookingCancellationCanBeDone: number | null;
  customer: ICustomerDetails;
  booking: ICartListItemBooking;
  existingPaymentMethod: IPaymentMethodRecord | null;
  passangersInfo: IBookedPassangersForUpdate[];
  detailsStates: {
    payWith: TPayWithMethod;
    step: ECheckoutStep;
    whenToPay: TWhenToPay;
  };
}) {
  const checkoutDetails = useAppSelector(
    (state) => state.checkout.checkoutDetails,
  );
  const dispatch = useAppDispatch();

  useEffect(() => {
    console.log("checkoutDetails", checkoutDetails);
    dispatch(
      setCheckoutDetails({
        creationMilliseconds: creationMilliseconds,
        details: details,
        booking_parent_id: booking_parent_id,
        dateTill_fullBookingCancellationCanBeDone:
          dateTill_fullBookingCancellationCanBeDone,
        existingPaymentMethod: existingPaymentMethod,
      }),
    );

    dispatch(
      setContactDetails({
        firstName: customer.first_name,
        lastName: customer.second_name,
        email: customer.email_address,
        phoneBase: customer.phone_number,
        phoneCountryCode: customer.phone_country_code,
        subscribeToNewsletter: customer.subscribeToNewsletter,
      }),
    );

    dispatch(setBooking(booking));
    dispatch(setPassangersInfo(passangersInfo));

    dispatch(steBasicStates(detailsStates));

  }, [checkoutDetails, detailsStates]);


  const stripeOptions: any = {
    currency: "eur",
    // mode: "payment" as const,
    // amount: 0,
    mode: "setup",
    paymentMethodCreation: "manual" as const,
  };

  if (!checkoutDetails) {
    return null;
  }
  
  return (
    <>
      <Elements stripe={stripePromise} options={stripeOptions}>
        <Checkout
          tour={{}}
          booking={{}}
          items={[]}
          onBack={() => {}}
          onHome={() => {}}
          onAccount={() => {}}
          onHelp={() => {}}
          onTour={() => {}}
        />
      </Elements>
    </>
  );
}