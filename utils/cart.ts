import { IBookingParticipants } from "@/redux/booking/bookingSlice";
import { getApiData } from "./api";
import { slotDateTimeToSupabaseTimeZone00 } from "./dates-times";
import { IBokunCart } from "./interface-bokun";
import { IBookingTimeActivitySlot } from "./interface-booking";
import { IBookingTypeDetails, EBookingTypeKind, IDBTourIncludeDetails } from "./interface-database";
import { ICartFrontend, ICartListItemFrontend, ITourThumbnail } from "./interface-frontend";


export const BOOKING_CART_SESSION_COOKIE = 'bokun_cart_session_id';

export async function getCartDetails(sessionId: string): Promise<{
  ok: boolean,
  // detailsCart: IBokunCart
  cart: ICartFrontend
}> {
  // const sessionId = await getCartSessionId();
  return await getApiData('/booking-public/get-cart-details', "POST", {
    sessionId: sessionId
  }, "not-authorize", "application/json");
}


export async function AddActivityToCart(
  cart_session_id: string,
  /*tour: IDBTourIncludeDetails,
  timeSlot: IBookingTimeActivitySlot,
  participantsCount: IBookingParticipants,
  date: string, // YYYY-MM-DD
  browserGuestId: string,
  locale: string*/
  payload:{
    startTimeId: number;
    activityId:number;
    tour_id: string;
    participantsCount: IBookingParticipants;
    date_start: string;
    rateId: number;
    booking_type?: EBookingTypeKind;
    // booking_type_details?: IBookingTypeDetails;
    browserGuestId: string;
    locale: string;
  }
): Promise<{
  ok: boolean,
  // detailsAddingToCartSC: IBokunCart,
  // cart: ICartFrontend,
  message: string,
  pair: ITourThumbnail,
  lastItem: ICartListItemFrontend
}> {

  console.log("payload::::", payload);
  console.log("cart_session_id::::", cart_session_id);

  const result = await getApiData<{
    ok: boolean,
    // detailsAddingToCartSC: IBokunCart,
    cart: ICartFrontend,
    message: string,
    pair: ITourThumbnail,
    lastItem: ICartListItemFrontend
  }>("/booking-public/add-activity-to-cart", "POST", {
    // sessionId: cart.cart_session_id,
    sessionId: cart_session_id,
    // tour_id: tour?.id,
    tour_id: payload.tour_id,
    activityId: payload.activityId,
    // startTimeId: timeSlot?.startTimeId,
    startTimeId: payload.startTimeId,
    // participantsCount: bookingFilters.participantsCount,
    participantsCount: payload.participantsCount,
    // date_start: bookingFilters.selectedDates[0],
    // date_start: date,
    date_start: payload.date_start,
    // start_time: timeSlot?.startTime,
    browser_id: payload.browserGuestId,
    language: payload.locale,
    // start_time_label: timeSlot?.startTimeLabel,
    /*date_tour_start_zone_0: slotDateTimeToSupabaseTimeZone00(
      // bookingFilters.selectedDates[0],
      date,
      timeSlot?.startTime as string
    ),*/
    // rateId: timeSlot?.defaultRateId
    rateId: payload.rateId,
    booking_type: payload.booking_type
  }, "not-authorize", "application/json");

  return result;
}

export async function UpdateCartItem(
  cart_session_id: string,
  booking_id: string,
  payload:{
    startTimeId: number;
    participantsCount: IBookingParticipants;
    date_start: string;
    rateId: number;
    booking_type: EBookingTypeKind;
    browserGuestId: string;
    locale: string;
  }
){

  const details = await getApiData<{
    ok: boolean,
    // detailsAddingToCartSC: IBokunCart,
    cart: ICartFrontend,
    message: string,
  }>(`/booking-public/update-booking-cart-item`, "POST", {
    cart_session_id,
    booking_id,
    details: payload
  }, "not-authorize", "application/json");

  return details;

}


export async function ClearCart(
  cart_session_id: string
): Promise<{
  ok: boolean,
  // detailsClearingCart: IBokunCart,
  message: string
}> {
  const result = await getApiData<{
    ok: boolean,
    detailsClearingCart: IBokunCart,
    message: string
  }>("/booking-public/clear-cart", "POST", {
    sessionId: cart_session_id
  }, "not-authorize", "application/json");

  return result;
}


export const RemoveTheCartItem = async (payload:{
  cart_session_id: string;
  activityBookingId?: number;
  productConfirmationCode?: string;
  booking_id?: string;
}):Promise<{
  ok: boolean,
  // cartDetails: IBokunCart,
  message: string,
  cart: ICartFrontend
}> => {

    const cartDetails = await getApiData<{
      ok: boolean,
      // cartDetails: IBokunCart,
      message: string,
      cart: ICartFrontend
    }>('/booking-public/remove-item-from-cart', "POST", {
      sessionId: payload.cart_session_id,
      activityBookingId: payload.activityBookingId,
      productConfirmationCode: payload.productConfirmationCode,
      booking_id: payload.booking_id
    }, "not-authorize", "application/json");

    console.log("Cart item removed:", cartDetails);

    // window.dispatchEvent(new CustomEvent(ON_CART_UPDATED))
    // updateUrlParamFor('refresh', (new Date()).valueOf());
    /*if (cartDetails.ok === true) {
      dispatch(setCartDetails({ cart: cartDetails.cartDetails }))
    }*/

    return cartDetails;

  }