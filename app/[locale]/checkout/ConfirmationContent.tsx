"use client";

import { Icon, IconButton } from "@/components-tailwind/icons";
import { Badge, Button, Input } from "@/components-tailwind/shared";
import { setVoucherPopup } from "@/redux/booking/bookingSlice";
import {
  ECheckoutStep,
  setPassangerInfoByIds,
  setProcessing,
} from "@/redux/booking/checkoutSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { useRouter } from "@/translations-engine/routing";
import { updatePassengersInfo } from "@/utils/booking-client";
import { IBookedPassangersForUpdate } from "@/utils/interface-bokun";
import { ICartListItemFrontend } from "@/utils/interface-frontend";
import { GetPriceByCurrency } from "@/utils/strings";
import { useLocale } from "next-intl";
import { ChangeEvent, useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Fragment } from "react/jsx-runtime";

export default function ConfirmationContent() {
  const checkout = useAppSelector((state) => state.checkout);
  const auth = useAppSelector((state) => state.auth);
  const dispatch = useDispatch();
  const router = useRouter();

  const items: ICartListItemFrontend[] =
    checkout.checkoutDetails.details?.items || [];
  const multi = items.length > 1;

  const lang = useLocale();

  console.log("items[0]:::", items[0]);
  // const party = items[0].party;
  const party = items[0] ? items[0].bookingForCard.party : "-";
  // const lang = items[0].lang;
  // const lang = "[English]";
  // const dateTime = shownItems[0].dateTime;
  const dateTime = items[0]
    ? `${items[0].bookingForCard.date} ${items[0].bookingForCard.timeString}`
    : "-";
  const optName = items[0] ? items[0].bookingForCard.bookingType : "-";
  const selectedAddons: any[] = [];
  const tickets = checkout.checkoutDetails.details?.items.length || 0;

  // const dayBefore = t.ticketing === 'day-before';
  // const guideTix = t.ticketing === 'guide'; // food tour etc — the guide brings tickets on the day
  const dayBefore = true;
  const guideTix = true;
  const emailSub = dayBefore
    ? "Itinerary in your inbox — named venue tickets follow the day before"
    : "Itinerary and tickets are in your inbox";

  // const t = tour || {};

  // const [voucherOpen, setVoucherOpen] = useState(false);
  const [namesOpen, setNamesOpen] = useState(false);
  const [namesSaved, setNamesSaved] = useState(false);
  const namedItems: ICartListItemFrontend[] =
    checkout.checkoutDetails.details?.items.filter(
      (it) => it.booking?.party_object !== null,
    ) || [];
  const named = namedItems.length > 0;

  const sortedItems = [...items].sort(
    (a, b) => a.bookingForCard.date_start_ms - b.bookingForCard.date_start_ms
  );
  console.log("sortedItems:::", sortedItems);
  let chargeLabel = "-";
  if (sortedItems.length > 0) {
    chargeLabel = multi ? ` across ${items.length} bookings, starting ${sortedItems[0].bookingForCard.date_charging}` : ` on ${items[0].bookingForCard.date_charging}`;
  }
  const addonsTotal = 0;
  const total = (checkout.checkoutDetails.details?.total || 0) + addonsTotal;

  const selectedRate = useAppSelector(state => state.controls.rate.selectedRate);
  const priceTotal = GetPriceByCurrency({
    priceEuros: total,
    rate: selectedRate,
    decimals: 2
  });

  useEffect(() => {
    if (checkout.step === ECheckoutStep.CONFIRMED && named && !namesSaved) {
      const id = setTimeout(() => setNamesOpen(true), 700);
      return () => clearTimeout(id);
    }
  }, [checkout.step === ECheckoutStep.CONFIRMED]);

  console.log("items:::", items);

  const onAccount = () => {
    router.push("/account");
  };

  // const [savingParticipantDetails, setSavingParticipantDetails] = useState(false);

  if (items.length === 0) {
    return null;
  }

  const SaveTheTravellersDetailsDo = async () => {
    // setSavingParticipantDetails(true);
    dispatch(setProcessing(true));
    // TODO: Save the travellers details

    const detailsForSaving = await updatePassengersInfo({
      booking_id: checkout.booking?.id || "",
      authUser: auth.user,
      passangerInfo: checkout.passangersInfo || [],
    });

    console.log("checkout.passangersInfo:::", checkout.passangersInfo);
    console.log("detailsForSaving:::", detailsForSaving);

    if (detailsForSaving.ok) {
      setNamesSaved(true);
    }

    // setSavingParticipantDetails(false);
    dispatch(setProcessing(false));
  };

  const payment_method_details = (() => {
    if (checkout.existingPaymentMethod?.details?.type === "card") {
      return `${checkout.existingPaymentMethod?.details?.type.toUpperCase()} - ${checkout.existingPaymentMethod?.details?.card.brand.toUpperCase() || ""} ${checkout.existingPaymentMethod?.details?.card?.last4 || ""}`;
    }
    else if (checkout.existingPaymentMethod?.details?.type === "paypal") {
      return `${checkout.existingPaymentMethod?.details?.type.toUpperCase()} - ${checkout.existingPaymentMethod?.details?.paypal?.payer_email.split("@").join(" @ ") || ""}`;
    }
    return "Credit Card";
  })();

  // const namesParticipantsMode = 'namesDob';
  let namesParticipantsMode = "";

  return (
    <>
      <div
        style={{
          height: "100%",
          position: "relative",
          overflow: "hidden",
          background: "var(--color-bg)",
        }}
      >
        <div
          data-scroll="column"
          style={{
            height: "100%",
            overflowY: "auto",
            scrollbarWidth: "none",
            paddingBottom: 30,
          }}
        >
          <div
            style={{
              padding: "calc(env(safe-area-inset-top) + 16px) 20px 8px",
            }}
          >
            <IconButton
              icon="x"
              label="Close"
              variant="surface"
              onClick={() => {
                router.push("/");
              }}
            />
          </div>
          <div style={{ textAlign: "center", padding: "12px 24px 24px" }}>
            <div
              style={{
                width: 76,
                height: 76,
                borderRadius: "50%",
                background: "var(--wit-success-bg)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 18px",
              }}
            >
              <Icon
                name="check-circle"
                size={42}
                color="var(--wit-success)"
                strokeWidth={2.2}
              />
            </div>
            <h1
              style={{
                fontSize: 26,
                fontWeight: 800,
                color: "var(--wit-navy-800)",
                margin: "0 0 8px",
              }}
            >
              {multi
                ? `You're all booked — ${items.length} walks!`
                : "You're all booked!"}
            </h1>
            <p
              style={{
                fontFamily: "var(--font-serif)",
                fontStyle: "italic",
                fontSize: 15.5,
                lineHeight: 1.5,
                color: "var(--wit-navy-700)",
                margin: "0 auto 8px",
                maxWidth: 300,
              }}
            >
              You didn't just book a walk — Florence is about to feel like
              yours.
            </p>
            <p
              style={{
                fontSize: 14.5,
                color: "var(--color-text-muted)",
                margin: "0 auto",
                maxWidth: 280,
              }}
            >
              {
                // reserved
                checkout.whenToPay === "payment-later-reserve-now"
                  ? "Your spots are reserved — nothing to pay today. Your full itinerary is in your inbox."
                  : "Your booking is confirmed and a full itinerary has been sent to your email."
              }
            </p>
            <div
              style={{
                display: "inline-block",
                marginTop: 16,
                padding: "8px 16px",
                background: "var(--wit-gray-100)",
                borderRadius: "var(--radius-pill)",
                fontSize: 13,
                fontWeight: 700,
                color: "var(--wit-navy-700)",
              }}
            >
              Ref · {checkout.booking?.confirmation_code}
            </div>
          </div>
          <div style={{ padding: "0 20px" }}>
            <div
              style={{
                background: "var(--color-surface)",
                border: "1px solid var(--color-border)",
                borderRadius: "var(--radius-lg)",
                padding: 18,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 14,
                }}
              >
                <h3
                  style={{
                    fontSize: 16,
                    fontWeight: 800,
                    color: "var(--wit-navy-800)",
                    margin: 0,
                  }}
                >
                  Booking confirmation
                </h3>
                <Badge
                  tone={
                    // reserved
                    checkout.whenToPay === "payment-later-reserve-now"
                      ? "neutral"
                      : "success"
                  }
                  icon={
                    // reserved
                    checkout.whenToPay === "payment-later-reserve-now"
                      ? "clock"
                      : "check"
                  }
                >
                  {
                    // reserved
                    checkout.whenToPay === "payment-later-reserve-now"
                      ? "Reserved — pay later"
                      : "Confirmed"
                  }
                </Badge>
              </div>
              {(multi
                ? items.map((it, i) => [
                  `Walk ${i + 1} - ${it.booking.confirmation_code_product}`,
                  `${it.booking.label} - ${it.booking.dateLabel}`,
                ])
                : [
                  ["Place", items[0].title],
                  ["Date", dateTime],
                  ["Participants", party],
                ].concat(optName ? [["Group", optName]] : [])
              )
                // .concat([['Language', lang]])
                // .concat(pricing.discount > 0 ? [['Promotion', `−${D.CUR.fmt2(pricing.discount)}`]] : [])
                // .concat([["Promotion", "None"]])
                .concat([["Payment method", payment_method_details]])
                .concat([["Total", priceTotal.symbolAndPrice]])
                .concat(
                  selectedAddons.length
                    ? [
                      [
                        "Add-ons",
                        selectedAddons
                          .map((a) => a.title.replace(/ —.*/, ""))
                          .join(", "),
                      ],
                    ]
                    : [],
                )
                .map(([k, v]) => (
                  <div
                    key={k}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 12,
                      padding: "8px 0",
                      borderTop: "1px solid var(--color-border)",
                      fontSize: 14,
                    }}
                  >
                    <span
                      style={{
                        color: "var(--color-text-subtle)",
                        flex: "none",
                      }}
                    >
                      {k}
                    </span>
                    <span
                      style={{
                        fontWeight: 700,
                        color: "var(--wit-navy-800)",
                        textAlign: "right",
                      }}
                    >
                      {v}
                    </span>
                  </div>
                ))}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                  marginTop: 14,
                  padding: 12,
                  background: "var(--wit-gray-50)",
                  borderRadius: "var(--radius-md)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                  }}
                >
                  <Icon
                    name="ticket"
                    size={18}
                    color="var(--wit-navy-600)"
                    style={{ flex: "none" }}
                  />
                  <span
                    style={{
                      flex: "none",
                      fontSize: 13,
                      fontWeight: 700,
                      color: "var(--wit-navy-800)",
                      textAlign: "center",
                    }}
                  >
                    {dayBefore
                      ? `${tickets} venue ticket${tickets > 1 ? "s" : ""} · emailed the day before`
                      : guideTix
                        ? `${tickets} ticket${tickets > 1 ? "s" : ""} · your guide brings them`
                        : `${tickets} ticket${tickets > 1 ? "s" : ""} · sent by email`}
                  </span>
                </div>
                {checkout.checkoutDetails.details?.items.map((item, index) => {
                  return (
                    <Button
                      key={`button-ticket-${index}`}
                      data-button="download-voucher"
                      className=""
                      variant="accent"
                      size="sm"
                      fullWidth
                      leftIcon="download"
                      onClick={() => {
                        // setVoucherOpen(true)
                        dispatch(
                          setVoucherPopup({
                            showPopup: true,
                            booking: item.bookingForCard,
                            tour: item.tour,
                            // booking: item.,
                            // tour: item.tour
                          }),
                        );
                      }}
                    >
                      <span className="hidden md:inline">Download voucher -{" "}</span>
                      {item.booking.confirmation_code_product}
                    </Button>
                  );
                })}
              </div>
            </div>
            {
              // voucherOpen && window.WIT_VoucherSheet && createElement(window.WIT_VoucherChooser || window.WIT_VoucherSheet, { b: { ref: bookedRef, date: dateTime, party, status: reserved ? 'Reserved' : 'Confirmed', option: optName, more: items.length - 1 }, tour: t, onClose: () => setVoucherOpen(false) })
            }
            {named &&
              (namesSaved ? (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    marginTop: 12,
                    padding: "10px 12px",
                    background: "var(--wit-gray-50)",
                    border: "1px solid var(--color-border)",
                    borderRadius: "var(--radius-md)",
                    fontSize: 12.5,
                    fontWeight: 600,
                    color: "var(--wit-navy-800)",
                    textAlign: "left",
                  }}
                >
                  <Icon
                    name="check-circle"
                    size={15}
                    color="var(--wit-success)"
                    style={{ flex: "none" }}
                  />
                  Traveller details complete — the venue receives each walker’s
                  name.
                </div>
              ) : (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    marginTop: 12,
                    padding: "9px 12px",
                    background: "var(--wit-warning-bg)",
                    border: "1px solid var(--wit-yellow-200)",
                    borderRadius: "var(--radius-md)",
                  }}
                >
                  <Icon
                    name="user"
                    size={15}
                    color="var(--wit-warning)"
                    style={{ flex: "none" }}
                  />
                  <span
                    style={{
                      flex: 1,
                      fontSize: 12.5,
                      fontWeight: 700,
                      color: "var(--wit-navy-800)",
                      textAlign: "left",
                    }}
                  >
                    Traveller details required - the venue needs them before
                    your tickets can be issued
                  </span>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setNamesOpen(true)}
                  >
                    Add / Edit details
                  </Button>
                </div>
              ))}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr",
                gap: 10,
                marginTop: 16,
              }}
            >
              {[
                ["ticket", "Prepare", null],
                ["calendar", "Add to calendar", null],
                [
                  "message",
                  "Support",
                  // onHelp
                  () => { },
                ],
              ].map(([ic, l, fn]) => (
                <div
                  key={l as string}
                  onClick={() => {
                    // fn || undefined
                  }}
                  style={{
                    background: "var(--wit-gray-50)",
                    borderRadius: "var(--radius-md)",
                    padding: "14px 8px",
                    textAlign: "center",
                    cursor: fn ? "pointer" : "default",
                  }}
                >
                  <Icon
                    name={ic as string}
                    size={20}
                    color="var(--wit-navy-600)"
                    style={{ margin: "0 auto 6px" }}
                  />
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: "var(--wit-navy-800)",
                    }}
                  >
                    {l as string}
                  </div>
                </div>
              ))}
            </div>
            {/* cross-sell — more walks in the same city, at list price */}
            {
              // onTour &&
              <div style={{ marginTop: 20, textAlign: "left" }}>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    letterSpacing: ".08em",
                    textTransform: "uppercase",
                    color: "var(--wit-yellow-700)",
                  }}
                >
                  While you're in Florence
                </div>
                <h3
                  style={{
                    fontSize: 19,
                    fontWeight: 800,
                    color: "var(--wit-navy-800)",
                    margin: "5px 0 2px",
                  }}
                >
                  Add another walk
                </h3>
                <p
                  style={{
                    fontSize: 13,
                    color: "var(--color-text-muted)",
                    margin: "0 0 12px",
                    lineHeight: 1.5,
                  }}
                >
                  More small-group walks led by locals — same free 24h
                  cancellation and reserve-now-pay-later.
                </p>
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 10 }}
                >
                  {
                    // D.FLORENCE_MORE.concat(D.FLORENCE_ICONS).filter(x => !items.some(i => i.tourId === x.id)).slice(0, 2).map((x:any) => {
                    [].map((x: any) => {
                      const p =
                        Number(String(x.price).replace(/[^0-9.]/g, "")) || 0;
                      return (
                        <div
                          key={x.id}
                          onClick={() => {
                            // onTour(x)
                          }}
                          style={{
                            display: "flex",
                            gap: 12,
                            alignItems: "center",
                            background: "var(--color-surface)",
                            border: "1px solid var(--color-border)",
                            borderRadius: "var(--radius-lg)",
                            padding: 10,
                            cursor: "pointer",
                            boxShadow: "var(--shadow-xs)",
                          }}
                        >
                          <img
                            src={x.image}
                            alt=""
                            loading="lazy"
                            style={{
                              width: 62,
                              height: 62,
                              borderRadius: "var(--radius-md)",
                              objectFit: "cover",
                              flex: "none",
                            }}
                          />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                              style={{
                                fontSize: 13.5,
                                fontWeight: 700,
                                color: "var(--wit-navy-800)",
                                lineHeight: 1.3,
                                display: "-webkit-box",
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: "vertical",
                                overflow: "hidden",
                              }}
                            >
                              {x.shortTitle || x.title}
                            </div>
                            <div style={{ fontSize: 12.5, marginTop: 4 }}>
                              <span
                                style={{
                                  fontWeight: 800,
                                  color: "var(--wit-navy-800)",
                                }}
                              >
                                {
                                  // D.CUR.fmt2(p)
                                  "$45"
                                }
                              </span>
                              <span
                                style={{
                                  color: "var(--color-text-subtle)",
                                  marginLeft: 4,
                                }}
                              >
                                pp
                              </span>
                            </div>
                          </div>
                          <Icon
                            name="chevron-right"
                            size={18}
                            color="var(--wit-gray-400)"
                            style={{ flex: "none" }}
                          />
                        </div>
                      );
                    })
                  }
                </div>
              </div>
            }
            {/* prepare — the practical stuff that prevents day-of problems */}
            <div
              style={{
                background: "var(--wit-cream)",
                border: "1px solid var(--wit-yellow-200)",
                borderRadius: "var(--radius-lg)",
                padding: "14px 16px",
                marginTop: 16,
                textAlign: "left",
              }}
            >
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 800,
                  color: "var(--wit-navy-800)",
                  marginBottom: 9,
                }}
              >
                Before you walk
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                {[
                  "Arrive 5 minutes early — your guide will recognise the group",
                ]
                  .concat(
                    // t.goodToKnow
                    false || [
                      "Comfortable shoes — Florence is best on cobblestones",
                      "Shoulders and knees covered for church interiors",
                    ],
                  )
                  .map((x, i) => (
                    <div
                      key={i}
                      style={{
                        display: "flex",
                        gap: 8,
                        alignItems: "flex-start",
                      }}
                    >
                      <Icon
                        name="check-circle"
                        size={15}
                        color="var(--wit-yellow-600)"
                        style={{ flex: "none", marginTop: 2 }}
                      />
                      <span
                        style={{
                          fontSize: 13,
                          lineHeight: 1.45,
                          color: "var(--wit-navy-800)",
                        }}
                      >
                        {x}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
            {/* receipt trail — what happened, in plain sight */}
            <div
              style={{
                background: "var(--color-surface)",
                border: "1px solid var(--color-border)",
                borderRadius: "var(--radius-lg)",
                padding: "4px 16px",
                marginTop: 16,
              }}
            >
              {// reserved
                (checkout.whenToPay === "payment-later-reserve-now"
                  ? [
                    [
                      "clock",
                      "Payment scheduled",
                      `${
                      // D.CUR.fmt2(0)
                      "$0"
                      } today · ${priceTotal.symbolAndPrice} charged ${chargeLabel}`,
                      "Scheduled",
                      "var(--wit-warning)",
                    ],
                    [
                      "message",
                      "Confirmation email sent",
                      emailSub,
                      "Sent",
                      "var(--wit-success-text)",
                    ],
                  ]
                  : [
                    [
                      "check-circle",
                      "Payment completed",
                      `€${total.toFixed(2)} · processed securely by Stripe`,
                      "Paid",
                      "var(--wit-success-text)",
                    ],
                    [
                      "message",
                      "Confirmation email sent",
                      emailSub,
                      "Sent",
                      "var(--wit-success-text)",
                    ],
                  ]
                ).map(([ic, name, sub, status, color], i) => (
                  <div
                    key={name}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 11,
                      padding: "11px 0",
                      borderTop: i > 0 ? "1px solid var(--color-border)" : "none",
                    }}
                  >
                    <span
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: "50%",
                        background: "var(--wit-gray-50)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flex: "none",
                      }}
                    >
                      <Icon name={ic} size={16} color={color} />
                    </span>
                    <div style={{ flex: 1, minWidth: 0, textAlign: "left" }}>
                      <div
                        style={{
                          fontSize: 13.5,
                          fontWeight: 700,
                          color: "var(--wit-navy-800)",
                        }}
                      >
                        {name}
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: "var(--color-text-subtle)",
                          marginTop: 1,
                        }}
                      >
                        {sub}
                      </div>
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 800, color }}>
                      {status}
                    </span>
                  </div>
                ))}
            </div>
            {/* change / cancel — self-service, no support ticket needed */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                marginTop: 12,
                padding: "12px 14px",
                border: "1px solid var(--color-border)",
                borderRadius: "var(--radius-md)",
                background: "var(--color-surface)",
              }}
            >
              <div style={{ flex: 1, textAlign: "left" }}>
                <div
                  style={{
                    fontSize: 13.5,
                    fontWeight: 700,
                    color: "var(--wit-navy-800)",
                  }}
                >
                  Need to change or cancel?
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: "var(--color-text-subtle)",
                    marginTop: 1,
                  }}
                >
                  {checkout.booking?.earliestActivityStartToday
                    ? "Today's walks are non-refundable, but you can still move your date yourself."
                    : "Reschedule, edit guests or cancel — self-service, in two taps."}
                </div>
              </div>
              <Button variant="secondary" size="sm" onClick={onAccount}>
                Manage booking
              </Button>
            </div>
            <Button
              variant="secondary"
              size="lg"
              fullWidth
              style={{ marginTop: 12 }}
              onClick={onAccount}
            >
              Open my trips
            </Button>
          </div>
        </div>
        {named && namesOpen && !namesSaved && (
          <div style={{ position: "absolute", inset: 0, zIndex: 90 }}>
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: "rgba(10,25,47,.45)",
              }}
            ></div>
            <div
              className="wit-sheet"
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 0,
                maxHeight: "88%",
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
                }}
              >
                <div style={{ flex: 1, minWidth: 0, textAlign: "left" }}>
                  <div
                    style={{
                      fontSize: 17,
                      fontWeight: 800,
                      color: "var(--wit-navy-800)",
                    }}
                  >
                    Who’s walking?
                  </div>
                  <div
                    style={{
                      fontSize: 12.5,
                      color: "var(--color-text-muted)",
                      marginTop: 2,
                    }}
                  >
                    Required by the venue to issue your tickets — takes a
                    minute, and timed entries can sell out.
                  </div>
                </div>
              </div>
              <div
                style={{
                  overflowY: "auto",
                  padding: "14px 16px 16px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                  textAlign: "left",
                }}
              >
                {namedItems.map((n: ICartListItemFrontend, index: number) => {
                  /*const participantsLabels:{
                    first: string,
                    last: string,
                    email: string,
                    phone: string,
                    same: string,
                    kind: string,
                    band: {
                      childMin: number;
                      childMax: number;
                      infantsMin: number;
                      infantsMax: number;
                      infantMax: number;
                    }
                  }[] = [];*/
                  // const count = n.booking.party_object.adults + n.booking.party_object.children + n.booking.party_object.infants;
                  /*const participants = n.booking.party_object;
                  const participantsCounts: [string, number][] = [
                    ['adult', participants.adults],
                    ['child', participants.children],
                    ['infant', participants.infants]
                  ];
                  for(let ipc=0;ipc<participantsCounts.length;ipc++){
                    for(let ipl = 0; ipl < participantsCounts[ipc][1]; ipl++) {
                      participantsLabels.push({
                        first: `First name ${ipl + 1}`,
                        last: `Last name ${ipl + 1}`,
                        email: `Email ${ipl + 1}`,
                        phone: `Phone ${ipl + 1}`,
                        same: `Same as ${ipl + 1}`,
                        kind: participantsCounts[ipc][0],
                        band: {
                          childMin: 0,
                          childMax: 0,
                          infantsMin: 0,
                          infantsMax: 0,
                          infantMax: 0,
                        }
                      });
                    }
                  }*/

                  return (
                    <Fragment key={`${n.booking.id}-${index}`}>
                      {namedItems.length > 1 && (
                        <div
                          style={{
                            fontSize: 13.5,
                            fontWeight: 800,
                            color: "var(--wit-navy-800)",
                            marginTop: 2,
                          }}
                        >
                          {n.title}
                        </div>
                      )}
                      <ParticipantForm
                        // labels={participantsLabels}
                        // participants={n.booking.party_object}
                        passangersInfo={n.booking.passangersInfo}
                        mode={namesParticipantsMode}
                        values={
                          // walkersBy[n.idx] || []
                          []
                        }
                        onChange={
                          // (fn) => setWalkersBy(o => Object.assign({}, o, { [n.idx]: typeof fn === 'function' ? fn(o[n.idx] || []) : fn }))
                          () => { }
                        }
                        errors={
                          // wErrsBy[n.idx] || {}
                          {}
                        }
                        contact={
                          // n === namedItems[0] && contact.first.trim()
                          n === namedItems[0] &&
                            checkout.contactDetails.firstName.trim()
                            ? // contact
                            checkout.contactDetails
                            : null
                        }
                        note={
                          namesParticipantsMode === "namesDob"
                            ? "These tickets are nominative — the venue prints each walker’s name and checks date of birth against ID. Enter details exactly as on their ID."
                            : "These tickets are nominative — the venue prints each walker’s name on the ticket. Enter names exactly as on their ID."
                        }
                      />
                    </Fragment>
                  );
                })}
              </div>
              <div
                style={{
                  padding: "12px 16px calc(12px + env(safe-area-inset-bottom))",
                  background: "var(--color-surface)",
                  borderTop: "1px solid var(--color-border)",
                }}
              >
                <Button
                  variant="accent"
                  loading={checkout.processing}
                  size="lg"
                  fullWidth
                  onClick={() => {
                    // saveNames
                    SaveTheTravellersDetailsDo();
                  }}
                >
                  Save traveller details
                </Button>
                <div
                  style={{
                    textAlign: "center",
                    fontSize: 11.5,
                    lineHeight: 1.5,
                    color: "var(--color-text-subtle)",
                    marginTop: 8,
                  }}
                >
                  Required by the venue for every walker. Changes after saving
                  are on request, where the venue allows.
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function ParticipantForm({
  // labels=[],
  passangersInfo,
  mode,
  values,
  onChange,
  errors,
  contact,
  note,
}: {
  /*labels: {
      first: string,
      last: string,
      email: string,
      phone: string,
      same: string,
      kind: string,
      band: {
        childMin: number;
        childMax: number;
        infantsMin: number;
        infantsMax: number;
        infantMax: number;
      }
    }[], */
  passangersInfo: IBookedPassangersForUpdate[];
  mode: any;
  values: any[];
  onChange: any;
  errors: any;
  contact: any;
  note: any;
}) {
  const checkout = useAppSelector((state) => state.checkout);
  const dispatch = useAppDispatch();

  /*const set = (i:any, k:any) => (e:any) => {
    // const v = e.target.value;
    // onChange(vals => { const n = vals.slice(); n[i] = Object.assign({}, n[i], { [k]: v, same: k === 'first' || k === 'last' ? false : (n[i] || {}).same }); return n; });
  };*/
  /*const sameAs = (on:any) => onChange((vals:any) => {
    // const n = vals.slice(); n[0] = on && contact ? Object.assign({}, n[0], { first: contact.first, last: contact.last, same: true }) : Object.assign({}, n[0], { first: '', last: '', same: false }); return n;
  });*/

  return (
    <Fragment>
      {note && (
        <p
          style={{
            fontSize: 13,
            lineHeight: 1.5,
            color: "var(--color-text-muted)",
            margin: "-6px 0 0",
          }}
        >
          {note}
        </p>
      )}
      {
        // labels.map((w, i) => (
        passangersInfo.map((w, i) => {
          const passangerInfo = checkout.passangersInfo.find(
            (p) =>
              p.activityBookingId === w.activityBookingId &&
              p.pricingCategoryBookingId === w.pricingCategoryBookingId,
          );

          // console.log(passangerInfo?.activityBookingId);
          // console.log(passangerInfo?.pricingCategoryBookingId);

          if (!passangerInfo) return <>No passanger info found</>;

          return (
            <div
              key={`${i}-`}
              style={{
                border: "1px solid var(--color-border)",
                borderRadius: "var(--radius-md)",
                padding: 14,
                display: "flex",
                flexDirection: "column",
                gap: 12,
                background: "var(--color-surface)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                }}
              >
                <span
                  style={{
                    fontSize: 13.5,
                    fontWeight: 800,
                    color: "var(--wit-navy-800)",
                  }}
                >
                  Walker {i + 1}
                  {
                    // i === 0 && contact ? ' (you)' : ''}{w.kind === 'child' ? ` · Child ${w.band.childMin}–${w.band.childMax}` : w.kind === 'infant' ? ` · Infant under ${w.band.infantMax}` : ''
                  }
                </span>
                {/*i === 0 && contact && (
                  <label
                    style={{
                      display: "flex",
                      gap: 6,
                      alignItems: "center",
                      fontSize: 12,
                      fontWeight: 600,
                      color: "var(--color-text-muted)",
                      cursor: "pointer",
                      flex: "none",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={!!(values[0] && values[0].same)}
                      onChange={(e) => {
                        // sameAs(e.target.checked)
                      }}
                      style={{
                        width: 15,
                        height: 15,
                        accentColor: "var(--wit-navy-600)",
                      }}
                    />
                    Same as contact
                  </label>
                )*/}
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <Input
                  label="First name"
                  placeholder="As on ID"
                  // value={(values[i] || {}).first || ''}
                  value={
                    passangerInfo.passengerInfo.firstName
                      ? passangerInfo.passengerInfo.firstName
                      : ""
                  }
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    // set(i, 'first')
                    console.log(
                      "checkout.passangersInfo::::",
                      checkout.passangersInfo,
                    );
                    dispatch(
                      setPassangerInfoByIds({
                        activityBookingId: passangerInfo.activityBookingId,
                        pricingCategoryBookingId:
                          passangerInfo.pricingCategoryBookingId,
                        passengerInfo: {
                          ...passangerInfo.passengerInfo,
                          firstName: e.target.value,
                        },
                      }),
                    );
                  }}
                  error={errors["f" + i]}
                  containerStyle={{ flex: "1 1 0", minWidth: 0 }}
                />
                <Input
                  label="Last name"
                  placeholder="As on ID"
                  // value={(values[i] || {}).last || ''}
                  value={
                    passangerInfo.passengerInfo.lastName
                      ? passangerInfo.passengerInfo.lastName
                      : ""
                  }
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    // set(i, 'last')
                    dispatch(
                      setPassangerInfoByIds({
                        activityBookingId: passangerInfo.activityBookingId,
                        pricingCategoryBookingId:
                          passangerInfo.pricingCategoryBookingId,
                        passengerInfo: {
                          ...passangerInfo.passengerInfo,
                          lastName: e.target.value,
                        },
                      }),
                    );
                  }}
                  error={errors["l" + i]}
                  containerStyle={{ flex: "1 1 0", minWidth: 0 }}
                />
              </div>
              {mode === "namesDob" && (
                <div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <Input
                      label="Day"
                      placeholder="DD"
                      inputMode="numeric"
                      value={(values[i] || {}).dobD || ""}
                      onChange={() => {
                        // set(i, 'dobD')
                      }}
                      containerStyle={{ flex: "1 1 0", minWidth: 0 }}
                    />
                    <Input
                      label="Month"
                      placeholder="MM"
                      inputMode="numeric"
                      value={(values[i] || {}).dobM || ""}
                      onChange={() => {
                        // set(i, 'dobM')
                      }}
                      containerStyle={{ flex: "1 1 0", minWidth: 0 }}
                    />
                    <Input
                      label="Year"
                      placeholder="YYYY"
                      inputMode="numeric"
                      value={(values[i] || {}).dobY || ""}
                      onChange={() => {
                        // set(i, 'dobY')
                      }}
                      containerStyle={{ flex: "1.6 1 0", minWidth: 0 }}
                    />
                  </div>
                  <div
                    style={{
                      fontSize: 11.5,
                      color: "var(--color-text-subtle)",
                      marginTop: 5,
                    }}
                  >
                    Date of birth — the venue checks it against ID.
                  </div>
                  {errors["d" + i] && (
                    <div
                      role="alert"
                      style={{
                        display: "flex",
                        gap: 6,
                        alignItems: "flex-start",
                        marginTop: 6,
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
                        {errors["d" + i]}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })
      }
    </Fragment>
  );
}
