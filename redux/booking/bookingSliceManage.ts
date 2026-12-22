import { createSlice } from "@reduxjs/toolkit";
import { IBookingParticipants, IPanelSelectingTime } from "./bookingSlice";
import { EBookingTypeKind, IBookingTypeDetails, IPaymentMethodRecord } from "@/utils/interface-database";
import { IBooking, IFrontendAvailabilitySlot, IFrontendRate, IFrontendRateWithPrices, ITourThumbnail } from "@/utils/interface-frontend";
import { IBokunBookingStartTime } from "@/utils/interface-bokun";



interface IManageBookingState {

  showSheet: boolean;
  booking: IBooking | null;
  tour: ITourThumbnail | null;
  // showCancelScreen: boolean;
  cancelling: boolean;
  errorMessage: string;
  view: "main" | "cancel" | "move" | "initial-payment";
  saved: "cancelled" | "moved" | "party" | "error-cancelling" | "initial-payment-is-done" | null;
  cancelled_bookings_ids: string[];
  upcommingBookings: IBooking[];

  panelSelectingTime: IPanelSelectingTime & {
    selectedSlot: IFrontendAvailabilitySlot | null;
  }

  bookingForReview: IBooking | null;

  payment_method: IPaymentMethodRecord | null;
}
const initialState: IManageBookingState = {

  showSheet: false,
  booking: null,
  tour: null,
  // showCancelScreen: false,
  cancelling: false,
  errorMessage: "",
  view: "main",
  saved: null,
  cancelled_bookings_ids: [],
  upcommingBookings: [],
  payment_method: null,

  panelSelectingTime: {
    date: "",
    rate: null,
    time: 0,
    times: [],
    selectedTime: null,
    bookingTypes: [],
    selectedType: EBookingTypeKind.DEFAULT,
    rates: [],
    selectedRateId: null,
    prices: [],
    availableTimes: [],
    participants: {
      adults: 2,
      children: 0,
      infants: 0
    },
    booking_id_for_editing: null,
    panelMobileOpened: false,
    selectedSlot: null
  },
  bookingForReview: null
}

export const bookingManageSlice = createSlice({
  name: "bookingManage",
  initialState: initialState,
  reducers: {

    setPaymentMethod: (state, action: {
      payload: IPaymentMethodRecord | null;
    }) => {
      state.payment_method = action.payload;
    },
    // Manage booking reducers
    setManageBookingPopup: (state, action: {
      payload: {
        showSheet?: boolean;
        booking?: IBooking | null;
        tour?: ITourThumbnail | null;
        // showCancelScreen?: boolean;
        cancelling?: boolean;
        errorMessage?: string;
        view?: "main" | "cancel" | "move" | "initial-payment";
        saved?: "cancelled" | "moved" | "party" | "error-cancelling" | "initial-payment-is-done" | null;
        add_cancelled_bookings_id?: string;
      }
    }) => {
      if (action.payload.showSheet !== undefined) {
        state.showSheet = action.payload.showSheet;
      }
      if (action.payload.booking !== undefined) {
        state.booking = action.payload.booking;
      }
      if (action.payload.tour !== undefined) {
        state.tour = action.payload.tour;
      }
      /*if (action.payload.showCancelScreen !== undefined) {
        state.showCancelScreen = action.payload.showCancelScreen;
      }*/
      if (action.payload.cancelling !== undefined) {
        state.cancelling = action.payload.cancelling;
      }
      if (action.payload.errorMessage !== undefined) {
        state.errorMessage = action.payload.errorMessage;
      }
      if (action.payload.view !== undefined) {
        state.view = action.payload.view;
      }
      if (action.payload.saved !== undefined) {
        state.saved = action.payload.saved;
      }
      if (action.payload.add_cancelled_bookings_id !== undefined) {
        state.cancelled_bookings_ids.push(action.payload.add_cancelled_bookings_id);
      }
    },

    setPanelSelectingTimeManage: (state, action: {
      payload: {
        times?: IBokunBookingStartTime[];
        // selectedDate?: string;
        selectedTime?: number | null;
        bookingTypes?: IBookingTypeDetails[];
        selectedType?: EBookingTypeKind;
        rates?: IFrontendRate[];
        selectedRateId?: number | null;
        prices?: IFrontendRateWithPrices[];
        participantsAdults?: number;
        participantsChildren?: number;
        participantsInfants?: number;
        participants?: IBookingParticipants;
        availableTimes?: IFrontendAvailabilitySlot[];
        date?: string;
        booking_id_for_editing?: string | null;
        panelMobileOpened?: boolean;
        selectedSlot?: IFrontendAvailabilitySlot | null;
      }
    }) => {

      // console.log not working in redux slice
      // console.log("action.payload:::", action.payload);

      if (action.payload.times !== undefined) {
        state.panelSelectingTime.times = action.payload.times;
      }
      /*if (action.payload.selectedDate !== undefined) {
        state.panelSelectingTime.selectedDate = action.payload.selectedDate;
      }*/
      if (action.payload.selectedTime !== undefined) {
        state.panelSelectingTime.selectedTime = action.payload.selectedTime;
      }
      if (action.payload.bookingTypes !== undefined) {
        state.panelSelectingTime.bookingTypes = action.payload.bookingTypes;
      }
      if (action.payload.selectedType !== undefined) {
        state.panelSelectingTime.selectedType = action.payload.selectedType;
      }
      if (action.payload.rates !== undefined) {
        state.panelSelectingTime.rates = action.payload.rates;
      }
      if (action.payload.selectedRateId !== undefined) {
        // console.log("action.payload.selectedRateId:::::", action.payload.selectedRateId);
        state.panelSelectingTime.selectedRateId = action.payload.selectedRateId;
        if (action.payload.selectedRateId === null) {
          state.panelSelectingTime.rate = null;
          /*state.panelSelectingTime.price = null;
          state.panelSelectingTime.priceAdult = 0;
          state.panelSelectingTime.priceChild = 0;
          state.panelSelectingTime.priceInfant = 0;*/
        }
        else if (action.payload.selectedRateId !== undefined) {
          // const pricesFor = action.payload.prices!==undefined? action.payload.prices : state.panelSelectingTime.prices;
          state.panelSelectingTime.rate = state.panelSelectingTime.rates.find((r: IFrontendRate) => r.id === action.payload.selectedRateId) || null;
          /*const priceFor = state.panelSelectingTime.prices.find((p:IFrontendRateWithPrices) => p.rateId === action.payload.selectedRateId) || null
          state.panelSelectingTime.price = priceFor;

          state.panelSelectingTime.priceAdult = priceFor?.Price_ADULTS || 0;
          state.panelSelectingTime.priceChild = priceFor?.Price_CHILDREN || 0;
          state.panelSelectingTime.priceInfant = priceFor?.Price_INFANTS || 0;*/
        }
      }
      if (action.payload.prices !== undefined) {
        state.panelSelectingTime.prices = action.payload.prices;
      }

      if (action.payload.participantsAdults !== undefined) {
        state.panelSelectingTime.participants.adults = action.payload.participantsAdults;
      }
      if (action.payload.participantsChildren !== undefined) {
        state.panelSelectingTime.participants.children = action.payload.participantsChildren;
      }
      if (action.payload.participantsInfants !== undefined) {
        state.panelSelectingTime.participants.infants = action.payload.participantsInfants;
      }
      if (action.payload.participants !== undefined) {
        state.panelSelectingTime.participants = action.payload.participants;
      }

      if (action.payload.availableTimes !== undefined) {
        state.panelSelectingTime.availableTimes = action.payload.availableTimes;
      }

      if (action.payload.date !== undefined) {
        state.panelSelectingTime.date = action.payload.date;
      }

      if (action.payload.booking_id_for_editing !== undefined) {
        state.panelSelectingTime.booking_id_for_editing = action.payload.booking_id_for_editing;
      }

      if (action.payload.panelMobileOpened !== undefined) {
        state.panelSelectingTime.panelMobileOpened = action.payload.panelMobileOpened;
      }

      if (action.payload.selectedSlot !== undefined) {
        state.panelSelectingTime.selectedSlot = action.payload.selectedSlot;
      }


    },

    setAdultsCount: (state, action: { payload: number }) => {
      state.panelSelectingTime.participants.adults = action.payload;
    },
    setChildrenCount: (state, action: { payload: number }) => {
      state.panelSelectingTime.participants.children = action.payload;
    },
    setInfantsCount: (state, action: { payload: number }) => {
      state.panelSelectingTime.participants.infants = action.payload;
    },

    setBookingForReview: (state, action: { payload: IBooking | null }) => {
      state.bookingForReview = action.payload;
    },


    setUpcomingBookings: (state, action: { payload: IBooking[] }) => {
      state.upcommingBookings = action.payload;
    },
    replaceItemFromUpcomingBookings: (state, action: { payload: IBooking }) => {
      const index = state.upcommingBookings.findIndex(b => b.ref === action.payload.ref);
      if (index !== -1) {
        state.upcommingBookings[index] = action.payload;
      }
    }

  }
})

export const { setManageBookingPopup, setPanelSelectingTimeManage, setAdultsCount, setChildrenCount, setInfantsCount, setBookingForReview, setUpcomingBookings, replaceItemFromUpcomingBookings, setPaymentMethod } = bookingManageSlice.actions;
export default bookingManageSlice.reducer;