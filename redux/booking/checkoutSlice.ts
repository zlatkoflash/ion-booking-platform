import {
  IBokunBookingCustomer,
  IBookedPassangersForUpdate,
} from "@/utils/interface-bokun";
import {
  IDBBookingDetails,
  IPaymentMethodRecord,
} from "@/utils/interface-database";
import {
  ICartFrontend,
  ICartListItemBooking,
} from "@/utils/interface-frontend";
import { createSlice } from "@reduxjs/toolkit";

export type TPayWithMethod = "apple-google-pay" | "debit-credit-card" | "paypal";
export type TWhenToPay = "payment-type-pay-now" | "payment-later-reserve-now";
export enum ECheckoutStep {
  CONTACT_DETAILS = 0,
  PAYMENT = 1,
  CONFIRMED = 2,
}

interface ICheckoutSlice {
  whenToPay: TWhenToPay;
  payWith: TPayWithMethod;
  cardHolderName: string;

  processing: boolean;

  step: ECheckoutStep;

  booking: ICartListItemBooking | null;

  passangersInfo: IBookedPassangersForUpdate[];

  existingPaymentMethod: IPaymentMethodRecord | null;

  contactDetails: {
    email: string;
    phoneCountryCode: string;
    phoneBase: string;
    phone: string;
    firstName: string;
    lastName: string;
    subscribeToNewsletter: boolean;
  };

  reserving30min: {
    loading: boolean;
    error: string | null;
  };

  checkoutDetails: {
    creationMilliseconds: number | null;
    details: ICartFrontend | null;
    booking_parent_id: string | null;
    dateTill_fullBookingCancellationCanBeDone: number | null;
  };
}

const initialState: ICheckoutSlice = {
  whenToPay: "payment-type-pay-now",
  payWith: "apple-google-pay",
  // payWith: "debit-credit-card",
  cardHolderName: "",
  step: ECheckoutStep.CONTACT_DETAILS,
  // step: ECheckoutStep.PAYMENT,
  // step: ECheckoutStep.CONFIRMED,
  processing: false,

  booking: null,

  existingPaymentMethod: null,

  passangersInfo: [],

  contactDetails: {
    email: "",
    phoneCountryCode: "+39",
    phoneBase: "",
    phone: "",
    firstName: "",
    lastName: "",
    subscribeToNewsletter: false,
  },

  reserving30min: {
    loading: false,
    error: null,
  },

  checkoutDetails: {
    creationMilliseconds: null,
    details: null,
    booking_parent_id: null,
    dateTill_fullBookingCancellationCanBeDone: null,
  },
};

export const checkoutSlice = createSlice({
  name: "checkout",
  initialState,
  reducers: {
    setPayWith: (state, action: { payload: TPayWithMethod }) => {
      state.payWith = action.payload;
    },

    setCheckoutStep: (state, action: { payload: ECheckoutStep }) => {
      state.step = action.payload;
    },

    setWhenToPay: (state, action: { payload: TWhenToPay }) => {
      state.whenToPay = action.payload;
    },

    steBasicStates: (state, action: { payload: { payWith: TPayWithMethod; step: ECheckoutStep; whenToPay: TWhenToPay } }) => {
      state.payWith = action.payload.payWith;
      state.step = action.payload.step;
      state.whenToPay = action.payload.whenToPay;
    },

    setContactDetails: (
      state,
      action: {
        payload: {
          email?: string;
          phone?: string;
          firstName?: string;
          lastName?: string;
          subscribeToNewsletter?: boolean;
          phoneCountryCode?: string;
          phoneBase?: string;
        };
      },
    ) => {
      // state.contactDetails = action.payload;
      if (action.payload.email !== undefined) {
        state.contactDetails.email = action.payload.email;
      }
      if (action.payload.phone !== undefined) {
        state.contactDetails.phone = action.payload.phone;
      }
      if (action.payload.firstName !== undefined) {
        state.contactDetails.firstName = action.payload.firstName;
      }
      if (action.payload.lastName !== undefined) {
        state.contactDetails.lastName = action.payload.lastName;
      }
      if (action.payload.subscribeToNewsletter !== undefined) {
        state.contactDetails.subscribeToNewsletter =
          action.payload.subscribeToNewsletter;
      }
      if (action.payload.phoneCountryCode !== undefined) {
        state.contactDetails.phoneCountryCode = action.payload.phoneCountryCode;
      }
      if (action.payload.phoneBase !== undefined) {
        state.contactDetails.phoneBase = action.payload.phoneBase;
      }
    },

    setReserving30min: (
      state,
      action: { payload: { loading?: boolean; error?: string | null } },
    ) => {
      if (action.payload.loading !== undefined) {
        state.reserving30min.loading = action.payload.loading;
      }
      if (action.payload.error !== undefined) {
        state.reserving30min.error = action.payload.error;
      }
    },

    setBooking: (state, action: { payload: ICartListItemBooking | null }) => {
      state.booking = action.payload;
    },

    setCheckoutDetails: (
      state,
      action: {
        payload: {
          creationMilliseconds?: number | null;
          details?: ICartFrontend | null;
          booking_parent_id?: string | null;
          dateTill_fullBookingCancellationCanBeDone?: number | null;
          existingPaymentMethod?: IPaymentMethodRecord | null;
        };
      },
    ) => {
      // state.checkoutDetails = action.payload;
      if (action.payload.creationMilliseconds !== undefined) {
        state.checkoutDetails.creationMilliseconds =
          action.payload.creationMilliseconds;
      }
      if (action.payload.details !== undefined) {
        state.checkoutDetails.details = action.payload.details;
      }
      if (action.payload.booking_parent_id !== undefined) {
        state.checkoutDetails.booking_parent_id =
          action.payload.booking_parent_id;
      }
      if (
        action.payload.dateTill_fullBookingCancellationCanBeDone !== undefined
      ) {
        state.checkoutDetails.dateTill_fullBookingCancellationCanBeDone =
          action.payload.dateTill_fullBookingCancellationCanBeDone;
      }
      if (action.payload.existingPaymentMethod !== undefined) {
        state.existingPaymentMethod = action.payload.existingPaymentMethod;
      }
    },

    setPassangersInfo: (
      state,
      action: { payload: IBookedPassangersForUpdate[] },
    ) => {
      state.passangersInfo = action.payload;
    },
    setPassangerInfoByIds: (
      state,
      action: {
        payload: {
          activityBookingId: number;
          pricingCategoryBookingId: number;
          passengerInfo: Partial<IBokunBookingCustomer>;
        };
      },
    ) => {
      const passangerInfo = state.passangersInfo.find(
        (p) =>
          p.activityBookingId === action.payload.activityBookingId &&
          p.pricingCategoryBookingId ===
            action.payload.pricingCategoryBookingId,
      );
      if (passangerInfo) {
        passangerInfo.passengerInfo = action.payload.passengerInfo;
      }
    },

    setProcessing: (state, action: { payload: boolean }) => {
      state.processing = action.payload;
    },
  },
});

export const {
  setPayWith,
  setWhenToPay,
  setContactDetails,
  setReserving30min,
  setCheckoutDetails,
  setCheckoutStep,
  setBooking,
  setPassangersInfo,
  setPassangerInfoByIds,
  setProcessing,
  steBasicStates
} = checkoutSlice.actions;
