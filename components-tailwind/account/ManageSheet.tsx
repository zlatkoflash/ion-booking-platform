import { useAppDispatch, useAppSelector } from "@/redux/hooks"
import { WIT_DATA } from "@/utils/template-demo-data"
import { Fragment, useEffect, useState } from "react"
import { Icon, IconButton } from "../icons"
import { Button, useDraggableScroll } from "../shared"
import { replaceItemFromUpcomingBookings, setAdultsCount, setChildrenCount, setInfantsCount, setManageBookingPopup, setPanelSelectingTimeManage } from "@/redux/booking/bookingSliceManage"
import { DoInitialPaymentForConfirmedBooking, getBookingPrice, getBookingPriceFromInvoice, UpdateBookedProductProcess } from "@/utils/booking-client"
import { EBookingStatus, EBookingTypeKind, IBookingTypeDetails } from "@/utils/interface-database"
import { GetPriceByCurrency } from "@/utils/strings"
import { IBokunBookingStartTime } from "@/utils/interface-bokun"
import { LoadSlots } from "@/utils/booking-server"
import { IBooking, IFrontendAvailabilitySlot, ITourThumbnail } from "@/utils/interface-frontend"
import { useLocale } from "next-intl"
import { IBookingParticipants } from "@/redux/booking/bookingSlice"
// import { setManageBookingPopup } from "@/redux/booking/bookingSlice"

export default function ManageSheet({
  b,
  tour,
  namesState,
  onClose,
  onApplyParty,
  onCancelBooking,
  onMoved,
  onHelp,
}: {
  b: IBooking;
  tour: ITourThumbnail;
  namesState: any;
  onClose: () => void;
  onApplyParty: (party: string, delta: number, priceDiff: number) => void;
  onCancelBooking: () => void;
  onMoved: (data: {
    date: string;
    optionId: string;
    dayIdx: number | null;
    time: string | null;
    seatsLeft: number;
  }) => void;
  onHelp: () => void;
}) {
  const dispatch = useAppDispatch();
  // const manageState = useAppSelector((state) => state.booking.manageBooking);
  const manageState = useAppSelector((state) => state.bookingManage);
  const paymentMethod = manageState.payment_method;
  // const tour = manageState.tour;
  const selectedSlot = manageState.panelSelectingTime.selectedSlot;
  const participants = manageState.panelSelectingTime.participants;
  const bookingTypes = manageState.panelSelectingTime.bookingTypes;
  const bookingSelectedType = manageState.panelSelectingTime.selectedType;
  const booking = manageState.booking;
  const rateCurrencyState = useAppSelector(state => state.controls.rate);
  // const rate = manageState.panelSelectingTime.rate;
  const selectedItem = manageState.panelSelectingTime.times.find(s => s.id === selectedSlot?.startTimeId);
  const timeLabel = `${selectedItem?.hour?.toString().padStart(2, "0") || "00"}:${selectedItem?.minute?.toString().padStart(2, "0") || "00"}`;
  // const times = manageState.panelSelectingTime.times.find((t: IBokunBookingStartTime) => rate?.startTimeIds.includes(t.id))
  // const dispatch = useAppDispatch();
  const slotsForTheBookingRate = manageState.panelSelectingTime.availableTimes || [];
  const selectedSlotTimeId = manageState.panelSelectingTime.selectedTime;
  const language = useLocale();
  const sessionCartTemporaryProduct = useAppSelector(state => state.booking.cart.cart_session_id_single_product_check_price);

  const D = WIT_DATA;
  const AV = D.AVAILABILITY;
  // const pol = D.policyFor ? D.policyFor(tour) : { cancelHours: 24 };
  const pol = { cancelHours: 24, policyNote: "policyNote" };
  // const p0 = partyCounts(b.party);
  // const p0 = { adults: 1, children: 0, infants: 3 };
  // const p0 = booking?.participants || { adults: 0, children: 0, infants: 0 };
  const bookedParticipants = booking?.participants || { adults: 0, children: 0, infants: 0 };
  /*const inf = +(
    (/(\d+)\s*Infant/i.exec(b.party || "") || [])[1] || 0
  );*/
  // const [a, setA] = useState(p0.adults);
  // const [c, setC] = useState(p0.children);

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
  // const [optId, setOptId] = useState(b.optionId || "small");
  // const [slotTime, setSlotTime] = useState<any>(null);
  const [moveDone, setMoveDone] = useState({
    label: "",
    diff: 0,
  });

  let paymentMethodDetails = ``;
  if (paymentMethod) {
    if (paymentMethod.details?.type === "card") {
      paymentMethodDetails = `Card ending in ${paymentMethod.details.card.last4} - ${paymentMethod.details.card.brand}`;
    }
    else if (paymentMethod.details?.type === "paypal") {
      paymentMethodDetails = `PayPal account ${paymentMethod.details.paypal.payer_email}`;
    }
    else {
      paymentMethodDetails = `Unknown payment method`;
    }
  }

  const daysDraggingRef = useDraggableScroll<HTMLDivElement>();

  useEffect(() => {
    const k = (e: any) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  /* option-aware pricing — mirrors the availability sheet: per-person options
     adjust the unit price, private groups price by tier for the whole party */
  // const P0 = D.PRICING.unit(tour.price);
  // const P0 = { adult: 120, child: 40, infant: 0 };
  // const opts = D.optionsFor ? D.optionsFor(tour) : (tour.options || []);
  // const opts = tour.options || [];
  /*const bookedOpt =
    opts.find((o: any) => o.id === (b.optionId || "small")) || opts[0] || null;
  const tierFor = (o: any, n: number) => {
    const ts = (o && o.tiers) || [];
    for (let i = 0; i < ts.length; i++) if (n <= ts[i][0]) return ts[i];
    return ts.length ? ts[ts.length - 1] : null;
  };*/
  // const priceFor = (o:any, ad:number, ch:number) => { if (!o) return P0.adult * ad + P0.child * ch; if (o.kind === 'flat') { const t = tierFor(o, Math.max(ad + ch, 1)); return t ? t[1] : (o.price || 0); } const ua = P0.adult + (o.add || 0); return ua * ad + (Math.round(ua * 50) / 100) * ch; };
  // const fmt = (n:number) => D.CUR ? D.CUR.fmt(n, 0) : '€' + Math.round(n);
  const fmt = (n: number) => "€" + Math.round(n);
  // const cap = (tour && tour.capacity) || 15;
  /* seats still open on the booked departure — ops snapshot on booking seeds
     (live engine in production); session bookings default to a tight 3 */
  // const seatsLeft = typeof b.seatsLeft === "number" ? b.seatsLeft : 3;
  const seatsLeft = (selectedSlot ? selectedSlot.availabilityCount : 0)
  // console.log("seatsLeft::::", seatsLeft);
  // const total0 = p0.adults + p0.children + p0.infants;
  const totalBookedParticipants = bookedParticipants.adults + bookedParticipants.children + bookedParticipants.infants;
  /*const maxTotal = Math.min(
    // cap - inf, 
    cap - participants.infants, 
    total0 + seatsLeft);*/
  const maxTotal = selectedSlot ? (
    selectedSlot.availabilityCount + selectedSlot.bookedParticipants
  ) : 0;
  // const guests = a + c;
  const guests = participants.adults + participants.children + participants.infants;
  const delta = guests - totalBookedParticipants;
  // const changed = a !== p0.adults || c !== p0.children;
  // const changed = participants.adults !== p0.adults || participants.children !== p0.children || participants.infants !== p0.infants;
  const changed = participants.adults !== bookedParticipants.adults || participants.children !== bookedParticipants.children || participants.infants !== bookedParticipants.infants || booking?.bookingType !== bookingSelectedType;
  // const diffParty = priceFor(bookedOpt, a, c) - priceFor(bookedOpt, p0.adults, p0.children);
  // const diffParty = Math.round(Math.random() * 100);
  /*const priceBooked = getBookingPrice({
    bookingType: booking?.bookingType as EBookingTypeKind,
    bookingTypes: manageState.panelSelectingTime.bookingTypes,
    rates: manageState.panelSelectingTime.rates,
    rateId: manageState.panelSelectingTime.selectedRateId,
    timeId: manageState.panelSelectingTime.selectedTime,
    participants: bookedParticipants,
    prices: manageState.panelSelectingTime.prices,
  });*/
  const priceBooked = getBookingPriceFromInvoice(booking as IBooking);
  const priceBookedRate = GetPriceByCurrency({
    priceEuros: Math.abs(priceBooked.price),
    decimals: 2,
    rate: rateCurrencyState.selectedRate
  });
  // const price
  // console.log("priceBooked:::", priceBooked);
  // booking.
  const priceBookedChanged = getBookingPrice({
    // bookingType: booking?.bookingType as EBookingTypeKind,
    bookingType: bookingSelectedType,
    bookingTypes: manageState.panelSelectingTime.bookingTypes,
    rates: manageState.panelSelectingTime.rates,
    rateId: manageState.panelSelectingTime.selectedRateId,
    timeId: manageState.panelSelectingTime.selectedTime,
    participants: participants,
    prices: manageState.panelSelectingTime.prices,
  });
  const priceBookedChangedRate = GetPriceByCurrency({
    priceEuros: Math.abs(priceBookedChanged.price),
    decimals: 2,
    rate: rateCurrencyState.selectedRate
  });
  // console.log("priceBooked:", priceBooked);
  // console.log("priceBookedChanged:", priceBookedChanged);
  const diffParty = priceBookedChanged.price - priceBooked.price;
  // console.log("diffParty::::", diffParty);
  // const est = fmt(Math.abs(diffParty));
  // const est = 23;
  const est = GetPriceByCurrency({
    priceEuros: Math.abs(diffParty),
    decimals: 2,
    rate: rateCurrencyState.selectedRate
  });
  const newParty = [
    // a + (a > 1 ? " Adults" : " Adult"),
    participants.adults + (participants.adults > 1 ? " Adults" : " Adult"),
    // c ? c + (c > 1 ? " Children" : " Child") : "",
    participants.children ? participants.children + (participants.children > 1 ? " Children" : " Child") : "",
    // inf ? inf + (inf > 1 ? " Infants" : " Infant") : "",
    participants.infants ? participants.infants + (participants.infants > 1 ? " Infants" : " Infant") : "",
  ]
    .filter(Boolean)
    .join(" · ");
  const locked = namesState === "locked";

  const inc = (set: any, val: number) => {
    if (guests + 1 > maxTotal) {
      setCapHit(true);
      // window.WIT_TRACK && window.WIT_TRACK('manage_cap_hit', { ref: b.ref, seatsLeft }); 
      return;
    }
    set(val + 1);
  };

  const dec = (set: any, val: number, min: number) => {
    if (val <= min) return;
    set(val - 1);
    setCapHit(false);
  };

  const stepBtn = (dim: boolean) => ({
    width: 32,
    height: 32,
    borderRadius: "50%",
    border: "1px solid var(--color-border-strong)",
    background: "var(--color-surface)",
    color: dim ? "var(--wit-gray-300)" : "var(--wit-navy-700)",
    fontSize: 17,
    fontWeight: 700,
    cursor: "pointer",
    lineHeight: 1,
    flex: "none",
  });

  const card = {
    background: "var(--color-surface)",
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius-lg)",
    padding: "14px 14px",
  };

  const [payingInitialPayment, setPayingInitialPayment] = useState(false);
  const [payingInitialPaymentError, setPayingInitialPaymentError] = useState("");
  const DoInititalPaymentForSingleProduct = async () => {
    // Implement the logic for initiating payment for a single product here
    setPayingInitialPayment(true);

    setPayingInitialPaymentError("");
    const details = await DoInitialPaymentForConfirmedBooking({
      booking_id: b.booking_id,
      locale: language
    });
    setPayingInitialPayment(false);
    if (!details.ok) {
      setPayingInitialPaymentError(details.message);
    }
    else {
      dispatch(setManageBookingPopup({
        saved: "initial-payment-is-done",
        booking: details.booking
      }))
      dispatch(replaceItemFromUpcomingBookings(details.booking));
    }
  };

  const Step = ({
    label,
    sub,
    val,
    min,
    set,
  }: {
    label: string;
    sub: string;
    val: number;
    min: number;
    set: (val: number) => void;
  }) => (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "11px 0 0",
        marginTop: 11,
        borderTop: "1px solid var(--color-border)",
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: 14,
            fontWeight: 700,
            color: "var(--wit-navy-800)",
          }}
        >
          {label}
        </div>
        <div
          style={{
            fontSize: 11.5,
            color: "var(--color-text-subtle)",
            marginTop: 1,
          }}
        >
          {sub}
        </div>
      </div>
      <button
        aria-label={"Fewer " + label}
        disabled={val <= min}
        onClick={() => dec(set, val, min)}
        style={{
          ...stepBtn(val <= min),
          cursor: val <= min ? "default" : "pointer",
        }}
      >
        −
      </button>
      <span
        style={{
          minWidth: 18,
          textAlign: "center",
          fontSize: 15.5,
          fontWeight: 800,
          color: "var(--wit-navy-800)",
        }}
      >
        {val}
      </span>
      {/* + stays tappable at the limit — tapping explains why instead of dying silently */}
      <button
        aria-label={"More " + label}
        aria-disabled={guests >= maxTotal}
        onClick={() => inc(set, val)}
        style={stepBtn(guests >= maxTotal)}
      >
        +
      </button>
    </div>
  );

  const doneBlock = (
    title: string,
    text: string,
    type: "success" | "error" = "success"
  ) => (
    <div style={{ textAlign: "center", padding: "16px 4px 4px" }}>
      <div
        style={{ display: "flex", justifyContent: "center", marginBottom: 10 }}
      >
        {type === "success" && (
          <Icon name="check-circle" size={40} color="var(--wit-success)" />
        )}
        {type === "error" && (
          <Icon name="x" size={40} color="var(--wit-danger)" />
        )}
      </div>
      <div
        style={{
          fontSize: 17,
          fontWeight: 800,
          color: "var(--wit-navy-800)",
        }}
      >
        {title}
      </div>
      <p
        style={{
          fontSize: 13.5,
          lineHeight: 1.55,
          color: "var(--color-text-muted)",
          margin: "6px auto 0",
          maxWidth: 300,
        }}
      >
        {text}
      </p>
    </div>
  );

  /* --- inline move: live availability without leaving Trips --- */
  const chipsDates = AV ? AV.nextDays(10) : [];
  // const opt = opts.find(o => o.id === optId) || bookedOpt;
  // const opt = bookedOpt;
  // const flat = !!(opt && opt.kind === "flat");
  // const need = total0;
  const need = totalBookedParticipants;
  const withState = (arr: any) =>
    arr.map((s: any) => {
      if (dayIdx !== 0) return s;
      const hm = s.time.split(":");
      const t = new Date();
      t.setHours(+hm[0], +hm[1], 0, 0);
      return { ...s, departed: t <= new Date() };
    });
  /*const slots =
    AV && dayIdx != null && opt
      ? withState(AV.slotsForOption(tour.id, dayIdx, opt.id))
      : [];*/
  /*const okSlot = (s: any) =>
    !s.soldOut && !s.departed && (flat || s.left >= need);
  const slot =
    slotTime != null
      ? slots.find((s: any) => s.time === slotTime && okSlot(s)) || null
      : null;*/
  // const diff = opt ? priceFor(opt, p0.adults, p0.children) - priceFor(bookedOpt, p0.adults, p0.children) : 0;
  // const diff = Math.random() > 0.5 ? -100 * Math.random() : 100 * Math.random();
  // const diff = 
  // console.log("diff::::", diff);
  const dChip = dayIdx != null ? chipsDates[dayIdx] : null;
  const dateLbl = dChip ? dChip.weekday + ", " + dChip.month + " " + dChip.day : "";
  const diffLine =
    diffParty === 0
      ? "Free move — same price."
      : diffParty > 0
        ? "≈ " +
        fmt(diffParty) +
        " to pay — charged to your saved card. Exact amount on your updated receipt."
        : "≈ " +
        fmt(-diffParty) +
        " refunded to your original payment method. Exact amount on your updated receipt.";

  const [errorMessageConfirmationNewDateTime, setErrorMessageConfirmationNewDateTime] = useState<string>("");
  const [loadingConfirmationNewDateTime, setLoadingConfirmationNewDateTime] = useState<boolean>(false);
  const confirmMove = async () => {
    /*if (!slot) return;
    window.WIT_TRACK && window.WIT_TRACK('manage_move', { ref: b.ref, dayIdx, time: slot.time, opt: opt.id });
    setMoveDone({ label: dateLbl + ' · ' + slot.time + (bookedOpt && opt.id !== bookedOpt.id ? ' · ' + opt.name : ''), diff });
    setSaved('moved');
    onMoved({ date: dateLbl + ' · ' + slot.time, optionId: opt.id, dayIdx, time: slot.time, seatsLeft: flat ? 0 : Math.max(0, (slot.left || 0) - need) });*/
    setErrorMessageConfirmationNewDateTime("")
    setLoadingConfirmationNewDateTime(true);

    const details = await UpdateBookedProductProcess({
      bookingType: booking?.bookingType as EBookingTypeKind,
      productConfirmationCode: booking?.ref as string,
      date: manageState.panelSelectingTime.date,
      startTimeId: manageState.panelSelectingTime.selectedTime as number,
      language: language,
      participants_new: booking?.participants as IBookingParticipants,
      sessionCartTemporaryProduct: sessionCartTemporaryProduct
    });

    if (!details.ok) {
      setErrorMessageConfirmationNewDateTime(details.message ?? "An error occurred while updating the booking.");
    }
    else {
      dispatch(setManageBookingPopup({
        saved: "moved",
        booking: details.booking
      }))
      dispatch(replaceItemFromUpcomingBookings(details.booking));
    }

    setLoadingConfirmationNewDateTime(false);
  };

  const LoadSlotsDo = async (dateYYYYMMDD: string) => {
    // Implement the logic to load slots for the given date


    const loadAvailabilities = await LoadSlots({
      date: dateYYYYMMDD,
      tourSlug: tour.id
    });
    // setLoading(false);
    const slotsForTheBookingRate = loadAvailabilities.availabilities.filter((slot: IFrontendAvailabilitySlot) => slot.defaultRateId === b.rate_id);
    console.log("slotsForTheBookingRate:::", slotsForTheBookingRate);

    dispatch(setPanelSelectingTimeManage({
      availableTimes: slotsForTheBookingRate
    }))


  };

  const [updatingParticipants, setUpdatingParticipants] = useState(false);
  const [errorMessageUpdatingParticipants, setErrorMessageUpdatingParticipants] = useState("");
  const UpdateTheParticipantsDo = async () => {
    // Implement the logic to update the participants for the booking
    setErrorMessageUpdatingParticipants("");
    setUpdatingParticipants(true);

    const payload = {
      date: booking?.dateYYYYMMDD as string,
      language: language,
      productConfirmationCode: booking?.ref as string,
      // participants_new: booking?.participants as IBookingParticipants,
      participants_new: participants,
      sessionCartTemporaryProduct: sessionCartTemporaryProduct,
      startTimeId: booking?.time_slot_id as number,
      // bookingType: booking?.bookingType as EBookingTypeKind,
      bookingType: bookingSelectedType
    };
    console.log("payload for updating participants:", payload);
    const detailsUpdate = await UpdateBookedProductProcess(payload);
    console.log("detailsUpdate:", detailsUpdate);
    if (detailsUpdate.ok) {
      dispatch(
        setManageBookingPopup({
          saved: "party",
          booking: detailsUpdate.booking
        })
      );
      dispatch(replaceItemFromUpcomingBookings(detailsUpdate.booking));
    }
    else {
      setErrorMessageUpdatingParticipants(detailsUpdate.message ?? "An error occurred while updating the participants.");
    }
    setUpdatingParticipants(false);

    // const detailsUpdating = 
  };

  const helpLink = (
    <button
      onClick={onHelp}
      style={{
        background: "none",
        border: "none",
        padding: 0,
        font: "inherit",
        fontWeight: 700,
        color: "var(--wit-navy-600)",
        textDecoration: "underline",
        cursor: "pointer",
      }}
    >
      message us
    </button>
  );

  let body = <></>;

  // console.log("manageState.view::::", manageState.view);

  if (manageState.saved === "cancelled") {
    body = doneBlock(
      "Booking cancelled",
      booking?.paid_initial ?
        "Your full refund is on its way to your original payment method — it usually lands within 3–5 business days. A confirmation email is in your inbox."
        :
        "Your booking has been cancelled. A confirmation email is in your inbox."
    );
  } else if (manageState.saved === "moved") {
    body = doneBlock(
      "Booking moved",
      `Your walk is now ${booking?.date} ${timeLabel} ` +
      moveDone.label +
      ". " +
      (moveDone.diff === 0
        ? "No price difference — the move was free."
        : moveDone.diff > 0
          ? "The ≈ " + fmt(moveDone.diff) + " difference goes on your saved card."
          : "≈ " +
          fmt(-moveDone.diff) +
          " goes back to your original payment method.") +
      " An updated confirmation is in your inbox."
    );
  } else if (manageState.saved === "party") {
    body = doneBlock(
      "Party updated — " + newParty,
      delta < 0
        ?
        // "Your refund for " +
        // -delta +
        // " seat" +
        // (-delta > 1 ? "s" : "") 
        "Your refund"
        + " goes back to your original payment method — an updated confirmation is in your inbox."
        : delta > 0
          ? "The difference was charged to your saved card — an updated confirmation is in your inbox."
          : "Same number of seats — any rate difference is settled on your updated receipt, now in your inbox."
    );
  } else if (manageState.saved === "error-cancelling") {
    body = doneBlock(
      "Error: could not cancel booking",
      // manageState.errorMessage ||
      "We could not cancel your booking. Please try again later.",
      "error"
    );
  }
  else if (manageState.saved === "initial-payment-is-done") {
    body = doneBlock(
      "Initial payment completed",
      "Your initial payment has been successfully processed. An updated confirmation is in your inbox."
    );
  }
  else if (manageState.view === "cancel") {
    body = (
      <Fragment>
        <div style={card}>
          <div
            style={{
              fontSize: 16,
              fontWeight: 800,
              color: "var(--wit-navy-800)",
            }}
          >
            Cancel this booking?
          </div>
          <div
            style={{
              fontSize: 13,
              color: "var(--color-text-muted)",
              marginTop: 4,
              lineHeight: 1.5,
            }}
          >
            {tour.shortTitle || tour.title}
            <br />
            {b.date} · {b.party}
          </div>
          <div
            style={{
              display: "flex",
              gap: 8,
              alignItems: "flex-start",
              marginTop: 12,
              padding: "10px 12px",
              background: "var(--wit-success-bg)",
              borderRadius: "var(--radius-md)",
            }}
          >
            <Icon
              name="check-circle"
              size={15}
              color="var(--wit-success)"
              style={{ flex: "none", marginTop: 1 }}
            />
            <span
              style={{
                fontSize: 12.5,
                lineHeight: 1.5,
                color: "var(--wit-navy-800)",
              }}
            >
              {
                b.paid_initial ? <><b>Full refund.</b> You're inside the free-cancellation window —
                  100% back to your original payment method, usually within 3–5
                  business days.</>
                  :
                  <>
                    Your confirmed booking will be cancelled, payments were not done so no refund is due.
                  </>
              }
            </span>
          </div>
        </div>

        <Button
          variant="primary"
          loading={manageState.cancelling}
          size="lg"
          fullWidth
          onClick={() => {
            // setSaved('cancelled');
            onCancelBooking();
          }}
        >
          {
            b.paid_initial && b.status === EBookingStatus.CONFIRMED ? `Yes, cancel — full refund` : `Yes, cancel`
          }
        </Button>

        <Button
          variant="secondary"
          size="lg"
          fullWidth
          onClick={() => {
            // setView('main')
            dispatch(
              setManageBookingPopup({
                // showCancelScreen: false
                view: "main",
              })
            );
          }}
        >
          Keep my booking
        </Button>
      </Fragment>
    );
  } else if (manageState.view === "move") {
    body = (
      <Fragment>
        <div
          style={{
            fontSize: 12.5,
            lineHeight: 1.5,
            color: "var(--color-text-muted)",
          }}
        >
          Same walk, your party of {need}
          {
            // inf > 0 
            participants.infants > 0
              ? " (+" +
              // inf
              participants.infants
              + (
                // inf > 1 
                participants.infants > 1
                  ? " infants" : " infant") + ")" : ""}{" "}
          — pick any date, time or group with space. No change fee; you only
          settle a price difference if the rate differs.
        </div>
        <div style={card}>
          <div
            style={{
              fontSize: 13,
              fontWeight: 800,
              color: "var(--wit-navy-800)",
              marginBottom: 8,
            }}
          >
            Pick a day
          </div>
          <div
            ref={daysDraggingRef.ref}
            {...daysDraggingRef.events}
            data-control="day-picker-booking-manager"
            style={{
              display: "flex",
              gap: 8,
              overflowX: "auto",
              scrollbarWidth: "none",
              margin: "0 -14px",
              padding: "0 14px",
            }}
          >
            {chipsDates.map((dc) => {
              const on = dayIdx === dc.index;
              return (
                <button
                  key={dc.key}
                  onClick={() => {
                    setDayIdx(dc.index);
                    console.log("dc.index:::::", dc.index);
                    LoadSlotsDo(chipsDates[dc.index].key)
                    dispatch(setPanelSelectingTimeManage({
                      date: dc.key,
                      selectedSlot: null,
                      selectedTime: 0
                    }))
                    // setSlotTime(null);
                  }}
                  style={{
                    flex: "none",
                    minWidth: 54,
                    padding: "7px 9px",
                    borderRadius: "var(--radius-md)",
                    border:
                      "1px solid " +
                      (on ? "var(--wit-navy-700)" : "var(--color-border-strong)"),
                    background: on
                      ? "var(--wit-navy-700)"
                      : "var(--color-surface)",
                    color: on ? "#fff" : "var(--wit-navy-800)",
                    cursor: "pointer",
                    textAlign: "center",
                  }}
                >
                  <span
                    style={{
                      display: "block",
                      fontSize: 10,
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: ".05em",
                      opacity: on ? 0.8 : 0.6,
                    }}
                  >
                    {dc.isToday ? "Today" : dc.isTomorrow ? "Tmrw" : dc.weekday}
                  </span>
                  <span
                    style={{
                      display: "block",
                      fontSize: 15,
                      fontWeight: 800,
                      marginTop: 1,
                    }}
                  >
                    {dc.day}
                  </span>
                </button>
              );
            })}
          </div>
          { }
          <div
            style={{
              fontSize: 13,
              fontWeight: 800,
              color: "var(--wit-navy-800)",
              margin: "14px 0 8px",
            }}
          >
            {dayIdx == null ? "Times" : "Times — " + dateLbl}
          </div>
          {dayIdx == null ? (
            <div style={{ fontSize: 12.5, color: "var(--color-text-subtle)" }}>
              Pick a day above to see live times.
            </div>
          ) : (
            <Fragment>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 8,
                }}
              >
                {slotsForTheBookingRate.map((s: IFrontendAvailabilitySlot) => {
                  const time = manageState.panelSelectingTime.times.find(t => t.id === s.startTimeId);
                  const timeLabel = `${time?.hour?.toString().padStart(2, "0") || "00"}:${time?.minute?.toString().padStart(2, "0") || "00"}`; // HH:mm
                  // const off = !okSlot(s);
                  const off = s.availabilityCount === 0;
                  const on = selectedSlotTimeId === s.startTimeId && !off;
                  const line = s.availabilityCount === 0
                    ? "Sold out"
                    /*: s.availabilityCount === 0
                      ? flat
                        ? "Booked"
                        : "Sold out"
                      : flat
                        ? "Open for your group"*/
                    : s.availabilityCount < need
                      ? "Only " + s.availabilityCount + " left — you need " + need
                      : s.availabilityCount === 1
                        ? "Last spot"
                        : s.availabilityCount <= Math.max(2, Math.round((s.availabilityCount + s.bookedParticipants || 15) * 0.25))
                          ? "Only " + s.availabilityCount + " spots left"
                          : s.availabilityCount + " spots open";
                  return (
                    <button
                      key={s.startTimeId}
                      disabled={off}
                      onClick={() => {
                        // setSlotTime(s.time)
                        dispatch(setPanelSelectingTimeManage({
                          selectedTime: s.startTimeId,
                          selectedSlot: s
                        }));
                      }}
                      style={{
                        padding: "9px 10px",
                        borderRadius: "var(--radius-md)",
                        border:
                          "1px solid " +
                          (on ? "var(--wit-navy-700)" : "var(--color-border)"),
                        background: off
                          ? "var(--wit-gray-50)"
                          : on
                            ? "var(--wit-navy-700)"
                            : "var(--color-surface)",
                        color: off
                          ? "var(--wit-gray-400)"
                          : on
                            ? "#fff"
                            : "var(--wit-navy-800)",
                        cursor: off ? "default" : "pointer",
                        textAlign: "left",
                      }}
                    >
                      <span
                        style={{
                          display: "block",
                          fontSize: 15,
                          fontWeight: 800,
                        }}
                      >
                        {
                          // replaced with timeLabel
                          timeLabel
                        }
                      </span>
                      <span
                        style={{
                          display: "block",
                          fontSize: 10.5,
                          fontWeight: 600,
                          marginTop: 2,
                          color: on
                            ? "rgba(255,255,255,.8)"
                            : off
                              ? "var(--wit-gray-400)"
                              : "var(--color-text-subtle)",
                        }}
                      >
                        {line}
                      </span>
                    </button>
                  );
                })}
              </div>
              {slotsForTheBookingRate.length > 0 && slotsForTheBookingRate.every((s: IFrontendAvailabilitySlot) => s.availabilityCount === 0) && (
                <div
                  style={{
                    display: "flex",
                    gap: 8,
                    alignItems: "flex-start",
                    marginTop: 10,
                    padding: "10px 12px",
                    background: "var(--wit-warning-bg)",
                    borderRadius: "var(--radius-md)",
                    fontSize: 12.5,
                    lineHeight: 1.5,
                    color: "var(--wit-navy-800)",
                  }}
                >
                  <Icon
                    name="users"
                    size={15}
                    color="var(--wit-warning)"
                    style={{ flex: "none", marginTop: 1 }}
                  />
                  <span>
                    Nothing with space for your party of {need} on this day —
                    high demand. Try another day, or {helpLink} and we'll do our
                    best.
                  </span>
                </div>
              )}
            </Fragment>
          )}
        </div>
        {selectedSlot && (
          <div
            style={{
              padding: "10px 12px",
              background:
                diffParty > 0 ? "var(--wit-yellow-50)" : "var(--wit-success-bg)",
              borderRadius: "var(--radius-md)",
              fontSize: 12.5,
              lineHeight: 1.5,
              color: "var(--wit-navy-800)",
            }}
          >
            <b>
              {dateLbl} · {
                // selectedSlot.startTimeLabel
                timeLabel
              }
              {
                // bookedOpt && opt.id !== bookedOpt.id ? " · " + opt.name : ""
              }
            </b>{" "}
            {
              b.paid_initial
                ?
                <>
                  — {diffLine}
                </>
                :
                <></>
            }
          </div>
        )}
        <div
          style={{
            opacity: selectedSlot ? 1 : 0.45,
            pointerEvents: selectedSlot ? "auto" : "none",
          }}
        >
          <Button loading={loadingConfirmationNewDateTime} variant="accent" size="lg" fullWidth onClick={confirmMove}>
            {selectedSlot
              ? "Confirm move — " + dateLbl + " · " + timeLabel
              : "Pick a day and time"}
          </Button>
          {
            errorMessageConfirmationNewDateTime && (
              <div
                style={{
                  marginTop: 8,
                  padding: "10px 12px",
                  background: "var(--wit-warning-bg)",
                  borderRadius: "var(--radius-md)",
                  fontSize: 12.5,
                  lineHeight: 1.5,
                  color: "var(--wit-navy-800)",
                }}
              >
                {errorMessageConfirmationNewDateTime}
              </div>
            )
          }
        </div>
      </Fragment>
    );
  }
  else if (manageState.view === "initial-payment") {
    body = (
      <Fragment>
        <div
          style={{
            fontSize: 15,
            fontWeight: 800,
            color: "var(--wit-navy-800)",
            margin: "14px 0 8px",
          }}
        >
          Initial Payment
        </div>
        <div
          style={{
            fontSize: 13,
            lineHeight: 1.5,
            color: "var(--wit-navy-800)",
          }}
        >
          <p className="text-sm text-slate-600 leading-relaxed">
            Your spot for{" "}
            <span className="font-semibold text-slate-900">
              {tour.title} ({b.date} · {b.timeString})
            </span>{" "}
            is <span className="font-semibold text-emerald-700">already confirmed</span>,
            and payment has not been collected yet. We will automatically bill your{" "}
            <span className="font-semibold text-slate-900">{
              paymentMethodDetails
            }</span>{" "}
            for{" "}
            <span className="font-semibold text-slate-900">{priceBookedRate.symbolAndPrice}</span>. You can also
            complete the payment now using the button below to settle it immediately.
          </p>
        </div>

        <div>
          <Button
            // loading={loadingInitialPayment}
            loading={payingInitialPayment}
            variant="accent"
            size="lg"
            fullWidth
            onClick={() => {
              DoInititalPaymentForSingleProduct();
            }}
          >
            Pay Now {priceBookedRate.symbolAndPrice}
          </Button>
          {
            payingInitialPaymentError !== "" && (
              <div className="text-sm text-red-600 mt-2">
                {payingInitialPaymentError}
              </div>
            )
          }
          <div className="mt-2">
            <Button variant="secondary" size="lg" fullWidth onClick={onClose}>
              Cancel
            </Button>
          </div>
        </div>

      </Fragment>
    );
  }
  else {
    body = (
      <Fragment>
        <div
          style={{
            display: "flex",
            gap: 8,
            alignItems: "flex-start",
            padding: "10px 12px",
            background: "var(--wit-gray-50)",
            borderRadius: "var(--radius-md)",
            fontSize: 12.5,
            lineHeight: 1.5,
            color: "var(--wit-navy-800)",
          }}
        >
          <Icon
            name="clock"
            size={15}
            color="var(--wit-navy-600)"
            style={{ flex: "none", marginTop: 1 }}
          />
          <span>
            <b>Free changes and cancellation</b> until {pol.cancelHours || 24}h
            before your walk. Same-day bookings are non-refundable once
            confirmed.{pol.policyNote ? " " + pol.policyNote : ""}
          </span>
        </div>
        {locked ? (
          <div
            style={{
              display: "flex",
              gap: 8,
              alignItems: "flex-start",
              padding: "10px 12px",
              background: "var(--wit-warning-bg)",
              borderRadius: "var(--radius-md)",
              fontSize: 12.5,
              lineHeight: 1.5,
              color: "var(--wit-navy-800)",
            }}
          >
            <Icon
              name="lock"
              size={15}
              color="var(--wit-warning)"
              style={{ flex: "none", marginTop: 1 }}
            />
            <span>
              <b>Names are confirmed with the venue</b>, so party changes and
              cancellation are on request from here — message us and we'll try.
              WhatsApp is fastest.
            </span>
          </div>
        ) : (
          <Fragment>
            <div style={card}>
              <div
                style={{
                  fontSize: 15,
                  fontWeight: 800,
                  color: "var(--wit-navy-800)",
                }}
              >
                Change your party
              </div>
              <div
                style={{
                  fontSize: 11.5,
                  lineHeight: 1.5,
                  color:
                    seatsLeft === 0
                      ? "var(--wit-warning-text)"
                      : "var(--color-text-subtle)",
                  marginTop: 3,
                }}
              >
                {seatsLeft === 0
                  ? "This departure is sold out — reducing is fine; adding seats needs another date or time."
                  : seatsLeft <= 3
                    ? "Reducing is always fine · only " +
                    seatsLeft +
                    " extra seat" +
                    (seatsLeft > 1 ? "s" : "") +
                    " still open on this departure"
                    : "Reducing is always fine · extra seats come from this departure’s live availability"}
              </div>
              <Step label="Adults"
                sub="13 and up"
                // val={a}
                val={participants.adults}
                min={1}
                // set={setA}
                set={(newCount: number) => {
                  console.log("newCount:::", newCount);
                  dispatch(setAdultsCount(newCount))
                }}
              />
              <Step
                label="Children"
                sub="3–12 · child rate"
                // val={c}
                val={participants.children}
                min={0}
                // set={setC}
                set={(newCount: number) => {
                  dispatch(setChildrenCount(newCount))
                }}
              />
              <Step
                label="Infants"
                sub="0–2 · infant rate"
                // val={c}
                val={participants.infants}
                min={0}
                // set={setC}
                set={(newCount: number) => {
                  dispatch(setInfantsCount(newCount))
                }}
              />


              <Fragment>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 800,
                    color: "var(--wit-navy-800)",
                    margin: "14px 0 8px",
                  }}
                >
                  Group
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {bookingTypes.map((o: IBookingTypeDetails) => {
                    // const on = opt && opt.id === o.id;
                    const on = o.id === bookingSelectedType // booking.
                    return (
                      <button
                        key={o.id}
                        onClick={() => {
                          // setOptId(o.id);
                          // setSlotTime(null);
                          dispatch(setPanelSelectingTimeManage({
                            selectedType: o.id,
                          }))
                        }}
                        style={{
                          padding: "7px 11px",
                          borderRadius: "var(--radius-pill)",
                          border:
                            "1px solid " +
                            (on
                              ? "var(--wit-navy-700)"
                              : "var(--color-border-strong)"),
                          boxShadow: on
                            ? "inset 0 0 0 1px var(--wit-navy-700)"
                            : "none",
                          background: "var(--color-surface)",
                          fontSize: 12.5,
                          fontWeight: 700,
                          color: "var(--wit-navy-800)",
                          cursor: "pointer",
                        }}
                      >
                        {o.name}
                        {
                          // bookedOpt && o.id === bookedOpt.id 
                          booking?.bookingType === o.id
                            ? " · current" : ""}
                      </button>
                    );
                  })}
                </div>
              </Fragment>


              {
                // inf > 0 && (
                participants.infants > 0 && (
                  <div
                    style={{
                      fontSize: 11.5,
                      color: "var(--color-text-subtle)",
                      marginTop: 11,
                      paddingTop: 11,
                      borderTop: "1px solid var(--color-border)",
                    }}
                  >
                    {
                      // inf
                      participants.infants
                    } infant{
                      // inf > 1
                      participants.infants > 1
                        ? "s" : ""} (under 3) stay on the booking
                    — free.
                  </div>
                )}
              {capHit && (
                <div
                  style={{
                    marginTop: 12,
                    padding: "11px 12px",
                    background: "var(--wit-warning-bg)",
                    border: "1px solid var(--wit-yellow-200)",
                    borderRadius: "var(--radius-md)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      gap: 8,
                      alignItems: "flex-start",
                    }}
                  >
                    <Icon
                      name="users"
                      size={15}
                      color="var(--wit-warning)"
                      style={{ flex: "none", marginTop: 1 }}
                    />
                    <span
                      style={{
                        fontSize: 12.5,
                        lineHeight: 1.5,
                        color: "var(--wit-navy-800)",
                      }}
                    >
                      {seatsLeft === 0 ? (
                        <span>
                          <b>This departure is sold out</b> — it's in high demand
                          and every seat is taken. To bring more people, move
                          your booking to a date or time with space, or message
                          us and we'll do our best.
                        </span>
                      ) : (
                        <span>
                          <b>
                            Only {seatsLeft} extra seat
                            {seatsLeft > 1 ? "s" : ""} open
                          </b>{" "}
                          on this departure — it's in high demand. For a bigger
                          group, try another date or time, or message us and
                          we'll do our best.
                        </span>
                      )}
                    </span>
                  </div>
                  <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                    <Button
                      variant="primary"
                      size="sm"
                      leftIcon="calendar"
                      style={{ flex: 1 }}
                      onClick={() => {
                        setCapHit(false);
                        // setView('move');
                        dispatch(
                          setManageBookingPopup({
                            view: "move",
                          })
                        );
                      }}
                    >
                      Try another date
                    </Button>
                    <Button variant="secondary" size="sm" onClick={onHelp}>
                      Message us
                    </Button>
                  </div>
                </div>
              )}
              {
                (changed && !b.paid_initial) && (
                  <>
                    <div
                      style={{
                        marginTop: 12,
                        padding: "9px 11px",
                        background:
                          delta <= 0
                            ? "var(--wit-success-bg)"
                            : "var(--wit-yellow-50)",
                        borderRadius: "var(--radius-md)",
                        fontSize: 12.5,
                        lineHeight: 1.5,
                        color: "var(--wit-navy-800)",
                      }}
                    >
                      You will be charged according to the updated booking details = <b>{priceBookedChangedRate.symbolAndPrice}</b> 3 days before your booking.
                    </div>
                  </>
                )
              }
              {(changed && b.paid_initial) && (
                <div
                  style={{
                    marginTop: 12,
                    padding: "9px 11px",
                    background:
                      delta <= 0
                        ? "var(--wit-success-bg)"
                        : "var(--wit-yellow-50)",
                    borderRadius: "var(--radius-md)",
                    fontSize: 12.5,
                    lineHeight: 1.5,
                    color: "var(--wit-navy-800)",
                  }}
                >
                  {
                    delta !== 0 ? (
                      diffParty !== 0 ? (
                        <span>
                          <b>
                            ≈ {
                              // est
                              est.symbolAndPrice
                            } {diffParty < 0 ? "refunded" : "to pay"}
                          </b>{" "}
                          {
                            // for {Math.abs(delta)} seat
                          }
                          {
                            // {Math.abs(delta) > 1 ? "s" : ""} —{" "}
                          }
                          {diffParty < 0
                            ? "back to your original payment method"
                            : "charged to your saved card"}
                          . Estimated at your booked rate — exact amount on your
                          updated receipt.
                        </span>
                      ) : (
                        <span>
                          <b>Same price</b> — your group's tier already covers{" "}
                          {guests} guest{guests > 1 ? "s" : ""}.
                        </span>
                      )
                    ) : (
                      <span>
                        <b>Same number of seats </b> — any difference between adult
                        and child rates is settled on your updated receipt.
                        <b>
                          {diffParty > 0 ? ` You will be charged ≈ ${est.symbolAndPrice}` : ""} {diffParty < 0 ? ` You will be refunded ≈ ${est.symbolAndPrice}` : ""}
                        </b>
                      </span>
                    )}
                </div>
              )}
              {changed && (
                <>
                  <Button
                    loading={updatingParticipants}
                    variant="accent"
                    size="md"
                    fullWidth
                    style={{ marginTop: 10 }}
                    onClick={() => {
                      // setSaved('party');
                      /*dispatch(
                        setManageBookingPopup({
                          saved: "party",
                        })
                      );*/
                      UpdateTheParticipantsDo()
                      /*onApplyParty(
                        newParty,
                        delta,
                        Math.max(0, seatsLeft - delta)
                      );*/
                    }}
                  >
                    {"Confirm change — " + newParty}
                  </Button>
                  {
                    errorMessageUpdatingParticipants &&
                    <>
                      <p className="text-red-600">{errorMessageUpdatingParticipants}</p>
                    </>
                  }
                </>
              )}
            </div>
            <div style={card}>
              <div
                style={{
                  fontSize: 15,
                  fontWeight: 800,
                  color: "var(--wit-navy-800)",
                }}
              >
                Move to another day
              </div>
              <div
                style={{
                  fontSize: 12.5,
                  color: "var(--color-text-subtle)",
                  margin: "3px 0 10px",
                  lineHeight: 1.5,
                }}
              >
                Same walk, new date, time or group — pick from live availability
                right here. No change fee; you only settle any price difference.
              </div>
              <Button
                variant="secondary"
                size="md"
                fullWidth
                leftIcon="calendar"
                onClick={() => {
                  // setView('move')
                  dispatch(
                    setManageBookingPopup({
                      view: "move",
                    })
                  );
                }}
              >
                Pick a new date or time
              </Button>
            </div>
            {
              booking?.cancellable && <button
                onClick={() => {
                  // setView('cancel')
                  dispatch(
                    setManageBookingPopup({
                      view: "cancel",
                    })
                  );
                  console.log("Cancellation is opening....");
                }}
                style={{
                  background: "none",
                  border: "none",
                  padding: "2px 0 0",
                  fontSize: 13.5,
                  fontWeight: 700,
                  color: "var(--wit-error, #b3261e)",
                  cursor: "pointer",
                  textAlign: "center",
                }}
              >
                {
                  b.paid_initial ? `Cancel booking — full refund` : `Cancel booking`
                }
              </button>
            }
          </Fragment>
        )}
      </Fragment>
    );
  }

  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 90 }}>
      <div
        onClick={onClose}
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(10,25,47,.45)",
        }}
      ></div>
      <div
        className="wit-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Manage booking"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          maxHeight: "90%",
          background: "var(--color-bg)",
          borderRadius: "24px 24px 0 0",
          display: "flex",
          flexDirection: "column",
          boxShadow: "var(--shadow-xl)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: "14px 16px 10px",
            background: "var(--color-surface)",
            borderBottom: "1px solid var(--color-border)",
            display: "flex",
            alignItems: "center",
            gap: 10,
            flex: "none",
          }}
        >
          {manageState.view === "move" && !manageState.saved && (
            <IconButton
              icon="chevron-left"
              label="Back"
              size="sm"
              variant="surface"
              onClick={() => {
                //setView('main')
                dispatch(
                  setManageBookingPopup({
                    view: "main",
                  })
                );
              }}
            />
          )}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: 17,
                fontWeight: 800,
                color: "var(--wit-navy-800)",
              }}
            >
              {manageState.view === "move" && !manageState.saved
                ? "Move your walk"
                : "Manage booking"}
            </div>
            <div
              style={{
                fontSize: 12.5,
                color: "var(--color-text-muted)",
                marginTop: 2,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {tour.shortTitle || tour.title} · {b.date} · {
                timeLabel
              }
            </div>
          </div>
          <IconButton
            icon="x"
            label="Close"
            size="sm"
            variant="surface"
            onClick={onClose}
          />
        </div>
        <div
          style={{
            overflowY: "auto",
            padding: "14px 16px calc(16px + env(safe-area-inset-bottom))",
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          {body}
          {manageState.saved && (
            <Button variant="accent" size="lg" fullWidth onClick={onClose}>
              Done
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}