import { IBookingParticipants } from "@/redux/booking/bookingSlice";
// import { IBookingTimeActivitySlot } from "./interface-booking";
import { EBookingCancellationReason, EBookingTypeKind, IBookingTypeCalculation, IBookingTypeDetails, ICustomerDetails, IDBBooking, IDBBookingDetails, IDBTour, IDBTourIncludeDetails, IInvoiceItem, IPaymentMethodRecord } from "./interface-database";
import { getApiData } from "./api";
import { ISupabaseUser } from "./interface-auth";
import { IBooking, ICartFrontend, ICartListItemBooking, IFrontendRate, IFrontendRateWithPrices, ITourThumbnail } from "./interface-frontend";
import { IBookedPassangersForUpdate } from "./interface-bokun";


/*export const getPriceForCategory = (tour: IDBTourIncludeDetails | IDBTour, timeSlot: IBookingTimeActivitySlot, priceCategory: "adult" | "children"): number => {
  let index = 0; // for adults
  if (priceCategory === "children") index = 1;
  const priceCategoryObj = tour.pricing_categories[index];
  const slotRate = timeSlot.pricesByRate.find((r) => r.activityRateId === timeSlot.defaultRateId);
  const priceFinalCategory = slotRate?.pricePerCategoryUnit.find((r) => r.id === priceCategoryObj?.id);

  return priceFinalCategory?.amount.amount as number;
}*/

export const participantsCount = (participants: IBookingParticipants) => {
  let total = 0;
  if (participants.adults && !isNaN(participants.adults)) {
    total += participants.adults;
  }
  if (participants.children && !isNaN(participants.children)) {
    total += participants.children;
  }
  if (participants.infants && !isNaN(participants.infants)) {
    total += participants.infants;
  }
  // console.log("total from group:", total);
  return total;
}

export const getParticipantsLabel = (
  participants: IBookingParticipants,
  translations: {
    adults: string,
    adult: string,
    children: string,
    child: string,
    infants: string,
    infant: string
  }
): string => {
  const parts: string[] = [];

  if (participants.adults > 0) parts.push(`${participants.adults} ${participants.adults > 1 ? translations.adults : translations.adult}`);
  if (participants.children > 0) parts.push(`${participants.children} ${participants.children > 1 ? translations.children : translations.child}`);
  if (participants.infants > 0) parts.push(`${participants.infants} ${participants.infants > 1 ? translations.infants : translations.infant}`);

  return parts.join(', ');
};


/*export const getArrayOfParticipantsForUpdateTheBooking = (
  tour: IDBTourIncludeDetails,
  // booking: IDBBookingDetails,
  participants: IBookingParticipants
): {
  pricingCategoryBooking: { pricingCategoryId: number }
}[] => {

  const arrayNewParticipants: { pricingCategoryBooking: { pricingCategoryId: number } }[] = []

  for (let i = 0; i < participants.adults; i++) {
    arrayNewParticipants.push({
      pricingCategoryBooking: {
        pricingCategoryId: tour.pricing_categories[0].id
      }
    })
  }

  for (let i = 0; i < participants.children; i++) {
    arrayNewParticipants.push({
      pricingCategoryBooking: {
        pricingCategoryId: tour.pricing_categories[1].id
      }
    })
  }

  for (let i = 0; i < participants.infants; i++) {
    arrayNewParticipants.push({
      pricingCategoryBooking: {
        pricingCategoryId: tour.pricing_categories[2].id
      }
    })
  }

  return arrayNewParticipants;
}*/



export const ProcessTheCartToReservedBooking = async (
  payload: {
    userAuth: ISupabaseUser | null,
    cart_session_id: string,
    locale: string,
    browserGuestId: string,
  }
): Promise<{
  ok: boolean;
  message: string;
  booking: IDBBooking
}> => {

  const reservingBookingPayload = {
    // sessionId: cart.cart_session_id,
    sessionId: payload.cart_session_id,
    language: payload.locale,
    browser_id: payload.browserGuestId,
  };
  console.log("reservingBookingPayload:::", reservingBookingPayload);

  const details = await getApiData<{
    ok: boolean;
    message: string;
    booking: IDBBooking
  }>("/booking-public/reserve-the-booking", "POST", reservingBookingPayload, payload.userAuth !== null ? "authorize" : "not-authorize", "application/json");

  return details;

}

export const processReservedBookingBackToCart = async (
  payload: {
    userAuth: ISupabaseUser | null,
    cart_session_id: string,
    booking_id: string;
    locale: string,
    browserGuestId: string,
  },
  /*events?:{
    onError?: (error: any) => void;
    onSuccess?: (data: any) => void;
  }*/
): Promise<{
  ok: boolean;
  message: string;
}> => {
  const details = await getApiData<{
    ok: boolean;
    message: string;
  }>("/booking-public/reserved-booking-back-to-cart", "POST", {
    // sessionId: cart.cart_session_id,
    sessionId: payload.cart_session_id,
    booking_id: payload.booking_id,
    language: payload.locale,
    browser_id: payload.browserGuestId,

  }, payload.userAuth !== null ? "authorize" : "not-authorize", "application/json");

  console.log("processReservedBookingBackToCart:::", details);

  return details;

}


export const AddCustomerBookingDetails = async (
  customer_details: ICustomerDetails,
  booking_order_id: string,
  userAuth: ISupabaseUser | null
): Promise<{
  ok: boolean;
  message: string;
}> => {
  const result = await getApiData<{
    ok: boolean;
    message: string;
  }>("/booking-public/add-customer-booking-details", "POST",
    {
      customer_details: customer_details,
      booking_id: booking_order_id
    },
    userAuth === null ? "not-authorize" : "authorize",
    "application/json");

  return result;
}

/**
 * IT will add payment method to the parent booking and all child booking products
 */
export const AttachDefaultPaymentForBooking = async (
  bookingParentId: string,
  paymentMethodId: string,
  userAuth: ISupabaseUser | null
): Promise<{
  ok: boolean;
  message: string;
}> => {
  const result = await getApiData<{
    ok: boolean;
    message: string;
  }>("/booking-public/attach-default-payment-for-booking", "POST", {
    bookingParentId,
    paymentMethodId
  }, userAuth === null ? "not-authorize" : "authorize", "application/json");

  return result;
}


export const ConfirmReservedBooking = async (

  parentBookingId: string,
  whenToPay: "payment-type-pay-now" | "payment-later-reserve-now",
  locale: string,
  authUser: ISupabaseUser | null

): Promise<{
  ok: boolean,
  message: string,
  bookingHash: string | null
}> => {

  const payloadForConfirmation = {
    // booking_id: parentBooking?.id,
    booking_id: parentBookingId,
    whenToPay: whenToPay,
    language: locale
  };
  console.log("payloadForConfirmation::::", payloadForConfirmation);

  const resultAfterConfirming = await getApiData<{
    ok: boolean,
    message: string,
    bookingHash: string | null
  }>(
    "/booking-public/book-the-experience",
    "POST",
    payloadForConfirmation,
    authUser !== null ? "authorize" : "not-authorize",
    "application/json"
  );

  console.log("resultAfterConfirming::::", resultAfterConfirming);

  return resultAfterConfirming
}

export const DoInitialPaymentForConfirmedBooking = async (payload: {
  booking_id: string,
  locale: string
}): Promise<{
  ok: boolean,
  message: string,
  booking: IBooking,
}> => {
  const details = await getApiData<{
    ok: boolean,
    message: string,
    booking: IBooking
  }>('/booking-client/pay-initital-payment-for-confirmed-booking', "POST", {
    booking_id: payload.booking_id,
    language: payload.locale
  }, "authorize", "application/json");
  return details;
}

export interface IUpdateBookedProductProcessPayload {
  productConfirmationCode: string,
  participants_new: IBookingParticipants,
  sessionCartTemporaryProduct: string,
  date: string,
  startTimeId: number,
  language: string;
  bookingType: EBookingTypeKind;
}
export enum EUpdateProductTypeOfAction {
  GET_DETAILS = "get-details",
  UPDATE = "update",
  DO_PAYMENT = "do-payment",
  DO_REFUND = "do-refund"
}
export enum EUpdateProductChangeType {
  NONE = "none",
  DATE = "date",
  PRICE = "price",
  PRICE_AND_DATE = "price-and-date",
  UNDETERMINED = "undetermined"
}

export const updateBookedProduct = async <T>(
  payload: IUpdateBookedProductProcessPayload,
  typeOfAction: EUpdateProductTypeOfAction
): Promise<T> => {
  const resultUpdating = await getApiData<T>(
    "/booking-client/update-booked-product",
    "POST",
    {
      ...payload,
      typeOfAction,
    },
    "authorize",
    "application/json"
  );
  return resultUpdating;
};
// This file contains utility functions for handling booking client operations, such as confirming reserved bookings, updating booked products, and retrieving reserved booking details.
// we will go only with one type of update process for now if it is slow we will do more steps
export const UpdateBookedProductProcess = async (payload: IUpdateBookedProductProcessPayload): Promise<{
  ok: boolean,
  message: string,
  changeType: EUpdateProductChangeType,
  booking: IBooking
}> => {


  // first we get the details of the booked product before performing any update
  const resultDetails = await updateBookedProduct<{
    ok: boolean;
    message: string;
    changeType: EUpdateProductChangeType;
    booking: IBooking;
  }>(payload, EUpdateProductTypeOfAction.GET_DETAILS);

  // console.log("resultDetails:::::", resultDetails);

  if (!resultDetails.ok) {
    return {
      ok: false,
      message: resultDetails.message,
      changeType: EUpdateProductChangeType.NONE,
      booking: resultDetails.booking as IBooking
    };
  }

  ////////////////////////////////////////////////////////////////////////
  ///////////////////////////////////////////////////After we check the details, we can proceed with the update if necessary


  return resultDetails;
}


export const getReservedBookingDetails = async (
  payload: {
    userAuth: ISupabaseUser | null,
    booking_id: string;
    locale: string,
    browserGuestId: string,
    // booking: IDBBookingDetails
  }
): Promise<{
  ok: boolean;
  message: string;
  creationMilliseconds: number;
  checkout: ICartFrontend;
  dateTill_fullBookingCancellationCanBeDone: number | null;
  customer: ICustomerDetails;
  booking: ICartListItemBooking;
  paymentMethod: IPaymentMethodRecord | null;
  passangersInfo: IBookedPassangersForUpdate[];
  // booking: IDBBooking
}> => {
  const details = await getApiData<{
    ok: boolean;
    message: string;
    creationMilliseconds: number;
    checkout: ICartFrontend;
    dateTill_fullBookingCancellationCanBeDone: number | null;
    customer: ICustomerDetails;
    booking: ICartListItemBooking;
    paymentMethod: IPaymentMethodRecord | null;
    passangersInfo: IBookedPassangersForUpdate[];
    // booking: IDBBooking
  }>("/booking-public/get-reserved-booking-details", "POST", {
    // sessionId: cart.cart_session_id,
    booking_id: payload.booking_id,
    language: payload.locale,
    browser_id: payload.browserGuestId,
  }, payload.userAuth !== null ? "authorize" : "not-authorize", "application/json");

  return details;

}

// this is public API to get booked product details by booking ID
export const getBookedProductDetails = async (payload: {
  booking_id: string;
  productConfirmationCode: string;
}) => {
  const result = await getApiData<{
    ok: boolean;
    message: string;
    booking: IBooking;
    tour: ITourThumbnail;
    payment_method: IPaymentMethodRecord;
  }>("/booking-public/get-booked-product-details", "POST", {
    booking_id: payload.booking_id,
    productConfirmationCode: payload.productConfirmationCode
  }, "not-authorize", "application/json");
  return result;
}


export const updatePassengersInfo = async (
  payload: {
    booking_id: string,
    authUser: ISupabaseUser | null,
    passangerInfo: IBookedPassangersForUpdate[]
  }
): Promise<{
  ok: boolean;
  message: string;
}> => {
  const result = await getApiData<{
    ok: boolean;
    message: string;
  }>("/booking-public/update-passengers-info", "POST", payload, payload.authUser !== null ? "authorize" : "not-authorize", "application/json");
  return result;
}



export async function CancelBooking(payload: {
  booking_id: string,
  cancellation_reason: EBookingCancellationReason,
  other_reason: string,
  language: string
}): Promise<{
  ok: boolean,
  message: string
}> {
  const details = await getApiData<{
    ok: boolean,
    message: string
  }>(`/booking-client/cancel-booking/`, "POST", {
    booking_id: payload.booking_id,
    cancellation_reason: payload.cancellation_reason,
    other_reason: payload.other_reason,
    language: payload.language
  }, "authorize", "application/json");

  return details;
}


export const OnlyAdminRefundPartialAmount = async (payload: {
  booking_id: string,
  amount_cents: number
}): Promise<{
  ok: boolean;
  message: string;
}> => {
  const result = await getApiData<{
    ok: boolean;
    message: string;
  }>("/administrator/refund-partial-amount", "POST", payload, "authorize");
  return result;
}





export const getBookingPrice = (payload: {
  participants: IBookingParticipants;
  bookingType: EBookingTypeKind;
  bookingTypes: IBookingTypeDetails[];
  prices: IFrontendRateWithPrices[];
  rates: IFrontendRate[];
  timeId: number | null;
  rateId: number | null;
  includeInfantsInAdd?: boolean;
}): {
  price: number;
} => {

  // console.log("payload for price:", payload);

  const {
    participants,
    bookingType,
    bookingTypes,
    includeInfantsInAdd = false,
    rates,
    timeId,
    rateId,
    prices,
  } = payload;

  /*const adults = Number(participants?.adults) || 0;
  const children = Number(participants?.children) || 0;
  const infants = Number(participants?.infants) || 0;*/
  // const totalParticipants = adults + children + infants;

  /*if (totalParticipants <= 0) {
    return { price: 0 };
  }*/

  if (timeId === null || rateId === null) {
    return { price: 0 };
  }

  const rate = rates.find(
    (r) => r.id === rateId && r.startTimeIds.indexOf(timeId) !== -1
  );
  if (!rate) {
    return { price: 0 };
  }


  let selectedBookingType =
    bookingTypes.find((bt) => bt.id === bookingType) ?? null;
  if (!selectedBookingType && Array.isArray(bookingTypes) && bookingTypes.length > 0) {
    // return { price: 0 };
    selectedBookingType = bookingTypes[0];
  }

  // console.log("selectedBookingType::::", selectedBookingType);

  if (!selectedBookingType) {
    return { price: 0 };
  }


  const price = prices.find((p) => p.rateId === rateId);
  if (!price) {
    return { price: 0 };
  }

  const invoicesItems: IInvoiceItem[] = [
    {
      id: 1,
      quantity: participants.adults ?? 0,
      title: "Adults",
      pricingCategoryId: price.PricingCategory_ADULTS,
      unitPrice: price.Price_ADULTS,
    },
    {
      id: 2,
      quantity: participants.children ?? 0,
      title: "Children",
      pricingCategoryId: price.PricingCategory_CHILDREN,
      unitPrice: price.Price_CHILDREN,
    },
    {
      id: 3,
      quantity: participants.infants ?? 0,
      title: "Infants",
      pricingCategoryId: price.PricingCategory_INFANTS,
      unitPrice: price.Price_INFANTS,
    }
  ];
  return getPriceFromInvoice(invoicesItems, selectedBookingType);

  /*
  if (selectedBookingType.kind === IBookingTypeCalculation.FLAT) {
    if (selectedBookingType.tiers && selectedBookingType.tiers.length > 0) {
      const sorted = [...selectedBookingType.tiers].sort((a, b) => a[0] - b[0]);
      for (const [maxParticipants, flatPrice] of sorted) {
        if (totalParticipants <= maxParticipants) {
          return { price: flatPrice };
        }
      }
      return { price: sorted[sorted.length - 1][1] };
    }
    return { price: selectedBookingType.price ?? 0 };
  }


  const addPerPerson = Number(selectedBookingType.add) || 0;
  const adultAdd = addPerPerson;
  const childAdd = addPerPerson;
  const infantAdd = includeInfantsInAdd ? addPerPerson : 0;

  const adultsTotal = ((Number(price.Price_ADULTS) || 0) + adultAdd) * adults;
  const childrenTotal =
    ((Number(price.Price_CHILDREN) || 0) + childAdd) * children;
  const infantsTotal =
    ((Number(price.Price_INFANTS) || 0) + infantAdd) * infants;

  return {
    price: adultsTotal + childrenTotal + infantsTotal,
  };*/
};

export function getBookingPriceFromInvoice(
  booking: IBooking | null
): {
  price: number;
} {

  if (!booking) {
    return { price: 0 };
  }

  return getPriceFromInvoice(
    Array.isArray(booking?.invoice_items)
      ? booking.invoice_items
      : [],
    booking.bookingTypeDetails
  );

  /*const invoiceLineItems = Array.isArray(booking?.invoice_items)
    ? booking.invoice_items
    : [];
  const calculation = booking?.bookingTypeDetails;

  let total = 0;
  const totalParticipants = booking.participants.adults + booking.participants.children + booking.participants.infants;


  for (let ii = 0; ii < invoiceLineItems.length; ii++) {
    const invoiceLineItem = invoiceLineItems[ii];

    let unitPriceUpdated = invoiceLineItem.unitPrice;
    if (!isNaN(Number(calculation?.add))) {
      const add = Number(calculation?.add);
      unitPriceUpdated += !isNaN(add) ? add : 0;
    }

    total += unitPriceUpdated * invoiceLineItem.quantity;

    if (calculation?.kind === IBookingTypeCalculation.FLAT) {

      const tiers = calculation?.tiers;

      if (tiers !== undefined) {
        for (let ti = 0; ti < tiers.length; ti++) {
          const tier = tiers[ti];
          if (totalParticipants <= tier[0]) {
            total = tier[1];
            break;
          }
        }
      }
    }
  }

  return {
    price: total,
  };*/
}


/**
 * 
 * @param _invoiceLineItems_ 
 * @param calculationDetails 
 * @returns 
 * @info the logic of this function must be equal with the logic from the edge function BookingPrice.ts::getPrice, getPrice is the main source of truth for price calculation within this service.
 */
function getPriceFromInvoice(
  _invoiceLineItems_: IInvoiceItem[],
  calculationDetails: IBookingTypeDetails,
  // participants: IBookingParticipants
) {

  const calculation = calculationDetails;
  const invoiceLineItems = _invoiceLineItems_.filter(item => item.quantity > 0);

  let total = 0;
  // const totalParticipants = participants.adults + participants.children + participants.infants;
  const totalParticipants = invoiceLineItems.reduce((sum, item) => sum + item.quantity, 0);


  for (let ii = 0; ii < invoiceLineItems.length; ii++) {
    const invoiceLineItem = invoiceLineItems[ii];

    let unitPriceUpdated = invoiceLineItem.unitPrice;
    if (!isNaN(Number(calculation?.add))) {
      const add = Number(calculation?.add);
      unitPriceUpdated += !isNaN(add) ? add : 0;
    }

    total += unitPriceUpdated * invoiceLineItem.quantity;

    if (calculation?.kind === IBookingTypeCalculation.FLAT) {

      const tiers = calculation?.tiers;

      if (tiers !== undefined) {
        for (let ti = 0; ti < tiers.length; ti++) {
          const tier = tiers[ti];
          if (totalParticipants <= tier[0]) {
            total = tier[1];
            break;
          }
        }
      }
    }
  }

  return {
    price: total,
  };
}