import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { EBookingStatus, EBookingTypeKind } from "@/utils/interface-database";
import { IBooking, IFrontendAvailabilitySlot, IFrontendRate, IFrontendRateWithPrices, ITourThumbnail } from "@/utils/interface-frontend";
import { Fragment, useEffect, useState } from "react";
import { Badge, Button } from "../shared";
import { Icon } from "../icons";
// import { setManageBookingPopup } from "@/redux/booking/bookingSlice";
import { LoadSlots } from "@/utils/booking-server";
import { setManageBookingPopup, setPanelSelectingTimeManage, setPaymentMethod } from "@/redux/booking/bookingSliceManage";
import { LoadJSONCache } from "@/utils/api";
import { IBokunBookingStartTime } from "@/utils/interface-bokun";
import { getBookedProductDetails, getBookingPrice } from "@/utils/booking-client";
import { GetPriceByCurrency } from "@/utils/strings";
import { useRouter } from "@/translations-engine/routing";

export default function BookingCard({
  b,
  tour,
  upcoming,
  onRebook,
  onPay,
  onView,
  onReview,
  onVoucher,
  onManage,
  namesState,
  onAddDetails,
}: {
  b: IBooking;
  tour: ITourThumbnail;
  upcoming: boolean;
  onRebook: (tour: ITourThumbnail) => void;
  onPay: (tour: ITourThumbnail) => void;
  onView: (tour: ITourThumbnail) => void;
  onReview: (booking: IBooking) => void;
  onVoucher: (booking: IBooking) => void;
  onManage: (booking: IBooking, tour: ITourThumbnail) => void;
  namesState: "due" | "done" | "locked";
  onAddDetails: () => void;
}) {
  // console.log("tour::::", tour);

  // b.

  // const manageState = useAppSelector((state) => state.booking.manageBooking);
  const manageState = useAppSelector((state) => state.bookingManage);

  const reserved = b.status === EBookingStatus.RESERVED;
  const confirmed_not_paid = b.status === EBookingStatus.CONFIRMED && !b.paid_initial;
  // const cancelled = b.status === EBookingStatus.CANCELLED;
  const [cancelled, setCancelled] = useState(
    b.status === EBookingStatus.CANCELLED
  );
  const [countdown, setCountdown] = useState("");
  const [isExpired, setIsExpired] = useState(false);
  const [formattedTime, setFormattedTime] = useState("");
  const rateState = useAppSelector((state) => state.controls.rate);

  const dispatch = useAppDispatch();

  const router = useRouter();

  const bookedParticipants = b?.participants || { adults: 0, children: 0, infants: 0 };

  const priceBooking = getBookingPrice({
    bookingType: b?.bookingType as EBookingTypeKind,
    bookingTypes: manageState.panelSelectingTime.bookingTypes,
    rates: manageState.panelSelectingTime.rates,
    rateId: manageState.panelSelectingTime.selectedRateId,
    timeId: manageState.panelSelectingTime.selectedTime,
    participants: bookedParticipants,
    prices: manageState.panelSelectingTime.prices,
  })
  const priceBookingRate = GetPriceByCurrency({
    decimals: 2,
    priceEuros: priceBooking.price > 0 ? priceBooking.price : b.price,
    rate: rateState.selectedRate
  });

  // checking last cancelled
  useEffect(() => {
    if (manageState.cancelled_bookings_ids.includes(b.booking_id)) {
      setCancelled(true);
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
      hour: "2-digit",
      minute: "2-digit",
    });
    setFormattedTime(timeStr);

    // Ticking countdown interval (updates every second)
    const updateTimer = () => {
      const now = new Date().getTime();
      const difference = expirationTime - now;

      if (difference <= 0) {
        setIsExpired(true);
        setCountdown("expired");
        clearInterval(timerInterval);
      } else {
        const totalMinutes = Math.floor(difference / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);

        setCountdown(
          `in ${totalMinutes}m ${seconds < 10 ? "0" : ""}${seconds}s`
        );
      }
    };

    updateTimer(); // Run immediately on mount
    const timerInterval = setInterval(updateTimer, 1000);

    return () => clearInterval(timerInterval);
  }, [reserved, b?.datetime_reserved_expiration]);

  // const badgeTone = cancelled ? 'neutral' : reserved ? 'neutral' : (upcoming || b.status === EBookingStatus.CONFIRMED) ? 'success' : 'neutral';
  const getBadgeTone = () => {
    // return 'success';
    if (cancelled) return "neutral";
    if (reserved) return "neutral";
    if (upcoming || b.status === EBookingStatus.CONFIRMED) return "success";
    return "neutral";
  };

  const [loadingDetailsForPayment, setLoadingDetailsForPayment] = useState(false);
  const loadDetailsForCompletingPayment = async () => {
    setLoadingDetailsForPayment(true);
    const details = await getBookedProductDetails({
      booking_id: b.booking_id,
      productConfirmationCode: b.ref
    });
    // details.payment_method.details
    console.log("details:::", details);

    dispatch(setPaymentMethod(details.payment_method));
    dispatch(setManageBookingPopup({
      // booking: b,
      booking: b,
      // tour: T.find((t: ITourThumbnail) => t.id === b.tourId) as ITourThumbnail,
      tour: tour,
      view: "initial-payment",
      saved: null
    }))

    console.log("Manage booking popup set for initial payment", manageState.view);

    setLoadingDetailsForPayment(false);
  }

  const [loading, setLoading] = useState(false);
  const setToManageTheBooking = async () => {

    setLoading(true);
    const payloadAvail = {
      date: b.dateYYYYMMDD,
      tourSlug: tour.id
    };

    const tourDetails = await LoadJSONCache<{
      ok: boolean;
      message: string;
      tour: ITourThumbnail;
      // bookingTypes: IBookingTypeDetails[];
      rates: IFrontendRate[];
      times: IBokunBookingStartTime[];
      // availabilities: IFrontendAvailabilitySlot[];
      prices: IFrontendRateWithPrices[];
    } | null>(tour.id, "tours");

    const loadAvailabilities = await LoadSlots(payloadAvail);
    setLoading(false);
    console.log("loadAvailabilities:::", loadAvailabilities, payloadAvail);
    const slotsForTheBookingRate = loadAvailabilities.availabilities.filter((slot: IFrontendAvailabilitySlot) => slot.defaultRateId === b.rate_id);
    console.log("slotsForTheBookingRate:::", slotsForTheBookingRate);



    dispatch(
      setManageBookingPopup({
        // booking: b,
        booking: b,
        // tour: T.find((t: ITourThumbnail) => t.id === b.tourId) as ITourThumbnail,
        tour: tour,
        view: "main",
        saved: null
      })
    )
    const selectedSlot = slotsForTheBookingRate.find((slot: IFrontendAvailabilitySlot) => slot.startTimeId === b.time_slot_id && slot.defaultRateId === b.rate_id) || null;
    console.log("selectedSlot::::", selectedSlot);
    dispatch(
      setPanelSelectingTimeManage(
        {
          availableTimes: slotsForTheBookingRate,
          selectedTime: b.time_slot_id,
          selectedRateId: b.rate_id,
          selectedType: b.bookingType,

          times: tourDetails?.times || [],
          rates: tourDetails?.rates || [],
          prices: tourDetails?.prices || [],

          participants: b.participants,

          selectedSlot: selectedSlot,

          bookingTypes: loadAvailabilities.bookingTypes || []
        }
      )
    )
  }

  return (
    <div
      data-component="BookingCard"
      data-reference={b.ref}
      style={{
        background: "var(--color-surface)",
        border: "1px solid var(--color-border)",
        borderRadius: "var(--radius-lg)",
        overflow: "hidden",
        boxShadow: "var(--shadow-xs)",
      }}
    >
      <div style={{ display: "flex", gap: 12, padding: 12 }}>
        <img
          src={tour.image}
          alt=""
          style={{
            width: 76,
            height: 76,
            borderRadius: "var(--radius-md)",
            objectFit: "cover",
            flex: "none",
          }}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              marginBottom: 4,
            }}
          >
            {/* reserved = a status, not an alarm — neutral outline, yellow stays on actions */}
            <Badge
              tone={getBadgeTone()}
              size="sm"
              icon={
                cancelled
                  ? "x"
                  : reserved
                    ? "clock"
                    : upcoming
                      ? "check"
                      : undefined
              }
            >
              {cancelled
                ? "CANCELLED"
                : reserved
                  ? `Reserved · confirm due ${formattedTime} (${isExpired ? "Expired" : countdown
                  })`
                  : b.status}
            </Badge>
            {!upcoming && !b.reviewed && (
              <span
                style={{
                  fontSize: 11.5,
                  fontWeight: 700,
                  color: "var(--wit-yellow-700)",
                }}
              >
                Leave a review
              </span>
            )}
          </div>
          <div
            style={{
              fontSize: 14.5,
              fontWeight: 700,
              color: "var(--wit-navy-800)",
              lineHeight: 1.3,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {tour.title}
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontSize: 12.5,
              color: "var(--color-text-subtle)",
              marginTop: 5,
            }}
          >
            <Icon name="calendar" size={13} color="var(--wit-gray-500)" />
            {b.date} · {b.timeString} · {b.party}
          </div>
        </div>
      </div>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 8,
          padding: "0 12px 12px",
        }}
      >
        {upcoming ? (
          cancelled ? (
            <Fragment>
              <Button
                variant="accent"
                size="sm"
                leftIcon="calendar"
                onClick={() => {
                  onRebook(tour);
                }}
                style={{ flex: 1 }}
              >
                Book again — pick a date
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onView(tour)}
              >
                View walk
              </Button>
            </Fragment>
          )
            : confirmed_not_paid ? (
              <Fragment>
                <Button
                  loading={loadingDetailsForPayment}
                  variant="accent"
                  size="sm"
                  leftIcon="lock"
                  onClick={() => {
                    // (onPay || onRebook)(tour)
                    // router.push(`/checkout?bid=${b.booking_id}`);

                    loadDetailsForCompletingPayment()


                  }}
                  style={{ flex: 1 }}
                >
                  {`Complete payment · ${
                    // b.due
                    priceBookingRate.symbolAndPrice
                    }`}
                </Button>
                {
                  (b.cancellable || b.updatable) && <>
                    <Button
                      variant="secondary"
                      loading={loading}
                      size="sm"
                      onClick={() => {
                        // onManage(b, tour);
                        setToManageTheBooking()
                      }}
                    >
                      Manage
                    </Button>
                  </>
                }
              </Fragment>
            )
              : reserved ? (
                <Fragment>
                  <Button
                    variant="accent"
                    size="sm"
                    leftIcon="lock"
                    onClick={() => {
                      // (onPay || onRebook)(tour)
                      console.log(b)
                      router.push(`/checkout?bid=${b.booking_id}`);
                    }}
                    style={{ flex: 1 }}
                  >
                    Confirm the Booking
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onView(tour)}
                  >
                    View
                  </Button>
                </Fragment>
              ) : (
                <Fragment>
                  <Button
                    variant="primary"
                    size="sm"
                    leftIcon="ticket"
                    onClick={() => {
                      onVoucher ? onVoucher(b) : onView(tour);
                    }}
                    style={{ flex: 1 }}
                  >
                    View voucher
                  </Button>
                  {
                    (b.cancellable || b.updatable) && <>
                      <Button
                        variant="secondary"
                        loading={loading}
                        size="sm"
                        onClick={() => {
                          // onManage(b, tour);

                          setToManageTheBooking()


                        }}
                      >
                        Manage
                      </Button>
                    </>
                  }
                </Fragment>
              )
        ) : (
          <Fragment>
            {/* rebooking picks a fresh date first — never an instant charge */}
            <Button
              variant="accent"
              size="sm"
              leftIcon="calendar"
              onClick={() => onRebook(tour)}
              style={{ flex: 1 }}
            >
              Rebook — pick a date
            </Button>
            {!b.reviewed && (
              <Button
                variant="secondary"
                size="sm"
                leftIcon="star"
                onClick={() => onReview && onReview(b)}
              >
                Review
              </Button>
            )}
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
      {namesState === "due" && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "9px 12px",
            background: "var(--wit-warning-bg)",
            borderTop: "1px solid var(--wit-yellow-200)",
          }}
        >
          <Icon
            name="user"
            size={14}
            color="var(--wit-warning)"
            style={{ flex: "none" }}
          />
          <span
            style={{
              flex: 1,
              fontSize: 12.5,
              fontWeight: 700,
              color: "var(--wit-navy-800)",
            }}
          >
            Traveller details required — the venue needs them to issue your
            tickets
          </span>
          <Button variant="primary" size="sm" onClick={onAddDetails}>
            Add details
          </Button>
        </div>
      )}
      {namesState === "done" && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 7,
            padding: "9px 12px",
            background: "var(--wit-gray-50)",
            borderTop: "1px solid var(--color-border)",
            fontSize: 12.5,
            fontWeight: 600,
            color: "var(--wit-navy-800)",
          }}
        >
          <Icon
            name="check-circle"
            size={14}
            color="var(--wit-success)"
            style={{ flex: "none" }}
          />
          Traveller details complete — {b.party}
        </div>
      )}
      {namesState === "locked" && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 7,
            padding: "9px 12px",
            background: "var(--wit-gray-50)",
            borderTop: "1px solid var(--color-border)",
            fontSize: 12.5,
            fontWeight: 600,
            color: "var(--wit-navy-800)",
          }}
        >
          <Icon
            name="lock"
            size={14}
            color="var(--wit-navy-600)"
            style={{ flex: "none" }}
          />
          Names are confirmed with the venue — need a change? Contact us and
          we’ll try.
        </div>
      )}
    </div>
  );
}