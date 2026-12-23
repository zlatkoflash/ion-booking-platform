"use client";

import { Button } from "@/components-tailwind/shared";
import ButtonDefault from "@/components/buttons/ButtonDefault"
import { IBookingParticipants } from "@/redux/booking/bookingSlice";
import { setManageBookingPopup, setPanelSelectingTimeManage } from "@/redux/booking/bookingSliceManage";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { getApiData, LoadJSONCache } from "@/utils/api";
import { AddCustomerBookingDetails, AttachDefaultPaymentForBooking, CancelBooking, ConfirmReservedBooking, OnlyAdminRefundPartialAmount, processReservedBookingBackToCart, ProcessTheCartToReservedBooking, updateBookedProduct, UpdateBookedProductProcess } from "@/utils/booking-client";
import { AddActivityToCart } from "@/utils/cart";
import { IBokunBookingStartTime } from "@/utils/interface-bokun";
import { IBookingTimeActivitySlot } from "@/utils/interface-booking";
import { EBookingCancellationReason, EBookingTypeKind, IDBBookingDetails, IDBTourIncludeDetails } from "@/utils/interface-database";
import { IBooking, IFrontendRate, IFrontendRateWithPrices, ITourThumbnail } from "@/utils/interface-frontend";
import { useLocale } from "next-intl";
import { useEffect, useState } from "react";

export default function BtnsProcessesFunctions() {
  return <>

    <SetReservedBookingBackToCart />
    <SetCartToReservedBooking />
    <BtnCartToBookingConfirmation />
    {
      // <BtnAddRemoveParticipantToConfirmedBooking />
    }
    <BtnCartToReservationAndBackToCart />
    <BtnAddItemsCartsReservation />

    <BtnUpdateCustomerBookingDetails />
    <BtnCancelBooking />

    <ButtonsEditBooking />

  </>
}

function SetReservedBookingBackToCart() {


  const cart = useAppSelector((state) => state.booking.cart);
  const browserGuestId = useAppSelector((state) => state.auth.browser_user_id);
  const locale = useLocale();
  const userAuth = useAppSelector((state) => state.auth.user);
  const bookingId = 'bf36a01e-be90-4e71-9241-bb3fa9473788';

  const action = async () => {
    // TODO: Implement setting reserved booking back to cart
    const details = await processReservedBookingBackToCart({
      userAuth: userAuth,
      cart_session_id: cart.cart_session_id,
      locale: locale,
      browserGuestId: browserGuestId as string,
      booking_id: bookingId
    })
    console.log("details after setting reserved booking back to cart:", details);
  }

  return <>
    <div>
      <Button
        onClick={() => {
          // TODO: Implement setting reserved booking back to cart
          action()
        }}
      >
        Reserved {`=>`} Back To Cart
      </Button>
      <span>Booking ID: {bookingId}</span>
    </div>
  </>
}
function SetCartToReservedBooking() {


  const cart = useAppSelector((state) => state.booking.cart);
  const browserGuestId = useAppSelector((state) => state.auth.browser_user_id);
  const locale = useLocale();
  const userAuth = useAppSelector((state) => state.auth.user);

  const action = async () => {
    // TODO: Implement setting cart to reserved booking
    const result = await ProcessTheCartToReservedBooking({
      userAuth: userAuth,
      cart_session_id: cart.cart_session_id,
      locale: locale,
      browserGuestId: browserGuestId as string
    });
    console.log("result after creating the reservation:", result);
  }

  return <>
    <Button
      onClick={() => {
        // TODO: Implement setting cart to reserved booking
        action()
      }}
    >
      Set Cart To Reserved Booking
    </Button>
  </>
}


const date = '2026-12-27'

function BtnCartToBookingConfirmation() {

  const cart = useAppSelector((state) => state.booking.cart);
  const browserGuestId = useAppSelector((state) => state.auth.browser_user_id);
  const locale = useLocale();
  const userAuth = useAppSelector((state) => state.auth.user);

  const dateNow = new Date()
  const [dateSelected, setDateSelected] = useState(dateNow.toISOString().split("T")[0]);
  const [payNowOrLater, setPayNowOrLater] = useState<"payment-type-pay-now" | "payment-later-reserve-now">("payment-type-pay-now");



  const ProcessCartToConfirmation = async () => {



    const detailsForProcess = await getApiData<{
      ok: boolean,
      tour: IDBTourIncludeDetails,
      timeSlot: IBookingTimeActivitySlot,
      message: string
    }>("/booking-public/get-details-for-testing-processing", "POST", {

      date: date

    }, "not-authorize", "application/json");
    console.log("detailsForProcess:", detailsForProcess);

    if (detailsForProcess.ok !== true) {
      console.error("Error getting details for process", detailsForProcess.message);
      return;
    }


    let resultAddActivityToCart = await AddActivityToCart(
      cart.cart_session_id,

      {
        startTimeId: detailsForProcess.timeSlot?.startTimeId,
        tour_id: detailsForProcess.tour?.id,
        activityId: detailsForProcess.tour.api_experience_id,
        participantsCount: { adults: 1, children: 0, infants: 0 },
        date_start: dateSelected,
        rateId: detailsForProcess.timeSlot?.defaultRateId,
        browserGuestId: browserGuestId as string,
        locale: locale as string,
        booking_type: EBookingTypeKind.DEFAULT
      }
    );
    resultAddActivityToCart = await AddActivityToCart(
      cart.cart_session_id,

      {
        startTimeId: detailsForProcess.timeSlot?.startTimeId,
        tour_id: detailsForProcess.tour?.id,
        participantsCount: { adults: 0, children: 2, infants: 0 },
        date_start: dateSelected,
        rateId: detailsForProcess.timeSlot?.defaultRateId,
        browserGuestId: browserGuestId as string,
        locale: locale as string,
        activityId: detailsForProcess.tour.api_experience_id,
        booking_type: EBookingTypeKind.PRIVATE
      }
    );

    console.log("resultAddActivityToCart:", resultAddActivityToCart);

    const detailsProcessConvertingToReservedBooking = await ProcessTheCartToReservedBooking(
      {
        userAuth: userAuth,
        cart_session_id: cart.cart_session_id,
        locale: locale,
        browserGuestId: browserGuestId as string
      }
    );

    console.log("detailsProcessConvertingToReservedBooking:", detailsProcessConvertingToReservedBooking);

    const resultAddingDetailsForBooking = await AddCustomerBookingDetails(
      {
        address: "Lazo Trposki 24",
        city: "Ohrid",
        country: "Macedonia",
        email_address: "zlatkoflash@gmail.com",
        first_name: "Zlatko",
        phone_number: "+389 70 529 556",
        second_name: "Derkoski",
        phone_country_code: "+389",
        x3_code: "ABC123",
        subscribeToNewsletter: true
      },
      detailsProcessConvertingToReservedBooking.booking.id,
      userAuth
    );

    console.log("resultAddingDetailsForBooking:", resultAddingDetailsForBooking);

    const resultAttachPMToBooking = await AttachDefaultPaymentForBooking(
      detailsProcessConvertingToReservedBooking.booking.id as string,
      // setupIntent?.payment_method as string,
      // "pm_1UL18ZC620g9DkpzeynG68CX", // mastercard
      "pm_1UkSOCC620g9Dkpz6EY6r3cu", // paypal
      userAuth
    );

    console.log("resultAttachPMToBooking:", resultAttachPMToBooking);


    const resultAfterConfirmation = await ConfirmReservedBooking(
      detailsProcessConvertingToReservedBooking.booking?.id as string,
      // "payment-type-pay-now",
      payNowOrLater,
      // "payment-later-reserve-now",
      locale,
      userAuth
    );

    console.log("resultAfterConfirmation:", resultAfterConfirmation);


  }

  return <>
    <div>

      <Button
        // onClick={() => bookTheExperience(bookingData.slot, priceData.price, priceData.price_with_extras, booked_products)}
        onClick={() => ProcessCartToConfirmation()}
        // onMouseEnter={() => bookTheExperience(bookingData.slot, priceData.price, priceData.price_with_extras, booked_products)}
        // onMouseLeave={() => bookTheExperience(bookingData.slot, priceData.price, priceData.price_with_extras, booked_products)}
        className="btn-primary"
      > #3 Add Items {`=>`} Cart {`=>`} Reservation {`=>`} Confirmation {dateSelected}</Button>

      <select value={dateSelected} onChange={(e) => setDateSelected(e.target.value)}>
        {
          Array.from({ length: 30 }).map((_, index) => {
            const date = new Date();
            date.setDate(date.getDate() + index);
            const dateString = date.toISOString().split("T")[0];
            return <option key={index} value={dateString} selected={dateString === dateSelected}>{dateString}</option>;
          })
        }
      </select>
      <select value={payNowOrLater} onChange={(e) => setPayNowOrLater(e.target.value as "payment-type-pay-now" | "payment-later-reserve-now")}>
        <option value="payment-type-pay-now" selected={payNowOrLater === "payment-type-pay-now"}>Pay Now</option>
        <option value="payment-later-reserve-now" selected={payNowOrLater === "payment-later-reserve-now"}>Pay Later</option>
      </select>

    </div>
  </>
}

function BtnCartToReservationAndBackToCart() {
  const cart = useAppSelector((state) => state.booking.cart);
  const browserGuestId = useAppSelector((state) => state.auth.browser_user_id);
  const locale = useLocale();
  const userAuth = useAppSelector((state) => state.auth.user);

  const action = async () => {
    const totalStart = performance.now();
    const date = "2026-12-23";

    let stepStart = performance.now();
    const detailsForProcess = await getApiData<{
      ok: boolean;
      tour: IDBTourIncludeDetails;
      timeSlot: IBookingTimeActivitySlot;
      message: string;
    }>(
      "/booking-public/get-details-for-testing-processing",
      "POST",
      { date },
      "not-authorize",
      "application/json"
    );
    console.log(
      `[1] get-details-for-testing-processing: ${(performance.now() - stepStart).toFixed(0)}ms`,
      detailsForProcess
    );

    if (detailsForProcess.ok !== true) {
      console.error("Error getting details for process", detailsForProcess.message);
      return;
    }

    stepStart = performance.now();
    let resultAddActivityToCart = await AddActivityToCart(
      cart.cart_session_id,
      {
        startTimeId: detailsForProcess.timeSlot?.startTimeId,
        tour_id: detailsForProcess.tour?.id,
        activityId: detailsForProcess.tour.api_experience_id,
        participantsCount: { adults: 2, children: 0, infants: 0 },
        date_start: date,
        rateId: detailsForProcess.timeSlot?.defaultRateId,
        browserGuestId: browserGuestId as string,
        locale: locale as string,
        booking_type: EBookingTypeKind.SMALL,
      }
    );
    console.log(
      `[2] AddActivityToCart #1: ${(performance.now() - stepStart).toFixed(0)}ms`,
      resultAddActivityToCart
    );

    stepStart = performance.now();
    resultAddActivityToCart = await AddActivityToCart(
      cart.cart_session_id,
      {
        startTimeId: detailsForProcess.timeSlot?.startTimeId,
        tour_id: detailsForProcess.tour?.id,
        activityId: detailsForProcess.tour.api_experience_id,
        participantsCount: { adults: 0, children: 2, infants: 3 },
        date_start: date,
        rateId: detailsForProcess.timeSlot?.defaultRateId,
        browserGuestId: browserGuestId as string,
        locale: locale as string,
      }
    );
    console.log(
      `[3] AddActivityToCart #2: ${(performance.now() - stepStart).toFixed(0)}ms`,
      resultAddActivityToCart
    );

    stepStart = performance.now();
    const detailsProcessConvertingToReservedBooking =
      await ProcessTheCartToReservedBooking({
        userAuth: userAuth,
        cart_session_id: cart.cart_session_id,
        locale: locale,
        browserGuestId: browserGuestId as string,
      });
    console.log(
      `[4] ProcessTheCartToReservedBooking: ${(performance.now() - stepStart).toFixed(0)}ms`,
      detailsProcessConvertingToReservedBooking
    );

    stepStart = performance.now();
    const detailsBackToCart = await processReservedBookingBackToCart({
      userAuth: userAuth,
      cart_session_id: cart.cart_session_id,
      locale: locale,
      browserGuestId: browserGuestId as string,
      booking_id: detailsProcessConvertingToReservedBooking.booking.id,
    });
    console.log(
      `[5] processReservedBookingBackToCart: ${(performance.now() - stepStart).toFixed(0)}ms`,
      detailsBackToCart
    );

    console.log(
      `[TOTAL] Full flow finished in ${(performance.now() - totalStart).toFixed(0)}ms`
    );
  };

  return (
    <>
      <Button onClick={() => action()}>
        Add Items {`=>`} Cart {`=>`} Reservation {`=>`} Back To Cart
      </Button>
    </>
  );
}



/*function BtnAddRemoveParticipantToConfirmedBooking() {

  const productConfirmationCode = "WAL-T148753170";
  const date = "2026-11-09";
  const session_temporary_single = useAppSelector((state) => state.booking.cart.cart_session_id_single_product_check_price)
  const local = useLocale();

  const ChangeParticipants = async (
    participants_new: IBookingParticipants
  ) => {


    const detailsForProcess = await getApiData<{
      ok: boolean,
      tour: IDBTourIncludeDetails,
      timeSlot: IBookingTimeActivitySlot,
      message: string
    }>("/booking-public/get-details-for-testing-processing", "POST", {

      date: date

    }, "not-authorize", "application/json");

    const resultUpdating = await updateBookedProduct({
      productConfirmationCode,
      date: date,
      participants_new: participants_new,
      rateId: detailsForProcess.timeSlot.defaultRateId,
      sessionCartTemporaryProduct: session_temporary_single,
      startTime: detailsForProcess.timeSlot.startTime,
      // timeSlotId: detailsForProcess.timeSlot.id,
      startTimeId: detailsForProcess.timeSlot.startTimeId,
      startTimeLabel: detailsForProcess.timeSlot.startTimeLabel,
      language: local
    });

    console.log("resultUpdating:", resultUpdating);

  }

  return <>
    <Button
      onClick={() => ChangeParticipants(
        { adults: 3, children: 2, infants: 0 }
      )}
      className="btn-primary"
    // label={`Add Participant To Confirmed Booking ${productConfirmationCode}`}
    >
      {`Add Participant To Confirmed Booking ${productConfirmationCode}`}
    </Button>
    <Button
      onClick={() => ChangeParticipants({ adults: 1, children: 1, infants: 0 })}
      className="btn-primary"
    // label={`Remove Participant From Confirmed Booking ${productConfirmationCode}`}
    >
      {`Remove Participant From Confirmed Booking ${productConfirmationCode}`}
    </Button>
  </>
}*/


function BtnAddItemsCartsReservation() {
  const cart = useAppSelector((state) => state.booking.cart);
  const browserGuestId = useAppSelector((state) => state.auth.browser_user_id);
  const locale = useLocale();
  const userAuth = useAppSelector((state) => state.auth.user);

  const action = async () => {
    // TODO: Implement adding items to cart for reservation
    const tActionStart = performance.now();
    const date = "2026-12-28";

    console.log(`[BtnAddItemsCartsReservation] before getDetailsForProcess date=${date}`);
    const tDetailsStart = performance.now();
    const detailsForProcess = await getApiData<{
      ok: boolean;
      tour: IDBTourIncludeDetails;
      timeSlot: IBookingTimeActivitySlot;
      message: string;
    }>("/booking-public/get-details-for-testing-processing", "POST", {
      date: date,
    }, "not-authorize", "application/json");
    console.log(`[BtnAddItemsCartsReservation] after getDetailsForProcess elapsed=${(performance.now() - tDetailsStart).toFixed(1)}ms ok=${detailsForProcess.ok}`);

    if (detailsForProcess.ok !== true) {
      console.error(`[BtnAddItemsCartsReservation] error getting details message=${detailsForProcess.message}`);
      return;
    }

    console.log(`[BtnAddItemsCartsReservation] before AddActivityToCart #1 session=${cart.cart_session_id} activity=${detailsForProcess.tour.api_experience_id}`);
    const tAdd1Start = performance.now();
    let resultAddActivityToCart = await AddActivityToCart(
      cart.cart_session_id,
      {
        startTimeId: detailsForProcess.timeSlot?.startTimeId,
        tour_id: detailsForProcess.tour?.id,
        activityId: detailsForProcess.tour.api_experience_id,
        participantsCount: { adults: 1, children: 0, infants: 0 },
        date_start: date,
        rateId: detailsForProcess.timeSlot?.defaultRateId,
        browserGuestId: browserGuestId as string,
        locale: locale as string,
      }
    );
    console.log(`[BtnAddItemsCartsReservation] after AddActivityToCart #1 elapsed=${(performance.now() - tAdd1Start).toFixed(1)}ms`);

    console.log(`[BtnAddItemsCartsReservation] before AddActivityToCart #2 session=${cart.cart_session_id} activity=${detailsForProcess.tour.api_experience_id}`);
    const tAdd2Start = performance.now();
    resultAddActivityToCart = await AddActivityToCart(
      cart.cart_session_id,
      {
        startTimeId: detailsForProcess.timeSlot?.startTimeId,
        tour_id: detailsForProcess.tour?.id,
        activityId: detailsForProcess.tour.api_experience_id,
        participantsCount: { adults: 0, children: 1, infants: 0 },
        date_start: date,
        rateId: detailsForProcess.timeSlot?.defaultRateId,
        browserGuestId: browserGuestId as string,
        locale: locale as string,
      }
    );
    console.log(`[BtnAddItemsCartsReservation] after AddActivityToCart #2 elapsed=${(performance.now() - tAdd2Start).toFixed(1)}ms`);

    console.log(`[BtnAddItemsCartsReservation] before ProcessTheCartToReservedBooking session=${cart.cart_session_id}`);
    const tReserveStart = performance.now();
    const detailsProcessConvertingToReservedBooking = await ProcessTheCartToReservedBooking(
      {
        userAuth: userAuth,
        cart_session_id: cart.cart_session_id,
        locale: locale,
        browserGuestId: browserGuestId as string,
      }
    );
    console.log(`[BtnAddItemsCartsReservation] after ProcessTheCartToReservedBooking elapsed=${(performance.now() - tReserveStart).toFixed(1)}ms total=${(performance.now() - tActionStart).toFixed(1)}ms`);
  };

  return (
    <>
      <Button onClick={() => action()}>
        #5 Add Items {`=>`} Cart {`=>`} Reservation
      </Button>
    </>
  );
}



function BtnUpdateCustomerBookingDetails() {

  const auth = useAppSelector((state) => state.auth);
  const bookingParentId = '7308f3e3-887c-4617-8467-d4c5d372e319';

  const action = async () => {
    // TODO: Implement updating customer booking details
    const details = await AddCustomerBookingDetails(
      {
        address: "LazoTrposki",
        city: "Skopje",
        country: "Macedonia",
        email_address: "test@example.com",
        first_name: "Zlatko",
        phone_number: "+380529556",
        second_name: "Derkoski",
        phone_country_code: "+389",
        x3_code: "ABC123",
        subscribeToNewsletter: true
      },
      bookingParentId,
      auth.user
    );
    console.log("details update customer booking details:", details);
  }

  return <>
    <Button onClick={() => action()}>Update Customer Booking Details</Button>
  </>
}



function BtnCancelBooking() {

  const [bookingsForCancelling, setBookingsForCancelling] = useState<IDBBookingDetails[]>([]);
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
  const [selectedBooking, setSelectedBooking] = useState<IDBBookingDetails | null>(null);
  const [indexLoading, setIndexLoading] = useState<number>(0);

  const refundPartial = 17.33; // euros

  const loadTheBooking = async () => {



    const bookingsData = await getApiData<{
      ok: boolean,
      bookings: IDBBookingDetails[]
    }>("/administrator/test-get-test-bookings-for-cancelling", "POST", {}, "authorize", "application/json")

    setBookingsForCancelling(bookingsData.bookings);
    setSelectedBookingId(bookingsData.bookings.length > 0 ? bookingsData.bookings[0].id : null);
    setSelectedBooking(bookingsData.bookings.length > 0 ? bookingsData.bookings[0] : null);
  }


  const RefundOnly10EurosDo = async () => {
    // TODO: Implement refund only 10 euros
    console.log("Refund only 10 euros action triggered");
    const details = await OnlyAdminRefundPartialAmount({
      booking_id: selectedBookingId as string,
      amount_cents: refundPartial * 100
    });
    console.log("details::::", details);
  }

  const actionDo = async () => {
    // TODO: Implement cancel booking
    console.log("Cancel booking action triggered");


    const booking = bookingsForCancelling && selectedBookingId ? bookingsForCancelling.find(b => b.id === selectedBookingId) : null;
    console.log("booking:::::", booking);

    const details = await CancelBooking({
      booking_id: selectedBookingId as string,
      cancellation_reason: EBookingCancellationReason.OTHER_REASON,
      other_reason: "Testing cancellation",
      language: ""
    });

    console.log("Cancel booking details:", details);

    setIndexLoading(prev => prev + 1);

  };

  useEffect(() => {
    loadTheBooking();
  }, [indexLoading])

  return <div>
    <div>
      <Button onClick={() => {
        actionDo()
      }}>Cancel Booking {selectedBookingId ? `(${selectedBookingId})` : ""} </Button>
      <Button onClick={() => {
        // TODO: Implement refund only 10 euros
        console.log("Refund only 10 euros action triggered");
        RefundOnly10EurosDo()
      }}>
        Refund only {refundPartial} euros
      </Button>
    </div>
    <p>
      {
        selectedBooking !== null ? `date start: ${selectedBooking.date_tour_start_zone_0}, confirmation: ${selectedBooking.confirmation_code} product confirmation code: ${selectedBooking.confirmation_code_product}` : ""
      }
    </p>
    <p>Select a booking to cancel:</p>
    <select className="inline-block rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" onChange={(e) => {
      setSelectedBookingId(e.target.value);
      setSelectedBooking(bookingsForCancelling.find(b => b.id === e.target.value) || null)
    }}>
      {
        bookingsForCancelling.map((booking) => (
          <option key={booking.id} value={booking.id}>
            {booking.date_tour_start_zone_0}
          </option>
        ))
      }
    </select>
  </div>
}


function ButtonsEditBooking() {

  const dispatch = useAppDispatch();
  const tour = useAppSelector(state => state.bookingManage.tour);
  const booking = useAppSelector(state => state.bookingManage.booking);
  const selectedStartTimeId = useAppSelector(state => state.bookingManage.panelSelectingTime.selectedTime);

  const productConfirmationCode = "WAL-T156170039";
  const dateObject = new Date(date);
  const dateAfter = new Date(dateObject);
  dateAfter.setDate(dateAfter.getDate() + 11);
  const dateBefore = new Date(dateObject);
  dateBefore.setDate(dateBefore.getDate() + 12);

  const sessionCartTemporaryProduct = useAppSelector(state => state.booking.cart.cart_session_id_single_product_check_price);

  const dateAfterString = dateAfter.toISOString().split('T')[0];
  const dateBeforeString = dateBefore.toISOString().split('T')[0];

  // const [booking, setBooking] = useState<IBooking | null>(null);
  // const [tour, setTour] = useState<ITourThumbnail | null>(null);



  const loadDetailsForTheBooking = async () => {
    console.log("Load details for the booking action triggered");





    const details = await getApiData<{
      ok: boolean;
      message: string;
      booking: IBooking;
      tour: ITourThumbnail;
    }>("/administrator/test-load-details-for-the-booking", "POST", {
      productConfirmationCode: productConfirmationCode
    }, "authorize", "application/json");




    const tourDetails = await LoadJSONCache<{
      ok: boolean;
      message: string;
      tour: ITourThumbnail;
      // bookingTypes: IBookingTypeDetails[];
      rates: IFrontendRate[];
      times: IBokunBookingStartTime[];
      // availabilities: IFrontendAvailabilitySlot[];
      prices: IFrontendRateWithPrices[];
    } | null>(details.tour.id, "tours");



    // setBooking(details.booking);
    dispatch(setManageBookingPopup({
      booking: details.booking,
      tour: details.tour
    }))
    dispatch(setPanelSelectingTimeManage({
      rates: tourDetails?.rates ?? [],
      times: tourDetails?.times ?? [],
      booking_id_for_editing: details.booking.booking_id,
      selectedTime: details.booking.time_slot_id
    }))


    console.log("details:::::", details);
    console.log("tourDetails::", tourDetails);

  };

  useEffect(() => {
    loadDetailsForTheBooking()
  }, []);

  const addParticipantsDo = async (date?: string) => {
    console.log("Add Participants action triggered");
    const payload = {
      date: date ? date : booking?.dateYYYYMMDD as string,
      language: "en",
      productConfirmationCode: productConfirmationCode,
      // participants_new: booking?.participants as IBookingParticipants,
      participants_new: {
        adults: 5,
        // adults: 15,
        children: 7,
        infants: 3
      },
      sessionCartTemporaryProduct: sessionCartTemporaryProduct,
      startTimeId: selectedStartTimeId as number,
      // bookingType: booking?.bookingType as EBookingTypeKind,
      bookingType: EBookingTypeKind.VIP
    };
    console.log("Payload for updating booked product:", payload);
    const detailsUpdate = await UpdateBookedProductProcess(payload);

    console.log("detailsUpdate::::", detailsUpdate);
  };

  const removeParticipantsDo = async (dateFor?: string) => {
    console.log("Remove Participants action triggered");
    const detailsUpdate = await UpdateBookedProductProcess({
      date: dateFor ? dateFor : booking?.dateYYYYMMDD as string,
      language: "en",
      productConfirmationCode: productConfirmationCode,
      // participants_new: booking?.participants as IBookingParticipants,
      participants_new: {
        adults: 1,
        children: 2,
        infants: 0
      },
      sessionCartTemporaryProduct: sessionCartTemporaryProduct,
      startTimeId: selectedStartTimeId as number,
      bookingType: booking?.bookingType as EBookingTypeKind,
    });

    console.log("detailsUpdate::::", detailsUpdate);
  };

  const editBookingDateDo = async (date: string) => {
    console.log("Edit Booking Date action triggered");
    console.log("Remove Participants action triggered");
    const detailsUpdate = await UpdateBookedProductProcess({
      date: date,
      language: "en",
      productConfirmationCode: productConfirmationCode,
      // participants_new: booking?.participants as IBookingParticipants,
      participants_new: booking?.participants as IBookingParticipants,
      sessionCartTemporaryProduct: sessionCartTemporaryProduct,
      startTimeId: booking?.time_slot_id as number,
      bookingType: booking?.bookingType as EBookingTypeKind,
    });

    console.log("detailsUpdate::::", detailsUpdate);
  };

  const tryToUpdateTheWithSameDetailsDo = async () => {
    console.log("Try to update the same booking action triggered");
    const detailsUpdate = await UpdateBookedProductProcess({
      date: booking?.dateYYYYMMDD as string,
      language: "en",
      productConfirmationCode: productConfirmationCode,
      participants_new: booking?.participants as IBookingParticipants,
      sessionCartTemporaryProduct: sessionCartTemporaryProduct,
      startTimeId: booking?.time_slot_id as number,
      bookingType: booking?.bookingType as EBookingTypeKind,
    });

    console.log("detailsUpdate::::", detailsUpdate);
  };


  const DoSyncronizationStripeRefunds = async () => {
    console.log("Synchronization of Stripe Refunds action triggered");
    const result = await getApiData<{
      ok: boolean,
      message: string
    }>('/administrator/synchronize-stripe-refunds', "POST", {
      productConfirmationCode: productConfirmationCode,
      language: "en"
    }, "authorize", "application/json");

    console.log("Stripe Refunds Synchronization Result:", result);
  };

  if (!booking || !tour) return null;

  return <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "10px", marginBlock: "10px" }}>
    <Button onClick={() => {
      addParticipantsDo()
    }}>Add Participants</Button>
    {
      /*<Button onClick={() => {
      addParticipantsDo(dateAfterString)
    }}>Add Participants Different Date</Button>*/
    }
    <Button onClick={() => {
      removeParticipantsDo()
    }}>Remove Participants</Button>
    {
      /*<Button onClick={() => {
      removeParticipantsDo(dateBeforeString)
    }}>Remove Participants Different Date {dateBeforeString}</Button>*/
    }



    <Button onClick={() => {
      editBookingDateDo(dateAfterString)
    }}>Edit Booking Date After {dateAfterString}</Button>
    <Button onClick={() => {
      editBookingDateDo(dateBeforeString)
    }}>Edit Booking Date After {dateBeforeString}</Button>


    <Button onClick={() => {
      tryToUpdateTheWithSameDetailsDo()
    }}>Try to update with 100% same details</Button>

    <Button onClick={() => {
      DoSyncronizationStripeRefunds();
    }}>Syncronize the Stripe Refunds</Button>

    <span>Product Confirmation Code: {productConfirmationCode}</span>
  </div>
}
