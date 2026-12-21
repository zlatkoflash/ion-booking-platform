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
import { EBookingCancellationReason, EBookingStatus, IPaymentMethodRecord } from "@/utils/interface-database";
import {
  // setManageBookingPopup, 
  setVoucherPopup

} from "@/redux/booking/bookingSlice";
// import { CancelBooking } from "@/app/[locale]/Client/CancelTour/components/FormCancellation";
import { useLocale } from "next-intl";
import ManageSheet from "./ManageSheet";
import BookingCard from "./BookingCard";
import { setBookingForReview, setManageBookingPopup, setUpcomingBookings } from "@/redux/booking/bookingSliceManage";
import { CancelBooking } from "@/utils/booking-client";
import { setPaymentMethod, setShowModalEdit } from "@/redux/auth/authSlice";
import { ReviewSheet } from "./ReviewsSheet";

export default function Account({ onBack, onRebook, onPay, onView, onHelp, onExplore, onSaved, tabbed, pastBookings, upcomingBookings, tours, count_upcoming, count_past }: {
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
  tours: ITourThumbnail[],
  count_upcoming: number,
  count_past: number
}) {

  const authUser = useAppSelector(state => state.auth.user)
  // const manageBooking = useAppSelector(state => state.booking.manageBooking)
  const manageBooking = useAppSelector(state => state.bookingManage)
  const authStat = useAppSelector(state => state.userStats);
  const bookingForReview = useAppSelector(state => state.bookingManage.bookingForReview)
  const payment_method = useAppSelector(state => state.auth.payment_method)
  const paymentMethodLabel = (): string => {
    // return payment_method ? `${payment_method.card.brand} ending in ${payment_method.card.last4}` : 'Add at checkout';
    if (!payment_method) return 'Add at checkout';
    if (payment_method.details?.type === "paypal") {
      return `PayPal ${payment_method.details.paypal.payer_email || ''}`
    }
    return `${payment_method.details?.card.brand} ending in ${payment_method.details?.card.last4}`;
  }
  // const authUserDB = useAppSelector(state => state.auth.userDB)
  // console.log("authUserDB::::::", authUserDB);

  const D = WIT_DATA;
  const U = D.USER;
  // const B = D.BOOKINGS;
  // const T = D.ALL_TOURS;
  // const T = WIT_DATA.TOURS;
  // const T = tours;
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
  const upcoming = manageBooking.upcommingBookings.length > 0 ? manageBooking.upcommingBookings : upcomingBookings;
  useEffect(() => {
    console.log("upcomingBookings::::", upcomingBookings);
    dispatch(setUpcomingBookings(upcomingBookings));
  }, [upcomingBookings]);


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
  const [sheetB, setSheetB] = useState<IBooking | null>(null);
  const [voucherB, setVoucherB] = useState(null);
  const [doneRefs, setDoneRefs] = useState({});
  // const [reviewB, setReviewB] = useState(null);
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
      booking_id: manageBooking.booking?.booking_id as string,
      cancellation_reason: EBookingCancellationReason.OTHER_REASON,
      other_reason: "",
      language: language
    });

    console.log("Details after cancelling::::", details);

    dispatch(setManageBookingPopup({
      cancelling: false
    }))

    // return;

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
          <div data-icons-holder-edit="true" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
            {tabbed ? <span aria-hidden="true" style={{ width: 32 }} /> : <IconButton icon="chevron-left" label="Back" size="sm" variant="glass" onClick={onBack} />}
            <span style={{ fontSize: 14, fontWeight: 700 }}>My trips</span>
            <IconButton icon="edit" label="Settings" size="sm" variant="glass" onClick={() => {
              dispatch(setShowModalEdit({
                show: true,
                contentType: "profile"
              }))
            }} />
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
                count_upcoming
              } label="Upcoming" />
              <StatPill value={count_past} label="Walks taken" />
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
                tours.find((t: ITourThumbnail) => t.id === b.tourId) as ITourThumbnail
              } upcoming onRebook={onRebook} onPay={onPay} onView={onView} onVoucher={
                // setVoucherB
                () => {
                  dispatch(
                    setVoucherPopup({
                      showPopup: true,
                      booking: b,
                      tour: tours.find((t: ITourThumbnail) => t.id === b.tourId) as ITourThumbnail
                    })
                  )
                }
              } onReview={() => { }} onManage={(booking: IBooking, tour: ITourThumbnail) => {
                // window.WIT_TRACK && window.WIT_TRACK('manage_open', { ref: b.ref }); setManageRef(b.ref); 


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
              `${authStat.wishListCount} saved`
            } onClick={onSaved || onExplore} />
            <QuickTile
              icon="ticket"
              label="Payment"
              onClick={() => { }}
              sub={
                // fresh ? 'Add at checkout' : U.saved.card
                // payment_method ? `${payment_method.} ending in ${payment_method.card.last4}` : 'Add at checkout'
                paymentMethodLabel()
              } />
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
                    // T[0]
                    tours.find((t: ITourThumbnail) => t.id === b.tourId) as ITourThumbnail
                  } onRebook={onRebook} onPay={onPay} onView={onView}
                  onReview={(bb) => {
                    // window.WIT_TRACK && window.WIT_TRACK('review_open', { ref: bb.ref }); setReviewB(bb); 
                    dispatch(setBookingForReview(bb));
                  }} />
              ))}
            </div>
          </section>
        )}

        {/* saved details for fast checkout */}
        <section style={{ paddingTop: 28 }}>
          <SectionTitle>Saved for fast checkout</SectionTitle>
          <div style={{ padding: "0 20px", display: "flex", flexDirection: "column", gap: 10 }}>
            {(fresh
              ? [["message", "Contact", U.email]]
              : [
                ["user", "Travellers", U.saved.traveler],
                [
                  "ticket", "Payment method", paymentMethodLabel()
                  // U.saved.card
                ],
                [
                  "message", "Contact",
                  // U.email
                  authUser ? authUser.email : ""
                ],
              ]
            ).map(([ic, k, v]) => (
              <div
                key={k}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  background: "var(--color-surface)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "var(--radius-md)",
                  padding: "13px 14px",
                }}
              >
                <span
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: "50%",
                    background: "var(--wit-gray-100)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flex: "none",
                  }}
                >
                  <Icon name={ic} size={16} color="var(--wit-navy-600)" />
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 11.5,
                      fontWeight: 700,
                      letterSpacing: ".04em",
                      textTransform: "uppercase",
                      color: "var(--color-text-subtle)",
                    }}
                  >
                    {k}
                  </div>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: "var(--wit-navy-800)",
                      marginTop: 1,
                    }}
                  >
                    {v}
                  </div>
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
            manageBooking.tour as ITourThumbnail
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
        // T[0]
        tours.find((t: ITourThumbnail) => t.id === sheetB.tourId) as ITourThumbnail
      } onClose={() => setSheetB(null)} onSaved={() => {

        // setDoneRefs(r => Object.assign({}, r, { [sheetB.ref]: true })); try { const last = JSON.parse(localStorage.getItem('WIT_LAST_BOOKING') || 'null'); if (last && last.ref === sheetB.ref) { last.namesDone = true; delete last.needsNames; localStorage.setItem('WIT_LAST_BOOKING', JSON.stringify(last)); } } catch (e) { } setSheetB(null); 

      }} />}
      {bookingForReview && <ReviewSheet b={bookingForReview} tour={
        // T[reviewB.tourId]
        // T[0]
        tours.find((t: ITourThumbnail) => t.id === bookingForReview.tourId) as ITourThumbnail
      } onClose={() => {
        // setReviewB(null)
        dispatch(setBookingForReview(null));
      }} onDone={(pid) => {
        // window.WIT_TRACK && window.WIT_TRACK('review_platform', { ref: reviewB.ref, platform: pid }); setReviewedRefs(r => Object.assign({}, r, { [reviewB.ref]: true })); setReviewB(null); 
      }} />}
    </div>
  </>
}

export function AccountWrap({ pastBookings, upcomingBookings, tours, count_upcoming, count_past, payment_method }: { pastBookings: IBooking[], upcomingBookings: IBooking[], tours: ITourThumbnail[], count_upcoming: number, count_past: number, payment_method: IPaymentMethodRecord | null }) {

  const router = useRouter();
  const dispatch = useAppDispatch();

  useEffect(() => {
    console.log("Payment method:", payment_method);
    dispatch(setPaymentMethod(payment_method));
  }, [payment_method]);

  return <>
    <div style={{ flex: 1, minHeight: 0, animation: 'wit-screen .28s cubic-bezier(.22,1,.36,1)' }}>
      <Account
        onBack={() => {
          router.back()
        }}
        onExplore={() => {
          router.push('/experiences-search?city=Florence')
        }}
        onSaved={() => {
          router.push('/account/saved-walks')
        }}
        onHelp={() => {
          router.push('/help')
        }}
        onRebook={(t: ITourThumbnail) => {
          router.push(`/tour/${t.id}`)
        }}
        onPay={() => { }}
        onView={(t: ITourThumbnail) => {
          router.push(`/tour/${t.id}`)
        }}
        tabbed={true}
        pastBookings={pastBookings}
        upcomingBookings={upcomingBookings}
        tours={tours}
        count_upcoming={count_upcoming}
        count_past={count_past}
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






