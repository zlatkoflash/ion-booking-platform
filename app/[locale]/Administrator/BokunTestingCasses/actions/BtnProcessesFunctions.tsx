"use client";

import { Button } from "@/components-tailwind/shared";
import ButtonDefault from "@/components/buttons/ButtonDefault"
import { IBookingParticipants } from "@/redux/booking/bookingSlice";
import { useAppSelector } from "@/redux/hooks";
import { getApiData } from "@/utils/api";
import { AddCustomerBookingDetails, AttachDefaultPaymentForBooking, ConfirmReservedBooking, processReservedBookingBackToCart, ProcessTheCartToReservedBooking, updateBookedProduct } from "@/utils/booking-client";
import { AddActivityToCart } from "@/utils/cart";
import { IBookingTimeActivitySlot } from "@/utils/interface-booking";
import { EBookingTypeKind, IDBTourIncludeDetails } from "@/utils/interface-database";
import { useLocale } from "next-intl";

export default function BtnsProcessesFunctions() {
  return <>
  
    <SetReservedBookingBackToCart />
    <SetCartToReservedBooking />
    <BtnCartToBookingConfirmation />
    <BtnAddRemoveParticipantToConfirmedBooking />
    <BtnCartToReservationAndBackToCart />
    <BtnAddItemsCartsReservation />

    <BtnUpdateCustomerBookingDetails />

  </>
}

function SetReservedBookingBackToCart(){

  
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
function SetCartToReservedBooking(){

  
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

function BtnCartToBookingConfirmation() {

  const cart = useAppSelector((state) => state.booking.cart);
  const browserGuestId = useAppSelector((state) => state.auth.browser_user_id);
  const locale = useLocale();
  const userAuth = useAppSelector((state) => state.auth.user);

  const ProcessCartToConfirmation = async () => {

    const date = '2026-12-05'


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
        date_start: date,
        rateId: detailsForProcess.timeSlot?.defaultRateId,
        browserGuestId: browserGuestId as string,
        locale: locale as string
      }
    );
    /*resultAddActivityToCart = await AddActivityToCart(
      cart.cart_session_id,
      
      {
        startTimeId: detailsForProcess.timeSlot?.startTimeId,
        tour_id: detailsForProcess.tour?.id,
        participantsCount: { adults: 0, children: 2, infants: 0 },
        date_start: date,
        rateId: detailsForProcess.timeSlot?.defaultRateId,
        browserGuestId: browserGuestId as string,
        locale: locale as string
      }
    );*/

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
      "pm_1UL18ZC620g9DkpzeynG68CX",
      userAuth
    );

    console.log("resultAttachPMToBooking:", resultAttachPMToBooking);


    const resultAfterConfirmation = await ConfirmReservedBooking(
      detailsProcessConvertingToReservedBooking.booking?.id as string,
      // "payment-type-pay-now",
      "payment-later-reserve-now",
      locale,
      userAuth
    );

    console.log("resultAfterConfirmation:", resultAfterConfirmation);


  }

  return <>
    <Button
      // onClick={() => bookTheExperience(bookingData.slot, priceData.price, priceData.price_with_extras, booked_products)}
      onClick={() => ProcessCartToConfirmation()}
      // onMouseEnter={() => bookTheExperience(bookingData.slot, priceData.price, priceData.price_with_extras, booked_products)}
      // onMouseLeave={() => bookTheExperience(bookingData.slot, priceData.price, priceData.price_with_extras, booked_products)}
      className="btn-primary"
    > #3 Add Items {`=>`} Cart {`=>`} Reservation {`=>`} Confirmation</Button>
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



function BtnAddRemoveParticipantToConfirmedBooking() {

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
}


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



function BtnUpdateCustomerBookingDetails(){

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
