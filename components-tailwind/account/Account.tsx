"use client";

import { Fragment, ReactNode, useEffect, useState } from "react";
import { Badge, Button } from "../shared";
import { WIT_DATA } from "@/utils/template-demo-data";
import { Icon, IconButton } from "../icons";
import { Avatar } from "../core/avatar";
import { NeedHelp } from "../booking/need-help";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { logoutAction } from "@/redux/auth/authThunks";
import { useRouter } from "@/translations-engine/routing";
import { IBooking, ITourThumbnail } from "@/utils/interface-frontend";
import { EBookingCancellationReason, EBookingStatus } from "@/utils/interface-database";
import { setManageBookingPopup, setVoucherPopup } from "@/redux/booking/bookingSlice";
import { CancelBooking } from "@/app/[locale]/Client/CancelTour/components/FormCancellation";
import { useLocale } from "next-intl";

export default function Account({ onBack, onRebook, onPay, onView, onHelp, onExplore, onSaved, tabbed, pastBookings, upcomingBookings, tours }: {
  onBack: () => void;
  onRebook: (b: any) => void;
  onPay: (b: any) => void;
  onView: (b: any) => void;
  onHelp: () => void;
  onExplore: () => void;
  onSaved: () => void;
  tabbed: boolean;
  pastBookings: IBooking[],
  upcomingBookings: IBooking[],
  tours: ITourThumbnail[]
}) {

  const authUser = useAppSelector(state => state.auth.user)
  const authManage = useAppSelector(state => state.booking.manageBooking)
  // const authUserDB = useAppSelector(state => state.auth.userDB)
  // console.log("authUserDB::::::", authUserDB);

  const D = WIT_DATA;
  const U = D.USER;
  // const B = D.BOOKINGS;
  // const T = D.ALL_TOURS;
  // const T = WIT_DATA.TOURS;
  const T = tours;
  // const NeedHelp = window.NeedHelp;
  // const NeedHelp = true;
  /* Wire the dashboard to the booking actually made this session (brief P1 —
     the confirmation and "next walk" must never disagree). */
  /* QA: 'fresh-user' tweak shows the first-visit Trips state (§C.3) */
  // const fresh = !!(window.WIT_QA && window.WIT_QA.freshUser);
  const fresh = authUser === null;
  // let upcoming = fresh ? [] : B.upcoming;
  // let upcoming = WIT_DATA.TOURS;
  // upcoming = [];
  // console.log("upcoming::::", upcoming);
  let upcoming = upcomingBookings;


  /*try {
    const last = fresh ? null : JSON.parse(localStorage.getItem('WIT_LAST_BOOKING') || 'null');
    if (last && last.ref && !B.upcoming.some(x => x.ref === last.ref)) upcoming = [last].concat(upcoming);
  } catch (e) { }
  

  console.log("past:::::", past);*/

  const past = fresh
    ?
    []
    :
    // B.past
    pastBookings
    ;

  /* Manage-sheet edits (party/cancel) live per-session; the session booking also
     persists into WIT_LAST_BOOKING so Trips and confirmation agree. */
  // const [manageRef, setManageRef] = useState(null);
  const [mods, setMods] = useState({});
  // upcoming = upcoming.map(b => (mods[b.ref] ? { ...b, ...mods[b.ref] } : b));
  // const manageB = manageRef ? upcoming.find(x => x.ref === manageRef) : null;
  // const manageB = manageRef;
  const persistMod = (ref: string, patch: any) => {
    // setMods(m => ({ ...m, [ref]: Object.assign({}, m[ref], patch) }));
    // try { const last = JSON.parse(localStorage.getItem('WIT_LAST_BOOKING') || 'null'); if (last && last.ref === ref) { Object.assign(last, patch); localStorage.setItem('WIT_LAST_BOOKING', JSON.stringify(last)); } } catch (e) { }
  };
  /* named-ticket details state per upcoming card (QA 'mixed' shows done+locked) */
  // const qaNames = window.WIT_QA && window.WIT_QA.names;
  const qaNames = 'mixed';
  const [sheetB, setSheetB] = useState(null);
  const [voucherB, setVoucherB] = useState(null);
  const [doneRefs, setDoneRefs] = useState({});
  const [reviewB, setReviewB] = useState(null);
  const [reviewedRefs, setReviewedRefs] = useState({});
  const namesStateFor = (b: any, tour: any, idx: number) => {
    if (b.status === 'Cancelled') return null;
    // const p = D.policyFor ? D.policyFor(tour) : {};
    const p = {};
    // if (!p.participantDetails || p.participantDetails === 'none') return null;
    // return null;
    if (qaNames === 'mixed') return idx === 0 ? 'done' : 'locked';
    if (qaNames === 'due') return 'due';
    // if (doneRefs[b.ref] || b.namesDone) return 'done';
    return "done";
    if (b.namesLocked) return 'locked';
    /* details are captured right at confirmation (no-skip sheet) — 'due' survives
       only for a booking that genuinely lacks them (closed mid-flow / reload edge) */
    return b.needsNames ? 'due' : 'done';
  };

  const dispatch = useAppDispatch();
  const router = useRouter()

  const manageBooking = useAppSelector(state => state.booking.manageBooking)

  const logout = async () => {
    await dispatch(logoutAction())
    router.refresh()
    // router.push(`/`) // do not include this, it will keep the cache
  }

  const language = useLocale();

  const CancelBookingDo = async () => {

    dispatch(setManageBookingPopup({
      cancelling: true,
      errorMessage: ""
    }))

    const details = await CancelBooking({
      booking_id: authManage.booking?.booking_id as string,
      cancellation_reason: EBookingCancellationReason.OTHER_REASON,
      other_reason: "",
      language: language
    });

    console.log("Details after cancelling::::", details);

    dispatch(setManageBookingPopup({
      cancelling: false
    }))

    if (!details.ok) {
      dispatch(setManageBookingPopup({
        errorMessage: details.message,
        saved: "error-cancelling"
      }))
    }
    else {
      // setSaved('cancelled');
      dispatch(setManageBookingPopup({
        saved: "cancelled",
        add_cancelled_bookings_id: manageBooking.booking?.booking_id,
      }))
    }
  }


  return <>


    <div style={{ height: '100%', position: 'relative', overflow: 'hidden', background: 'var(--color-bg)' }}>
      <div data-scroll="column" style={{ height: '100%', overflowY: 'auto', overflowX: 'hidden', scrollbarWidth: 'none', paddingBottom: 30 }}>
        {/* navy profile header */}
        <header className="wit-bleed" style={{ background: 'linear-gradient(160deg, var(--wit-navy-700), var(--wit-navy-900))', padding: 'calc(env(safe-area-inset-top) + 14px) 20px 22px', color: '#fff' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
            {tabbed ? <span aria-hidden="true" style={{ width: 32 }} /> : <IconButton icon="chevron-left" label="Back" size="sm" variant="glass" onClick={onBack} />}
            <span style={{ fontSize: 14, fontWeight: 700 }}>My trips</span>
            <IconButton icon="edit" label="Settings" size="sm" variant="glass" />
          </div>
          <div className="avatar-wrap-name-email" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <Avatar name={
              // U.name
              authUser?.user_metadata.full_name ? authUser?.user_metadata.full_name : authUser?.email.split('@')[0]
            } size={"lg"} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 21, fontWeight: 800, letterSpacing: '-0.01em' }}>{
                authUser?.user_metadata.full_name ? authUser?.user_metadata.full_name : authUser?.email.split('@')[0]
              }</div>
              <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,.72)', marginTop: 2 }}>{
                // U.email
                authUser?.email
              }</div>
            </div>
          </div>
          {/* trip stats — loyalty tiers deferred to phase 2 (consolidated brief) */}
          <div style={{ marginTop: 18, background: 'rgba(255,255,255,.08)', border: '1px solid rgba(255,255,255,.14)', borderRadius: 'var(--radius-lg)', padding: '6px 16px' }}>
            <div style={{ display: 'flex' }}>
              <StatPill value={
                // upcoming.filter(x => x.status !== 'Cancelled').length
                10
              } label="Upcoming" />
              <StatPill value={past.length} label="Walks taken" />
            </div>
          </div>
        </header>

        {/* upcoming */}
        <section style={{ paddingTop: 24 }}>
          <SectionTitle>Upcoming walks</SectionTitle>
          <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            {upcoming.length ? upcoming.map((b, idx) => (
              <BookingCard key={
                // b.ref
                `index-${idx}`
              } b={b} tour={
                // T[b.tourId]
                // T[0]
                T.find((t: ITourThumbnail) => t.id === b.tourId) as ITourThumbnail
              } upcoming onRebook={onRebook} onPay={onPay} onView={onView} onVoucher={
                // setVoucherB
                () => {
                  dispatch(
                    setVoucherPopup({
                      showPopup: true,
                      booking: b,
                      tour: T[0]
                    })
                  )
                }
              } onReview={() => { }} onManage={() => {
                // window.WIT_TRACK && window.WIT_TRACK('manage_open', { ref: b.ref }); setManageRef(b.ref); 

                dispatch(
                  setManageBookingPopup({
                    booking: b,
                    tour: T.find((t: ITourThumbnail) => t.id === b.tourId) as ITourThumbnail,
                    view: "main",
                    saved: null
                  })
                )
              }} namesState={
                "locked"
                // namesStateFor(b, T[b.tourId], idx)
              } onAddDetails={() => {
                // window.WIT_TRACK && window.WIT_TRACK('traveller_details_open', { ref: b.ref }); setSheetB(b); 
              }} />
            )) : (
              <div style={{ background: 'var(--wit-gray-50)', border: '1px dashed var(--color-border-strong)', borderRadius: 'var(--radius-lg)', padding: '22px 20px', textAlign: 'center' }}>
                <div style={{ fontSize: 14.5, fontWeight: 700, color: 'var(--wit-navy-800)' }}>No walk booked yet</div>
                <div style={{ fontSize: 13, color: 'var(--color-text-subtle)', margin: '4px 0 14px' }}>Your next adventure is one tap away.</div>
                <Button variant="accent" size="md" rightIcon="arrow-right" onClick={onExplore}>Find your walk</Button>
              </div>
            )}
          </div>
        </section>

        {/* quick actions */}
        <section style={{ paddingTop: 26 }}>
          <div style={{ padding: '0 20px', display: 'flex', gap: 12 }}>
            <QuickTile icon="heart" label="Saved walks" sub={
              // `${fresh ? 0 : (window.WIT_WISH ? window.WIT_WISH.count() : 0)} saved`
              `966 saved`
            } onClick={onSaved || onExplore} />
            <QuickTile
              icon="ticket"
              label="Payment"
              onClick={() => { }}
              sub={fresh ? 'Add at checkout' : U.saved.card} />
            <QuickTile icon="message" label="Get help" sub="We reply fast" onClick={onHelp} />
          </div>
        </section>

        {/* rebook — past walks (hidden for a brand-new traveller) */}
        {past.length > 0 && (
          <section style={{ paddingTop: 28 }}>
            <SectionTitle action={<button onClick={onExplore} style={{ background: 'none', border: 'none', color: 'var(--wit-navy-600)', fontSize: 13.5, fontWeight: 700, cursor: 'pointer' }}>See all</button>}>Book it again</SectionTitle>
            <div style={{ padding: '0 20px 0', fontSize: 13.5, color: 'var(--color-text-muted)', margin: '-6px 0 12px', display: 'flex', alignItems: 'center', gap: 7 }}>
              <Icon name="sparkles" size={14} color="var(--wit-yellow-600)" />Loved these last time — same details, ready to go.
            </div>
            <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              {past.map(b => (
                <BookingCard
                  key={b.ref}
                  upcoming={false}
                  namesState="done"
                  onAddDetails={() => { }}
                  onManage={() => { }}
                  onVoucher={() => { }}
                  b={
                    // reviewedRefs[b.ref] ? { ...b, reviewed: true } : b
                    b
                  } tour={
                    // T[b.tourId]
                    T[0]
                  } onRebook={onRebook} onPay={onPay} onView={onView} onReview={(bb) => {
                    // window.WIT_TRACK && window.WIT_TRACK('review_open', { ref: bb.ref }); setReviewB(bb); 
                  }} />
              ))}
            </div>
          </section>
        )}

        {/* saved details for fast checkout */}
        <section style={{ paddingTop: 28 }}>
          <SectionTitle>Saved for fast checkout</SectionTitle>
          <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {(fresh ? [['message', 'Contact', U.email]] : [['user', 'Travellers', U.saved.traveler], ['ticket', 'Payment method', U.saved.card], ['message', 'Contact', U.email]]).map(([ic, k, v]) => (
              <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: '13px 14px' }}>
                <span style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--wit-gray-100)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name={ic} size={16} color="var(--wit-navy-600)" /></span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '.04em', textTransform: 'uppercase', color: 'var(--color-text-subtle)' }}>{k}</div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--wit-navy-800)', marginTop: 1 }}>{v}</div>
                </div>
                <Icon name="edit" size={16} color="var(--wit-gray-400)" />
              </div>
            ))}
          </div>
        </section>

        {NeedHelp && <NeedHelp
          title="Questions before your next walk?"
        // blurb="Your details are saved, so rebooking takes seconds. Need a hand choosing? A local is one tap away." 
        />}

        <div style={{ padding: '26px 20px 0' }}>
          <button style={{ width: '100%', height: 50, borderRadius: 'var(--radius-pill)', border: '1px solid var(--color-border-strong)', background: 'var(--color-surface)', color: 'var(--wit-navy-700)', fontSize: 15, fontWeight: 700, cursor: 'pointer' }}
            onClick={() => {
              logout()
            }}
          >
            Sign out
          </button>
        </div>
      </div>
      {
        // voucherB && window.WIT_VoucherSheet && createElement(window.WIT_VoucherChooser || window.WIT_VoucherSheet, { b: voucherB, tour: T[voucherB.tourId], onClose: () => setVoucherB(null) })
      }

      {
        manageBooking.booking && <ManageSheet
          b={manageBooking.booking}
          tour={
            // T[manageB.tourId]
            // T[0]
            manageBooking.tour
          } namesState={
            // namesStateFor(manageB, T[manageB.tourId], 0)
            ""
          } onClose={() => {
            // setManageRef(null)
            dispatch(setManageBookingPopup({
              booking: null
            }))
          }} onApplyParty={(newParty, delta, left) => {
            //window.WIT_TRACK && window.WIT_TRACK('manage_party', { ref: manageB.ref, delta }); persistMod(manageB.ref, { party: newParty, seatsLeft: left }); 
          }} onCancelBooking={() => {
            // window.WIT_TRACK && window.WIT_TRACK('manage_cancel', { ref: manageB.ref }); persistMod(manageB.ref, { status: 'Cancelled' }); 

            CancelBookingDo()

          }} onMoved={(patch) => {
            // persistMod(manageB.ref, patch); 
          }} onHelp={() => {
            // setManageRef(null);
            dispatch(setManageBookingPopup({
              booking: null
            }))
            onHelp && onHelp();
          }} />}


      {sheetB && <DetailsSheet b={sheetB} tour={
        // T[sheetB.tourId]
        T[0]
      } onClose={() => setSheetB(null)} onSaved={() => {

        // setDoneRefs(r => Object.assign({}, r, { [sheetB.ref]: true })); try { const last = JSON.parse(localStorage.getItem('WIT_LAST_BOOKING') || 'null'); if (last && last.ref === sheetB.ref) { last.namesDone = true; delete last.needsNames; localStorage.setItem('WIT_LAST_BOOKING', JSON.stringify(last)); } } catch (e) { } setSheetB(null); 

      }} />}
      {reviewB && <ReviewSheet b={reviewB} tour={
        // T[reviewB.tourId]
        T[0]
      } onClose={() => setReviewB(null)} onDone={(pid) => {
        // window.WIT_TRACK && window.WIT_TRACK('review_platform', { ref: reviewB.ref, platform: pid }); setReviewedRefs(r => Object.assign({}, r, { [reviewB.ref]: true })); setReviewB(null); 
      }} />}
    </div>
  </>
}

export function AccountWrap({ pastBookings, upcomingBookings, tours }: { pastBookings: IBooking[], upcomingBookings: IBooking[], tours: ITourThumbnail[] }) {
  return <>
    <div style={{ flex: 1, minHeight: 0, animation: 'wit-screen .28s cubic-bezier(.22,1,.36,1)' }}>
      <Account
        onBack={() => { }}
        onExplore={() => { }}
        onSaved={() => { }}
        onHelp={() => { }}
        onRebook={() => {

        }}
        onPay={() => { }}
        onView={() => { }}
        tabbed={true}
        pastBookings={pastBookings}
        upcomingBookings={upcomingBookings}
        tours={tours}
      />
    </div>
  </>
}




function StatPill({ value, label }: { value: number, label: string }) {
  return (
    <div style={{ flex: 1, textAlign: 'center' }}>
      <div style={{ fontSize: 19, fontWeight: 800, color: '#fff', letterSpacing: '-0.01em' }}>{value}</div>
      <div style={{ fontSize: 11, color: 'rgba(255,255,255,.72)', marginTop: 2 }}>{label}</div>
    </div>
  );
}


function SectionTitle({ children, action }: {
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', padding: '0 20px', marginBottom: 12 }}>
      <h2 style={{ fontSize: 18, fontWeight: 800, color: 'var(--wit-navy-800)', margin: 0 }}>{children}</h2>
      {action}
    </div>
  );
}


function BookingCard({ b, tour, upcoming, onRebook, onPay, onView, onReview, onVoucher, onManage, namesState, onAddDetails }: {
  b: IBooking;
  tour: ITourThumbnail;
  upcoming: boolean;
  onRebook: (tour: ITourThumbnail) => void;
  onPay: (tour: ITourThumbnail) => void;
  onView: (tour: ITourThumbnail) => void;
  onReview: (booking: IBooking) => void;
  onVoucher: (booking: IBooking) => void;
  onManage: (booking: IBooking, tour: ITourThumbnail) => void;
  namesState: 'due' | 'done' | 'locked';
  onAddDetails: () => void;
}) {

  // console.log("tour::::", tour);

  const manageState = useAppSelector(state => state.booking.manageBooking)

  const reserved = b.status === EBookingStatus.RESERVED;
  // const cancelled = b.status === EBookingStatus.CANCELLED;
  const [cancelled, setCancelled] = useState(b.status === EBookingStatus.CANCELLED);
  const [countdown, setCountdown] = useState('');
  const [isExpired, setIsExpired] = useState(false);
  const [formattedTime, setFormattedTime] = useState('');

  // checking last cancelled
  useEffect(() => {
    if (manageState.cancelled_bookings_ids.includes(b.booking_id)) {
      setCancelled(true)
    }
  }, [manageState.cancelled_bookings_ids]);

  useEffect(() => {
    /**
     * For reserved we do counter
     */
    if (!reserved || !b?.datetime_reserved_expiration) return;

    const expirationTime = new Date(b.datetime_reserved_expiration).getTime();

    // Format the absolute local time string (e.g., "3:56 PM")
    const targetDate = new Date(expirationTime);
    const timeStr = targetDate.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });
    setFormattedTime(timeStr);

    // Ticking countdown interval (updates every second)
    const updateTimer = () => {
      const now = new Date().getTime();
      const difference = expirationTime - now;

      if (difference <= 0) {
        setIsExpired(true);
        setCountdown('expired');
        clearInterval(timerInterval);
      } else {
        const totalMinutes = Math.floor(difference / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);

        setCountdown(`in ${totalMinutes}m ${seconds < 10 ? '0' : ''}${seconds}s`);
      }
    };

    updateTimer(); // Run immediately on mount
    const timerInterval = setInterval(updateTimer, 1000);

    return () => clearInterval(timerInterval);
  }, [reserved, b?.datetime_reserved_expiration]);

  // const badgeTone = cancelled ? 'neutral' : reserved ? 'neutral' : (upcoming || b.status === EBookingStatus.CONFIRMED) ? 'success' : 'neutral';
  const getBadgeTone = () => {
    // return 'success';
    if (cancelled) return 'neutral';
    if (reserved) return 'neutral';
    if (upcoming || b.status === EBookingStatus.CONFIRMED) return 'success';
    return 'neutral';
  }

  return (
    <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', boxShadow: 'var(--shadow-xs)' }}>
      <div style={{ display: 'flex', gap: 12, padding: 12 }}>
        <img src={tour.image} alt="" style={{ width: 76, height: 76, borderRadius: 'var(--radius-md)', objectFit: 'cover', flex: 'none' }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            {/* reserved = a status, not an alarm — neutral outline, yellow stays on actions */}
            <Badge tone={getBadgeTone()} size="sm" icon={cancelled ? 'x' : reserved ? 'clock' : upcoming ? 'check' : undefined}>{
              cancelled ?
                "CANCELLED"
                :
                reserved
                  ?
                  `Reserved · confirm due ${formattedTime} (${isExpired ? 'Expired' : countdown})`
                  :
                  b.status
            }</Badge>
            {!upcoming && !b.reviewed && <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--wit-yellow-700)' }}>Leave a review</span>}
          </div>
          <div style={{ fontSize: 14.5, fontWeight: 700, color: 'var(--wit-navy-800)', lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{tour.title}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: 'var(--color-text-subtle)', marginTop: 5 }}>
            <Icon name="calendar" size={13} color="var(--wit-gray-500)" />{b.date} · {b.party}
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, padding: '0 12px 12px' }}>
        {upcoming ? (cancelled ? (
          <Fragment>
            <Button variant="accent" size="sm" leftIcon="calendar" onClick={() => {
              onRebook(tour);
            }} style={{ flex: 1 }}>Book again — pick a date</Button>
            <Button variant="secondary" size="sm" onClick={() => onView(tour)}>View walk</Button>
          </Fragment>
        ) : reserved ? (
          <Fragment>
            <Button variant="accent" size="sm" leftIcon="lock" onClick={() => (onPay || onRebook)(tour)} style={{ flex: 1 }}>{`Complete payment · ${b.due}`}</Button>
            <Button variant="secondary" size="sm" onClick={() => onView(tour)}>View</Button>
          </Fragment>
        ) : (
          <Fragment>
            <Button variant="primary" size="sm" leftIcon="ticket" onClick={() => {
              (onVoucher ? onVoucher(b) : onView(tour))
            }} style={{ flex: 1 }}>View voucher</Button>
            <Button variant="secondary" size="sm" onClick={() => {
              onManage(b, tour);
            }}>Manage</Button>
          </Fragment>
        )) : (
          <Fragment>
            {/* rebooking picks a fresh date first — never an instant charge */}
            <Button variant="accent" size="sm" leftIcon="calendar" onClick={() => onRebook(tour)} style={{ flex: 1 }}>Rebook — pick a date</Button>
            {!b.reviewed && <Button variant="secondary" size="sm" leftIcon="star" onClick={() => onReview && onReview(b)}>Review</Button>}
          </Fragment>
        )}
      </div>
      {/*reserved && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '9px 12px', background: 'var(--wit-gray-50)', borderTop: '1px solid var(--color-border)', fontSize: 12.5, fontWeight: 600, color: 'var(--wit-navy-800)' }}>
          <Icon name="clock" size={14} color="var(--wit-navy-600)" style={{ flex: 'none' }} />{
            b.status === EBookingStatus.ERROR_CREATING_BOKUN_RESERVATION ? `Pay by b.payBy need to be set to keep your spots — free cancellation until then.` : `We'll charge your card 3 days before the walk — cancel free until ${(
              // window.WIT_DATA.policyFor 
              1 === 1
                ?
                // window.WIT_DATA.policyFor(tour).cancelHours 
                24
                : 24)}h before.`
          }
        </div>
      )*/}
      {/* named-ticket traveller details — same visual family as the payment-due row */}
      {namesState === 'due' && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 12px', background: 'var(--wit-warning-bg)', borderTop: '1px solid var(--wit-yellow-200)' }}>
          <Icon name="user" size={14} color="var(--wit-warning)" style={{ flex: 'none' }} />
          <span style={{ flex: 1, fontSize: 12.5, fontWeight: 700, color: 'var(--wit-navy-800)' }}>Traveller details required — the venue needs them to issue your tickets</span>
          <Button variant="primary" size="sm" onClick={onAddDetails}>Add details</Button>
        </div>
      )}
      {namesState === 'done' && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '9px 12px', background: 'var(--wit-gray-50)', borderTop: '1px solid var(--color-border)', fontSize: 12.5, fontWeight: 600, color: 'var(--wit-navy-800)' }}>
          <Icon name="check-circle" size={14} color="var(--wit-success)" style={{ flex: 'none' }} />Traveller details complete — {b.party}
        </div>
      )}
      {namesState === 'locked' && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '9px 12px', background: 'var(--wit-gray-50)', borderTop: '1px solid var(--color-border)', fontSize: 12.5, fontWeight: 600, color: 'var(--wit-navy-800)' }}>
          <Icon name="lock" size={14} color="var(--wit-navy-600)" style={{ flex: 'none' }} />Names are confirmed with the venue — need a change? Contact us and we’ll try.
        </div>
      )}
    </div>
  );
}


function QuickTile({ icon, label, sub, onClick }: {
  icon: string
  label: string
  sub: string
  onClick: () => void
}) {
  return (
    <button onClick={onClick} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-start', background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: '14px 14px', cursor: 'pointer', textAlign: 'left', minHeight: 92 }}>
      <span style={{ width: 38, height: 38, borderRadius: 'var(--radius-md)', background: 'var(--wit-yellow-50)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={19} color="var(--wit-yellow-600)" strokeWidth={2.2} />
      </span>
      <span>
        <span style={{ display: 'block', fontSize: 14, fontWeight: 700, color: 'var(--wit-navy-800)' }}>{label}</span>
        <span style={{ display: 'block', fontSize: 12, color: 'var(--color-text-subtle)', marginTop: 1 }}>{sub}</span>
      </span>
    </button>
  );
}



function ManageSheet({ b, tour, namesState, onClose, onApplyParty, onCancelBooking, onMoved, onHelp }: {
  b: any
  tour: any
  namesState: any
  onClose: () => void
  onApplyParty: (party: string, delta: number, priceDiff: number) => void
  onCancelBooking: () => void
  onMoved: (data: { date: string; optionId: string; dayIdx: number | null; time: string | null; seatsLeft: number }) => void
  onHelp: () => void
}) {

  const dispatch = useAppDispatch();
  const manageState = useAppSelector(state => state.booking.manageBooking);

  const D = WIT_DATA;
  const AV = D.AVAILABILITY;
  // const pol = D.policyFor ? D.policyFor(tour) : { cancelHours: 24 };
  const pol = { cancelHours: 24, policyNote: "policyNote" };
  // const p0 = partyCounts(b.party);
  const p0 = { adults: 1, children: 0, infants: 3 };
  const inf = +((/(\d+)\s*Infant/i.exec(b.party || '') || [])[1] || 0);
  const [a, setA] = useState(p0.adults);
  const [c, setC] = useState(p0.children);
  // const [view, setView] = useState('main');
  // let view: "main" | "cancel" | "move" = 'main';
  /*let view: any = 'main';
  if (manageState.showCancelScreen === true) {
    view = 'cancel';
  }*/

  // const [saved, setSaved] = useState<any>(null);
  // let saved: "cancelled" | "party" | null = null;
  const [capHit, setCapHit] = useState(false);
  const [dayIdx, setDayIdx] = useState<any>(null);
  const [optId, setOptId] = useState(b.optionId || 'small');
  const [slotTime, setSlotTime] = useState<any>(null);
  const [moveDone, setMoveDone] = useState({
    label: '',
    diff: 0
  });
  useEffect(() => { const k = (e: any) => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);
  /* option-aware pricing — mirrors the availability sheet: per-person options
     adjust the unit price, private groups price by tier for the whole party */
  // const P0 = D.PRICING.unit(tour.price);
  const P0 = { adult: 120, child: 40, infant: 0 };
  // const opts = D.optionsFor ? D.optionsFor(tour) : (tour.options || []);
  const opts = (tour.options || []);
  const bookedOpt = opts.find((o: any) => o.id === (b.optionId || 'small')) || opts[0] || null;
  const tierFor = (o: any, n: number) => { const ts = (o && o.tiers) || []; for (let i = 0; i < ts.length; i++) if (n <= ts[i][0]) return ts[i]; return ts.length ? ts[ts.length - 1] : null; };
  // const priceFor = (o:any, ad:number, ch:number) => { if (!o) return P0.adult * ad + P0.child * ch; if (o.kind === 'flat') { const t = tierFor(o, Math.max(ad + ch, 1)); return t ? t[1] : (o.price || 0); } const ua = P0.adult + (o.add || 0); return ua * ad + (Math.round(ua * 50) / 100) * ch; };
  // const fmt = (n:number) => D.CUR ? D.CUR.fmt(n, 0) : '€' + Math.round(n);
  const fmt = (n: number) => '€' + Math.round(n);
  const cap = (tour && tour.capacity) || 15;
  /* seats still open on the booked departure — ops snapshot on booking seeds
     (live engine in production); session bookings default to a tight 3 */
  const seatsLeft = typeof b.seatsLeft === 'number' ? b.seatsLeft : 3;
  const total0 = p0.adults + p0.children;
  const maxTotal = Math.min(cap - inf, total0 + seatsLeft);
  const guests = a + c;
  const delta = guests - total0;
  const changed = a !== p0.adults || c !== p0.children;
  // const diffParty = priceFor(bookedOpt, a, c) - priceFor(bookedOpt, p0.adults, p0.children);
  const diffParty = Math.round(Math.random() * 100);
  // const est = fmt(Math.abs(diffParty));
  const est = 23;
  const newParty = [a + (a > 1 ? ' Adults' : ' Adult'), c ? c + (c > 1 ? ' Children' : ' Child') : '', inf ? inf + (inf > 1 ? ' Infants' : ' Infant') : ''].filter(Boolean).join(' · ');
  const locked = namesState === 'locked';
  const inc = (set: any, val: number) => {
    // if (guests + 1 > maxTotal) { setCapHit(true); window.WIT_TRACK && window.WIT_TRACK('manage_cap_hit', { ref: b.ref, seatsLeft }); return; } set(val + 1); 
  };
  const dec = (set: any, val: number, min: number) => { if (val <= min) return; set(val - 1); setCapHit(false); };
  const stepBtn = (dim: boolean) => ({ width: 32, height: 32, borderRadius: '50%', border: '1px solid var(--color-border-strong)', background: 'var(--color-surface)', color: dim ? 'var(--wit-gray-300)' : 'var(--wit-navy-700)', fontSize: 17, fontWeight: 700, cursor: 'pointer', lineHeight: 1, flex: 'none' });
  const card = { background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: '14px 14px' };
  const Step = ({ label, sub, val, min, set }: {
    label: string;
    sub: string;
    val: number;
    min: number;
    set: (val: number) => void;
  }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 0 0', marginTop: 11, borderTop: '1px solid var(--color-border)' }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--wit-navy-800)' }}>{label}</div>
        <div style={{ fontSize: 11.5, color: 'var(--color-text-subtle)', marginTop: 1 }}>{sub}</div>
      </div>
      <button aria-label={'Fewer ' + label} disabled={val <= min} onClick={() => dec(set, val, min)} style={{ ...stepBtn(val <= min), cursor: val <= min ? 'default' : 'pointer' }}>−</button>
      <span style={{ minWidth: 18, textAlign: 'center', fontSize: 15.5, fontWeight: 800, color: 'var(--wit-navy-800)' }}>{val}</span>
      {/* + stays tappable at the limit — tapping explains why instead of dying silently */}
      <button aria-label={'More ' + label} aria-disabled={guests >= maxTotal} onClick={() => inc(set, val)} style={stepBtn(guests >= maxTotal)}>+</button>
    </div>
  );
  const doneBlock = (title: string, text: string, type: "success" | "error" = "success") => (
    <div style={{ textAlign: 'center', padding: '16px 4px 4px' }}>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
        {type === "success" && <Icon name="check-circle" size={40} color="var(--wit-success)" />}
        {type === "error" && <Icon name="x" size={40} color="var(--wit-danger)" />}
      </div>
      <div style={{ fontSize: 17, fontWeight: 800, color: 'var(--wit-navy-800)' }}>{title}</div>
      <p style={{ fontSize: 13.5, lineHeight: 1.55, color: 'var(--color-text-muted)', margin: '6px auto 0', maxWidth: 300 }}>{text}</p>
    </div>
  );
  /* --- inline move: live availability without leaving Trips --- */
  const chips = AV ? AV.nextDays(10) : [];
  // const opt = opts.find(o => o.id === optId) || bookedOpt;
  const opt = bookedOpt;
  const flat = !!(opt && opt.kind === 'flat');
  const need = total0;
  const withState = (arr: any) => arr.map((s: any) => { if (dayIdx !== 0) return s; const hm = s.time.split(':'); const t = new Date(); t.setHours(+hm[0], +hm[1], 0, 0); return { ...s, departed: t <= new Date() }; });
  const slots = (AV && dayIdx != null && opt) ? withState(AV.slotsForOption(tour.id, dayIdx, opt.id)) : [];
  const okSlot = (s: any) => !s.soldOut && !s.departed && (flat || s.left >= need);
  const slot = slotTime != null ? (slots.find((s: any) => s.time === slotTime && okSlot(s)) || null) : null;
  // const diff = opt ? priceFor(opt, p0.adults, p0.children) - priceFor(bookedOpt, p0.adults, p0.children) : 0;
  const diff = Math.random() > .5 ? 100 : 0;
  const dChip = dayIdx != null ? chips[dayIdx] : null;
  const dateLbl = dChip ? dChip.weekday + ', ' + dChip.month + ' ' + dChip.day : '';
  const diffLine = diff === 0 ? 'Free move — same price.' : diff > 0 ? '≈ ' + fmt(diff) + ' to pay — charged to your saved card. Exact amount on your updated receipt.' : '≈ ' + fmt(-diff) + ' refunded to your original payment method. Exact amount on your updated receipt.';
  const confirmMove = () => {
    /*if (!slot) return;
    window.WIT_TRACK && window.WIT_TRACK('manage_move', { ref: b.ref, dayIdx, time: slot.time, opt: opt.id });
    setMoveDone({ label: dateLbl + ' · ' + slot.time + (bookedOpt && opt.id !== bookedOpt.id ? ' · ' + opt.name : ''), diff });
    setSaved('moved');
    onMoved({ date: dateLbl + ' · ' + slot.time, optionId: opt.id, dayIdx, time: slot.time, seatsLeft: flat ? 0 : Math.max(0, (slot.left || 0) - need) });*/
  };



  const helpLink = <button onClick={onHelp} style={{ background: 'none', border: 'none', padding: 0, font: 'inherit', fontWeight: 700, color: 'var(--wit-navy-600)', textDecoration: 'underline', cursor: 'pointer' }}>message us</button>;

  let body = <></>

  console.log("manageState.view::::", manageState.view);

  if (manageState.saved === "cancelled") {
    body = doneBlock('Booking cancelled', 'Your full refund is on its way to your original payment method — it usually lands within 3–5 business days. A confirmation email is in your inbox.');
  }
  else if (manageState.saved === "moved") {
    body = doneBlock('Booking moved', 'Your walk is now ' + moveDone.label + '. ' + (moveDone.diff === 0 ? 'No price difference — the move was free.' : moveDone.diff > 0 ? 'The ≈ ' + fmt(moveDone.diff) + ' difference goes on your saved card.' : '≈ ' + fmt(-moveDone.diff) + ' goes back to your original payment method.') + ' An updated confirmation is in your inbox.');
  }
  else if (manageState.saved === 'party') {
    body = doneBlock('Party updated — ' + newParty, delta < 0 ? 'Your refund for ' + (-delta) + ' seat' + (-delta > 1 ? 's' : '') + ' goes back to your original payment method — an updated confirmation is in your inbox.' : delta > 0 ? 'The difference was charged to your saved card — an updated confirmation is in your inbox.' : 'Same number of seats — any rate difference is settled on your updated receipt, now in your inbox.');
  }
  else if (manageState.saved === "error-cancelling") {
    body = doneBlock('Error: could not cancel booking', manageState.errorMessage || 'We could not cancel your booking. Please try again later.', "error");

  }
  else if (manageState.view === "cancel") {
    body = <Fragment>
      <div style={card}>
        <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--wit-navy-800)' }}>Cancel this booking?</div>
        <div style={{ fontSize: 13, color: 'var(--color-text-muted)', marginTop: 4, lineHeight: 1.5 }}>{tour.shortTitle || tour.title}<br />{b.date} · {b.party}</div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginTop: 12, padding: '10px 12px', background: 'var(--wit-success-bg)', borderRadius: 'var(--radius-md)' }}>
          <Icon name="check-circle" size={15} color="var(--wit-success)" style={{ flex: 'none', marginTop: 1 }} />
          <span style={{ fontSize: 12.5, lineHeight: 1.5, color: 'var(--wit-navy-800)' }}><b>Full refund.</b> You're inside the free-cancellation window — 100% back to your original payment method, usually within 3–5 business days.</span>
        </div>
      </div>

      <Button variant="primary" loading={manageState.cancelling} size="lg" fullWidth onClick={() => {

        // setSaved('cancelled');
        onCancelBooking();

      }}>Yes, cancel — full refund</Button>

      <Button variant="secondary" size="lg" fullWidth onClick={() => {
        // setView('main')
        dispatch(setManageBookingPopup({
          // showCancelScreen: false
          view: "main"
        }));
      }}>Keep my booking</Button>
    </Fragment>;
  }
  else if (manageState.view === "move") {
    body = <Fragment>
      <div style={{ fontSize: 12.5, lineHeight: 1.5, color: 'var(--color-text-muted)' }}>Same walk, your party of {need}{inf > 0 ? ' (+' + inf + (inf > 1 ? ' infants' : ' infant') + ')' : ''} — pick any date, time or group with space. No change fee; you only settle a price difference if the rate differs.</div>
      <div style={card}>
        <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--wit-navy-800)', marginBottom: 8 }}>Pick a day</div>
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', scrollbarWidth: 'none', margin: '0 -14px', padding: '0 14px' }}>
          {chips.map(dc => {
            const on = dayIdx === dc.index; return (
              <button key={dc.key} onClick={() => { setDayIdx(dc.index); setSlotTime(null); }} style={{ flex: 'none', minWidth: 54, padding: '7px 9px', borderRadius: 'var(--radius-md)', border: '1px solid ' + (on ? 'var(--wit-navy-700)' : 'var(--color-border-strong)'), background: on ? 'var(--wit-navy-700)' : 'var(--color-surface)', color: on ? '#fff' : 'var(--wit-navy-800)', cursor: 'pointer', textAlign: 'center' }}>
                <span style={{ display: 'block', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em', opacity: on ? .8 : .6 }}>{dc.isToday ? 'Today' : dc.isTomorrow ? 'Tmrw' : dc.weekday}</span>
                <span style={{ display: 'block', fontSize: 15, fontWeight: 800, marginTop: 1 }}>{dc.day}</span>
              </button>
            );
          })}
        </div>
        {opts.length > 1 && (
          <Fragment>
            <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--wit-navy-800)', margin: '14px 0 8px' }}>Group</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {opts.map((o: any) => {
                const on = opt && opt.id === o.id; return (
                  <button key={o.id} onClick={() => { setOptId(o.id); setSlotTime(null); }} style={{ padding: '7px 11px', borderRadius: 'var(--radius-pill)', border: '1px solid ' + (on ? 'var(--wit-navy-700)' : 'var(--color-border-strong)'), boxShadow: on ? 'inset 0 0 0 1px var(--wit-navy-700)' : 'none', background: 'var(--color-surface)', fontSize: 12.5, fontWeight: 700, color: 'var(--wit-navy-800)', cursor: 'pointer' }}>{o.name}{bookedOpt && o.id === bookedOpt.id ? ' · current' : ''}</button>
                );
              })}
            </div>
          </Fragment>
        )}
        <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--wit-navy-800)', margin: '14px 0 8px' }}>{dayIdx == null ? 'Times' : 'Times — ' + dateLbl}</div>
        {dayIdx == null ? (
          <div style={{ fontSize: 12.5, color: 'var(--color-text-subtle)' }}>Pick a day above to see live times.</div>
        ) : (
          <Fragment>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {slots.map((s: any) => {
                const off = !okSlot(s); const on = slotTime === s.time && !off; const line = s.departed ? 'Departed' : s.soldOut ? (flat ? 'Booked' : 'Sold out') : flat ? 'Open for your group' : s.left < need ? 'Only ' + s.left + ' left — you need ' + need : s.left === 1 ? 'Last spot' : s.left <= Math.max(2, Math.round((s.cap || 15) * 0.25)) ? 'Only ' + s.left + ' spots left' : s.left + ' spots open'; return (
                  <button key={s.time} disabled={off} onClick={() => setSlotTime(s.time)} style={{ padding: '9px 10px', borderRadius: 'var(--radius-md)', border: '1px solid ' + (on ? 'var(--wit-navy-700)' : 'var(--color-border)'), background: off ? 'var(--wit-gray-50)' : on ? 'var(--wit-navy-700)' : 'var(--color-surface)', color: off ? 'var(--wit-gray-400)' : on ? '#fff' : 'var(--wit-navy-800)', cursor: off ? 'default' : 'pointer', textAlign: 'left' }}>
                    <span style={{ display: 'block', fontSize: 15, fontWeight: 800 }}>{s.time}</span>
                    <span style={{ display: 'block', fontSize: 10.5, fontWeight: 600, marginTop: 2, color: on ? 'rgba(255,255,255,.8)' : off ? 'var(--wit-gray-400)' : 'var(--color-text-subtle)' }}>{line}</span>
                  </button>
                );
              })}
            </div>
            {slots.length > 0 && slots.every((s: any) => !okSlot(s)) && (
              <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginTop: 10, padding: '10px 12px', background: 'var(--wit-warning-bg)', borderRadius: 'var(--radius-md)', fontSize: 12.5, lineHeight: 1.5, color: 'var(--wit-navy-800)' }}>
                <Icon name="users" size={15} color="var(--wit-warning)" style={{ flex: 'none', marginTop: 1 }} />
                <span>Nothing with space for your party of {need} on this day — high demand. Try another day, or {helpLink} and we'll do our best.</span>
              </div>
            )}
          </Fragment>
        )}
      </div>
      {slot && (
        <div style={{ padding: '10px 12px', background: diff > 0 ? 'var(--wit-yellow-50)' : 'var(--wit-success-bg)', borderRadius: 'var(--radius-md)', fontSize: 12.5, lineHeight: 1.5, color: 'var(--wit-navy-800)' }}>
          <b>{dateLbl} · {slot.time}{bookedOpt && opt.id !== bookedOpt.id ? ' · ' + opt.name : ''}</b> — {diffLine}
        </div>
      )}
      <div style={{ opacity: slot ? 1 : .45, pointerEvents: slot ? 'auto' : 'none' }}><Button variant="accent" size="lg" fullWidth onClick={confirmMove}>{slot ? 'Confirm move — ' + dateLbl + ' · ' + slot.time : 'Pick a day and time'}</Button></div>
    </Fragment>
  }
  else {
    body = <Fragment>
      <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', padding: '10px 12px', background: 'var(--wit-gray-50)', borderRadius: 'var(--radius-md)', fontSize: 12.5, lineHeight: 1.5, color: 'var(--wit-navy-800)' }}>
        <Icon name="clock" size={15} color="var(--wit-navy-600)" style={{ flex: 'none', marginTop: 1 }} />
        <span><b>Free changes and cancellation</b> until {pol.cancelHours || 24}h before your walk. Same-day bookings are non-refundable once confirmed.{pol.policyNote ? ' ' + pol.policyNote : ''}</span>
      </div>
      {locked ? (
        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', padding: '10px 12px', background: 'var(--wit-warning-bg)', borderRadius: 'var(--radius-md)', fontSize: 12.5, lineHeight: 1.5, color: 'var(--wit-navy-800)' }}>
          <Icon name="lock" size={15} color="var(--wit-warning)" style={{ flex: 'none', marginTop: 1 }} />
          <span><b>Names are confirmed with the venue</b>, so party changes and cancellation are on request from here — message us and we'll try. WhatsApp is fastest.</span>
        </div>
      ) : (
        <Fragment>
          <div style={card}>
            <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--wit-navy-800)' }}>Change your party</div>
            <div style={{ fontSize: 11.5, lineHeight: 1.5, color: seatsLeft === 0 ? 'var(--wit-warning-text)' : 'var(--color-text-subtle)', marginTop: 3 }}>{seatsLeft === 0 ? 'This departure is sold out — reducing is fine; adding seats needs another date or time.' : seatsLeft <= 3 ? 'Reducing is always fine · only ' + seatsLeft + ' extra seat' + (seatsLeft > 1 ? 's' : '') + ' still open on this departure' : 'Reducing is always fine · extra seats come from this departure’s live availability'}</div>
            <Step label="Adults" sub="13 and up" val={a} min={1} set={setA} />
            <Step label="Children" sub="3–12 · child rate" val={c} min={0} set={setC} />
            {inf > 0 && <div style={{ fontSize: 11.5, color: 'var(--color-text-subtle)', marginTop: 11, paddingTop: 11, borderTop: '1px solid var(--color-border)' }}>{inf} infant{inf > 1 ? 's' : ''} (under 3) stay on the booking — free.</div>}
            {capHit && (
              <div style={{ marginTop: 12, padding: '11px 12px', background: 'var(--wit-warning-bg)', border: '1px solid var(--wit-yellow-200)', borderRadius: 'var(--radius-md)' }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                  <Icon name="users" size={15} color="var(--wit-warning)" style={{ flex: 'none', marginTop: 1 }} />
                  <span style={{ fontSize: 12.5, lineHeight: 1.5, color: 'var(--wit-navy-800)' }}>{seatsLeft === 0 ? (<span><b>This departure is sold out</b> — it's in high demand and every seat is taken. To bring more people, move your booking to a date or time with space, or message us and we'll do our best.</span>) : (<span><b>Only {seatsLeft} extra seat{seatsLeft > 1 ? 's' : ''} open</b> on this departure — it's in high demand. For a bigger group, try another date or time, or message us and we'll do our best.</span>)}</span>
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                  <Button variant="primary" size="sm" leftIcon="calendar" style={{ flex: 1 }} onClick={() => {
                    setCapHit(false);
                    // setView('move');
                    dispatch(setManageBookingPopup({
                      view: "move"
                    }))
                  }}>Try another date</Button>
                  <Button variant="secondary" size="sm" onClick={onHelp}>Message us</Button>
                </div>
              </div>
            )}
            {changed && (
              <div style={{ marginTop: 12, padding: '9px 11px', background: delta <= 0 ? 'var(--wit-success-bg)' : 'var(--wit-yellow-50)', borderRadius: 'var(--radius-md)', fontSize: 12.5, lineHeight: 1.5, color: 'var(--wit-navy-800)' }}>
                {delta !== 0 ? (diffParty !== 0 ? (
                  <span><b>≈ {est} {diffParty < 0 ? 'refunded' : 'to pay'}</b> for {Math.abs(delta)} seat{Math.abs(delta) > 1 ? 's' : ''} — {diffParty < 0 ? 'back to your original payment method' : 'charged to your saved card'}. Estimated at your booked rate — exact amount on your updated receipt.</span>
                ) : (
                  <span><b>Same price</b> — your group's tier already covers {guests} guest{guests > 1 ? 's' : ''}.</span>
                )) : (
                  <span><b>Same number of seats</b> — any difference between adult and child rates is settled on your updated receipt.</span>
                )}
              </div>
            )}
            {changed && <Button variant="accent" size="md" fullWidth style={{ marginTop: 10 }} onClick={() => {
              // setSaved('party'); 
              dispatch(setManageBookingPopup({
                saved: "party"
              }));
              onApplyParty(newParty, delta, Math.max(0, seatsLeft - delta));

            }}>{'Confirm change — ' + newParty}</Button>}
          </div>
          <div style={card}>
            <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--wit-navy-800)' }}>Move to another day</div>
            <div style={{ fontSize: 12.5, color: 'var(--color-text-subtle)', margin: '3px 0 10px', lineHeight: 1.5 }}>Same walk, new date, time or group — pick from live availability right here. No change fee; you only settle any price difference.</div>
            <Button variant="secondary" size="md" fullWidth leftIcon="calendar" onClick={() => {
              // setView('move')
              dispatch(setManageBookingPopup({
                view: "move"
              }))
            }}>Pick a new date or time</Button>
          </div>
          <button onClick={() => {
            // setView('cancel')
            dispatch(setManageBookingPopup({
              view: "cancel"
            }))
            console.log("Cancellation is opening....");
          }} style={{ background: 'none', border: 'none', padding: '2px 0 0', fontSize: 13.5, fontWeight: 700, color: 'var(--wit-error, #b3261e)', cursor: 'pointer', textAlign: 'center' }}>Cancel booking — full refund</button>
        </Fragment>
      )}
    </Fragment>
  }

  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 90 }}>
      <div onClick={onClose} style={{ position: 'absolute', inset: 0, background: 'rgba(10,25,47,.45)' }}></div>
      <div className="wit-sheet" role="dialog" aria-modal="true" aria-label="Manage booking" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, maxHeight: '90%', background: 'var(--color-bg)', borderRadius: '24px 24px 0 0', display: 'flex', flexDirection: 'column', boxShadow: 'var(--shadow-xl)', overflow: 'hidden' }}>
        <div style={{ padding: '14px 16px 10px', background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 10, flex: 'none' }}>
          {manageState.view === 'move' && !manageState.saved && <IconButton icon="chevron-left" label="Back" size="sm" variant="surface" onClick={() => {
            //setView('main')
            dispatch(setManageBookingPopup({
              view: "main"
            }))
          }} />}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 17, fontWeight: 800, color: 'var(--wit-navy-800)' }}>{manageState.view === 'move' && !manageState.saved ? 'Move your walk' : 'Manage booking'}</div>
            <div style={{ fontSize: 12.5, color: 'var(--color-text-muted)', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{tour.shortTitle || tour.title} · {b.date}</div>
          </div>
          <IconButton icon="x" label="Close" size="sm" variant="surface" onClick={onClose} />
        </div>
        <div style={{ overflowY: 'auto', padding: '14px 16px calc(16px + env(safe-area-inset-bottom))', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {body}
          {manageState.saved && <Button variant="accent" size="lg" fullWidth onClick={onClose}>Done</Button>}
        </div>
      </div>
    </div>
  );
}



function DetailsSheet({
  b,
  tour,
  onClose,
  onSaved
}: {
  b: any,
  tour: any,
  onClose: any,
  onSaved: any
}) {
  // const P = window.WIT_Participants;
  const P = {

  };
  const D = WIT_DATA;
  // const pol = D.policyFor ? D.policyFor(tour) : {};
  const pol = {};
  // const mode = (window.WIT_QA && window.WIT_QA.participants === 'dob') ? 'namesDob' : (pol.participantDetails && pol.participantDetails !== 'none' ? pol.participantDetails : 'names');
  const mode = "names";
  // const labels = P.labels(partyCounts(b.party), tour.participantScope === 'all', tour.ageBands);
  const labels = ["Name", "Email", "Password"];
  const [vals, setVals] = useState(() => labels.map(() => ({})));
  const [errs, setErrs] = useState({});
  const save = () => {
    // const e = P.validate(vals, labels, mode); setErrs(e); if (Object.keys(e).length) { window.WIT_TRACK && window.WIT_TRACK('traveller_details_error'); return; } window.WIT_TRACK && window.WIT_TRACK('traveller_details_saved', { n: labels.length }); onSaved(); 
  };

  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 90 }}>
      <div onClick={onClose} style={{ position: 'absolute', inset: 0, background: 'rgba(10,25,47,.45)' }}></div>
      <div className="wit-sheet" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, maxHeight: '88%', background: 'var(--color-bg)', borderRadius: '24px 24px 0 0', display: 'flex', flexDirection: 'column', boxShadow: 'var(--shadow-xl)', overflow: 'hidden' }}>
        <div style={{ padding: '14px 16px 10px', background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 17, fontWeight: 800, color: 'var(--wit-navy-800)' }}>Traveller details</div>
            <div style={{ fontSize: 12.5, color: 'var(--color-text-muted)', marginTop: 2 }}>{tour.shortTitle || tour.title} · {b.date}</div>
          </div>
          <IconButton icon="x" label="Close" size="sm" variant="surface" onClick={onClose} />
        </div>
        <div style={{ overflowY: 'auto', padding: '14px 16px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {
            /*<P.Form labels={labels} mode={mode} values={vals} onChange={setVals} errors={errs} contact={null} note={mode === 'namesDob' ? 'These tickets are nominative — the venue prints each walker’s name and checks date of birth against ID. Enter details exactly as on their ID.' : 'These tickets are nominative — the venue prints each walker’s name on the ticket. Enter names exactly as on their ID.'} />*/
          }
          [P.Form] here but i need to find what is this
        </div>
        <div style={{ padding: '12px 16px calc(12px + env(safe-area-inset-bottom))', background: 'var(--color-surface)', borderTop: '1px solid var(--color-border)' }}>
          <Button variant="accent" size="lg" fullWidth onClick={save}>Save details</Button>
          <div style={{ textAlign: 'center', fontSize: 11.5, lineHeight: 1.5, color: 'var(--color-text-subtle)', marginTop: 7 }}>Required by the venue for every walker — enter names exactly as on ID. Changes after saving are on request, where the venue allows.</div>
        </div>
      </div>
    </div>
  );
}







/* Review chooser — our ratings are aggregated third-party ("independent"), so
   reviews are posted ON the platforms: Tripadvisor & Google accept reviews from
   direct bookings (GYG/Klook only take their own channel's). No rating gate —
   everyone gets the same doors, plus a private line to the team. */
function ReviewSheet({ b, tour, onClose, onDone }: {
  b: any;
  tour: any;
  onClose: () => void;
  onDone: (platformId: string) => void;
}) {
  const D = WIT_DATA;
  const plats = (D.PLATFORMS || []).filter(p => p.id === 'tripadvisor' || p.id === 'google');
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 90 }}>
      <div onClick={onClose} style={{ position: 'absolute', inset: 0, background: 'rgba(10,25,47,.45)' }}></div>
      <div className="wit-sheet" role="dialog" aria-label="Leave a review" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, background: 'var(--color-surface)', borderRadius: '24px 24px 0 0', boxShadow: 'var(--shadow-xl)', padding: '18px 16px calc(16px + env(safe-area-inset-bottom))' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--wit-navy-800)' }}>How was your walk?</div>
            <div style={{ fontSize: 12.5, color: 'var(--color-text-muted)', marginTop: 3 }}>{tour.shortTitle || tour.title} · {b.date}</div>
          </div>
          <IconButton icon="x" label="Close" size="sm" variant="surface" onClick={onClose} />
        </div>
        <p style={{ fontSize: 13, lineHeight: 1.55, color: 'var(--color-text-muted)', margin: '10px 0 4px' }}>Our ratings are independent — they live on review platforms, not on our servers. Pick where to share yours:</p>
        {plats.map(p => (
          <a key={p.id} href={p.url} target="_blank" rel="noopener" onClick={() => onDone(p.id)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '13px 14px', marginTop: 8, borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', background: 'var(--color-bg)', textDecoration: 'none' }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: p.color, flex: 'none' }} />
            <span style={{ flex: 1, minWidth: 0, fontSize: 14.5, fontWeight: 800, color: 'var(--wit-navy-800)' }}>Review on {p.name}</span>
            <span style={{ flex: 'none', fontSize: 11.5, color: 'var(--color-text-subtle)' }}>★ {p.score} · {p.count.toLocaleString()}</span>
            <Icon name="chevron-right" size={15} color="var(--wit-gray-400)" style={{ flex: 'none' }} />
          </a>
        ))}
        <a href={'mailto:' + ((D.CONTACT || {}).email || '') + '?subject=' + encodeURIComponent('About my walk — ' + (b.ref || ''))} style={{ display: 'block', textAlign: 'center', marginTop: 14, fontSize: 13, fontWeight: 700, color: 'var(--wit-navy-600)', textDecoration: 'underline' }}>Rather tell us directly? Email the team</a>
        <p style={{ fontSize: 11.5, lineHeight: 1.5, color: 'var(--color-text-subtle)', textAlign: 'center', margin: '10px 0 0' }}>Share the honest version — we never filter or reward reviews.</p>
      </div>
    </div>
  );
}