import { IBookingTimeActivitySlot } from "@/utils/interface-booking";
import { IBookingTypeDetails, EBookingTypeKind, IDBBookingDetails, IDBTour, IDBTourIncludeDetails } from "@/utils/interface-database"
import { createSlice } from "@reduxjs/toolkit"
import { fetchLivePrice } from "./bookingTunk";
import { IBokunBookingStartTime, IBokunCart } from "@/utils/interface-bokun";
import { IBooking, ICartFrontend, ICartListItemFrontend, IFrontendAvailabilitySlot, IFrontendRate, IFrontendRateWithPrices, ITourThumbnail } from "@/utils/interface-frontend";


export interface IPanelSelectingTime {
      date:string;
      rate: IFrontendRate | null;
      time: number;
      times: IBokunBookingStartTime[];
      // selectedDate: string;
      selectedTime: number | null;
      // option: EBookingTypeKind;
      bookingTypes: IBookingTypeDetails[];
      // selectedBookingType: IBookingTypeDetails | null;
      selectedType: EBookingTypeKind;
      rates: IFrontendRate[];
      selectedRateId: number | null;
      prices: IFrontendRateWithPrices[];
      participants: IBookingParticipants;
      availableTimes: IFrontendAvailabilitySlot[];
      booking_id_for_editing: string | null;

      panelMobileOpened: boolean;
    };
export interface IBookedOrderPrice {

  loading: boolean;

  /*fees: number;

  discountAmount: number;
  discountPercentage: number;
  priceWithDiscount: number;*/

  subtotal: number;
  taxes: number;
  total: number;
  totalDue: number;
  totalPaid: number;
}
export interface ISingleActivityPrice {
  loading: boolean;
  fees: number;
  adults: number;
  children: number;
  infants: number;

  subtotal: number;
  total: number;
  // total_discount: number;
  taxes: number;
  adult_x1_price: number;
  child_x1_price: number;
  infant_x1_price: number;

  discountAmount: number;
  discountPercentage: number;
  priceWithDiscount: number;
}

export interface IBookingParticipants {
  adults: number;
  children: number;
  infants: number;
}

export interface ISearchFilters {
  availability: string;
  category: string;
  price_range: string;
  duration: string;
  city: string;
  labeldDate?: string;
  date: string | null;
  selectedDates?: string[];
  participantsCount: IBookingParticipants;
  timeSlot?: string | number;
}

export interface ICartBooking{
  cart_session_id: string;
  cart_session_id_single_product_check_price: string;
  cartDetails: IBokunCart | null; // bokun cart details
  details: ICartFrontend | null; // frontend cart details
}


export enum EBookingSorting {
  RECOMMENDED = 'rec',
  RATING_DESCENDING = 'rating-descending',
  PRICE_ASCENDING = 'price-ascending',
  PRICE_DESCENDING = 'price-descending',
  NEWEST = 'newest'
}

interface IBookingSlice {

  tour: IDBTourIncludeDetails | null,

  search_activities: {
    open: boolean;
    filters: ISearchFilters;
    filters_additional: {
      opened: boolean,
      fitlers: any,
      tours: ITourThumbnail[]
    },
    sorting: EBookingSorting
  },

  filters: ISearchFilters;

  activeTimeSlot: IBookingTimeActivitySlot | null;

  price_booking: IBookedOrderPrice;
  price_active_product: ISingleActivityPrice;

  booked_product: IDBBookingDetails | null;


  cart: ICartBooking,

  voucher: {
    showPopup: boolean;
    showSheet: boolean;
    booking: IBooking | null;
    tour: ITourThumbnail | null;
  },

  /**
   * This we use only for managing new bookings, 
   * for managing existing bookings we have another slice
   */
  manageBooking: {

    showSheet: boolean;
    booking: IBooking | null;
    tour: ITourThumbnail | null;
    // showCancelScreen: boolean;
    cancelling: boolean;
    errorMessage: string;
    // view: "main" | "cancel" | "move";
    saved: "cancelled" | "moved" | "party" | "error-cancelling" | null;
    cancelled_bookings_ids: string[];

    panelSelectingTime:IPanelSelectingTime;
    // panelSelectingTimeManage:IPanelSelectingTime;

    popupAfterAddingActivityToCart: {
      open: boolean;
      cart: ICartFrontend | null;
      pair: ITourThumbnail | null;
      lastItem: ICartListItemFrontend | null;
    }

  }

}



export const initialState: IBookingSlice = {

  tour: null,

  booked_product: null,

  // whenToPay: "payment-type-pay-now",
  // payWith: "debit-credit-card",
  // payWith: "apple-google-pay",
  // cardHolderName: "",

  search_activities: {
    open: false,
    filters: {
      availability: "",
      category: "",
      price_range: "",
      duration: "",
      city: "Florence",
      selectedDates: [],
      labeldDate: "Any date",
      date: null,
      participantsCount: {
        adults: 2,
        children: 0,
        infants: 0
      },
      timeSlot: ""
    },
    filters_additional: {
      opened: false,
      fitlers: {},
      tours:[]
    },
    sorting: EBookingSorting.RECOMMENDED
  },

  // filters
  filters: {
    // selectedTour: null,
    city: "",
    selectedDates: [],
    participantsCount: {
      adults: 0,
      children: 0,
      infants: 0
    },

    availability: "",
    category: "",
    price_range: "",
    duration: "",

    timeSlot: "",
    date: null
  },

  activeTimeSlot: null,

  price_booking: {
    loading: false,
    // fees: 0,
    /*adults: 0,
    children: 0,
    infants: 0,*/

    subtotal: 0,
    total: 0,
    // total_discount: 0,
    taxes: 0,
    /*adult_x1_price: 0,
    child_x1_price: 0,
    infant_x1_price: 0,*/

    /*discountAmount: 0,
    discountPercentage: 0,
    priceWithDiscount: 0,*/

    totalDue: 0,
    totalPaid: 0
  },

  price_active_product: {
    loading: false,
    fees: 0,
    adults: 0,
    children: 0,
    infants: 0,
    subtotal: 0,
    total: 0,
    // total_discount: 0,
    taxes: 0,
    adult_x1_price: 0,
    child_x1_price: 0,
    infant_x1_price: 0,

    discountAmount: 0,
    discountPercentage: 0,
    priceWithDiscount: 0,
  },

  cart: {
    cart_session_id: "",
    cart_session_id_single_product_check_price: "",
    cartDetails: null,
    details: null
  },

  voucher: {
    showPopup: false,
    showSheet: false,
    booking: null,
    tour: null
  },

  manageBooking: {
    showSheet: false,
    booking: null,
    tour: null,
    // showCancelScreen: false,
    cancelling: false,
    errorMessage: "",
    // view: "main",
    saved: null,
    cancelled_bookings_ids: [],

    panelSelectingTime: {
      date: "",
      rate: null,
      time: 0,
      // option: EBookingTypeKind.DEFAULT,
      times: [],
      // selectedDate: "",
      selectedTime: null, // example: "14:00"
      bookingTypes: [],
      // selectedBookingType: null;
      selectedType: EBookingTypeKind.DEFAULT,
      rates: [],
      selectedRateId: null,
      prices: [],
      availableTimes:[],
      /*price: null,
      priceAdult: 0,
      priceChild: 0,
      priceInfant: 0,*/
      participants:{
        adults: 2,
        children: 0,
        infants: 0
      },
      booking_id_for_editing: null,
      panelMobileOpened: false
    },

    /*panelSelectingTimeManage: {
      date: "",
      rate: null,
      time: 0,
      // option: EBookingTypeKind.DEFAULT,
      times: [],
      // selectedDate: "",
      selectedTime: null, // example: "14:00"
      bookingTypes: [],
      selectedType: EBookingTypeKind.DEFAULT,
      rates: [],
      selectedRateId: null,
      prices: [],
      availableTimes:[],
      
      participants:{
        adults: 2,
        children: 0,
        infants: 0
      },
      booking_id_for_editing: null,
      panelMobileOpened: false
    },*/

    popupAfterAddingActivityToCart: {
      open: false,
      cart: null,
      pair: null,
      lastItem: null
    }

  }

}

export const bookingSlice = createSlice({
  name: "booking",
  initialState,
  reducers: {

    setInitialHydratingData: (state, action: {
      payload: {
        tour: IDBTourIncludeDetails | null;
        activeTimeSlot: IBookingTimeActivitySlot | null;
        price: ISingleActivityPrice;
        participants: IBookingParticipants;
        booking: IDBBookingDetails | null;
      }
    }) => {
      state.tour = action.payload.tour;
      state.activeTimeSlot = action.payload.activeTimeSlot;
      state.price_active_product = action.payload.price;
      state.filters.participantsCount = action.payload.participants;
      state.booked_product = action.payload.booking;
    },

    // paymet start
    /*setWhenToPay: (state, action) => {
      state.whenToPay = action.payload
    },
    setPayWith: (state, action) => {
      state.payWith = action.payload
    },
    setCardHolderName: (state, action) => {
      state.cardHolderName = action.payload
    },*/
    // payment end


    // filters start
    /*setPartialFilter: (state, action) => {
      state.filters = {
        ...state.filters,
        ...action.payload
      }
    },*/
    setFilters: (state, action) => {
      state.filters = action.payload
    },
    /*setFilterSelectedTour: (state, action) => {
      state.filters.selectedTour = action.payload
    },*/
    setFilterSelectedDates: (state, action) => {
      state.filters.selectedDates = action.payload
    },
    setFilterParticipantsCount: (state, action) => {
      state.filters.participantsCount = action.payload
    },
    setFilterParticipantCountAdults: (state, action) => {
      state.filters.participantsCount.adults = action.payload
    },
    setFilterParticipantCountChildren: (state, action) => {
      state.filters.participantsCount.children = action.payload
    },

    setFilterAvailability: (state, action) => {
      state.filters.availability = action.payload
    },
    setFilterCategory: (state, action) => {
      state.filters.category = action.payload
    },
    setFilterPriceRange: (state, action) => {
      state.filters.price_range = action.payload
    },
    setFilterDuration: (state, action) => {
      state.filters.duration = action.payload
    },
    setFilterCity: (state, action) => {
      state.filters.city = action.payload
    },
    // filters end

    // active time slot start
    setTour: (state, action) => {
      state.tour = action.payload
    },
    setBooking: (state, action) => {
      state.booked_product = action.payload
    },
    setActiveTimeSlot: (state, action) => {
      state.activeTimeSlot = action.payload
    },
    setActiveTimeSlotAndTour: (state, action: {
      payload: {
        activeTimeSlot: IBookingTimeActivitySlot | null,
        tour: IDBTourIncludeDetails | null,
        filters: ISearchFilters
      }
    }) => {
      state.activeTimeSlot = action.payload.activeTimeSlot;
      state.tour = action.payload.tour;
      state.filters = action.payload.filters;
    },
    // active time slot end




    // Resetting slice
    doResetOfTheSlice: (state) => {
      state.tour = initialState.tour;
      // state.whenToPay = initialState.whenToPay;
      // state.payWith = initialState.payWith;
      state.filters = initialState.filters;
      state.activeTimeSlot = initialState.activeTimeSlot;
      state.price_active_product = initialState.price_active_product;
    },

    setPriceLoading: (state, action: { payload: boolean }) => {
      state.price_active_product.loading = action.payload
    },

    setPrice: (state, action: { payload: ISingleActivityPrice }) => {
      state.price_active_product = action.payload
    },

    setCartDetails: (state, action: {
      payload: {
        cart: IBokunCart | null
      }
    }) => {
      state.cart.cartDetails = action.payload.cart
    },

    setCartDetailsFrontend: (state, action: {
      payload: {
        details: ICartFrontend | null
      }
    }) => {
      state.cart.details = action.payload.details
    },

    setSearchActivitiesOpen: (state, action) => {
      state.search_activities.open = action.payload;
    },

    setSearchParticipants: (state, action: { payload: IBookingParticipants }) => {
      state.search_activities.filters.participantsCount = action.payload;
    },
    setSearchDateAndDateLabel: (state, action: { payload: { date: string | null, labeldDate: string } }) => {
      state.search_activities.filters.date = action.payload.date;
      state.search_activities.filters.labeldDate = action.payload.labeldDate;
    },
    setSearchCity: (state, action: { payload: string }) => {
      state.search_activities.filters.city = action.payload;
    },

    setSearchAdditionalFiltersOpened: (state, action: { payload: boolean }) => {
      state.search_activities.filters_additional.opened = action.payload;
    },

    setSearchAdditionalFilters: (
      state,
      action: { payload: string }
    ) => {
      const key = action.payload;
      const filters = state.search_activities.filters_additional.fitlers;

      if (Object.prototype.hasOwnProperty.call(filters, key)) {
        delete filters[key];
      } else {
        filters[key] = true;
      }
    },
    clearAdditionalFilters: (state) => {
      state.search_activities.filters_additional.fitlers = {};
    },

    setLoadedToursForAdditionalFilters: (state, action: { payload: ITourThumbnail[] }) => {
      state.search_activities.filters_additional.tours = action.payload;
    },


    // Voucher reducers
    setVoucherPopup: (state, action: {
      payload: {
        showPopup?: boolean;
        showSheet?: boolean;
        booking?: IBooking | null;
        tour?: ITourThumbnail | null;
      }
    }) => {
      if (action.payload.showPopup !== undefined) {
        state.voucher.showPopup = action.payload.showPopup;
      }
      if (action.payload.showSheet !== undefined) {
        state.voucher.showSheet = action.payload.showSheet;
      }
      if (action.payload.booking !== undefined) {
        state.voucher.booking = action.payload.booking;
      }
      if (action.payload.tour !== undefined) {
        state.voucher.tour = action.payload.tour;
      }
    },

    // Manage booking reducers
    /*setManageBookingPopup: (state, action: {
      payload: {
        showSheet?: boolean;
        booking?: IBooking | null;
        tour?: ITourThumbnail | null;
        // showCancelScreen?: boolean;
        cancelling?: boolean;
        errorMessage?: string;
        view?: "main" | "cancel" | "move";
        saved?: "cancelled" | "moved" | "party" | "error-cancelling" | null;
        add_cancelled_bookings_id?: string;
      }
    }) => {
      if (action.payload.showSheet !== undefined) {
        state.manageBooking.showSheet = action.payload.showSheet;
      }
      if (action.payload.booking !== undefined) {
        state.manageBooking.booking = action.payload.booking;
      }
      if (action.payload.tour !== undefined) {
        state.manageBooking.tour = action.payload.tour;
      }
     
      if (action.payload.cancelling !== undefined) {
        state.manageBooking.cancelling = action.payload.cancelling;
      }
      if (action.payload.errorMessage !== undefined) {
        state.manageBooking.errorMessage = action.payload.errorMessage;
      }
      if (action.payload.view !== undefined) {
        state.manageBooking.view = action.payload.view;
      }
      if (action.payload.saved !== undefined) {
        state.manageBooking.saved = action.payload.saved;
      }
      if (action.payload.add_cancelled_bookings_id !== undefined) {
        state.manageBooking.cancelled_bookings_ids.push(action.payload.add_cancelled_bookings_id);
      }
    },*/

    setPanelSelectingTime: (state, action: {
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
      }
    }) => {

      // console.log not working in redux slice
      // console.log("action.payload:::", action.payload);

      if (action.payload.times !== undefined) {
        state.manageBooking.panelSelectingTime.times = action.payload.times;
      }
      /*if (action.payload.selectedDate !== undefined) {
        state.manageBooking.panelSelectingTime.selectedDate = action.payload.selectedDate;
      }*/
      if (action.payload.selectedTime !== undefined) {
        state.manageBooking.panelSelectingTime.selectedTime = action.payload.selectedTime;
      }
      if (action.payload.bookingTypes !== undefined) {
        state.manageBooking.panelSelectingTime.bookingTypes = action.payload.bookingTypes;
      }
      if (action.payload.selectedType !== undefined) {
        state.manageBooking.panelSelectingTime.selectedType = action.payload.selectedType;
        /*const bookingType = state.manageBooking.panelSelectingTime.bookingTypes.find(t=>t.id === action.payload.selectedType);
        if(bookingType){
          state.manageBooking.panelSelectingTime.selectedBookingType = bookingType;
        }
        else if(action.payload.bookingTypes?.length>0){

        }*/
          
      }
      if (action.payload.rates !== undefined) {
        state.manageBooking.panelSelectingTime.rates = action.payload.rates;
      }
      if (action.payload.selectedRateId !== undefined) {
        // console.log("action.payload.selectedRateId:::::", action.payload.selectedRateId);
        state.manageBooking.panelSelectingTime.selectedRateId = action.payload.selectedRateId;
        if(action.payload.selectedRateId===null){
          state.manageBooking.panelSelectingTime.rate = null;
          /*state.manageBooking.panelSelectingTime.price = null;
          state.manageBooking.panelSelectingTime.priceAdult = 0;
          state.manageBooking.panelSelectingTime.priceChild = 0;
          state.manageBooking.panelSelectingTime.priceInfant = 0;*/
        }
        else if(action.payload.selectedRateId!==undefined){
          // const pricesFor = action.payload.prices!==undefined? action.payload.prices : state.manageBooking.panelSelectingTime.prices;
          state.manageBooking.panelSelectingTime.rate = state.manageBooking.panelSelectingTime.rates.find((r:IFrontendRate) => r.id === action.payload.selectedRateId) || null;
          /*const priceFor = state.manageBooking.panelSelectingTime.prices.find((p:IFrontendRateWithPrices) => p.rateId === action.payload.selectedRateId) || null
          state.manageBooking.panelSelectingTime.price = priceFor;

          state.manageBooking.panelSelectingTime.priceAdult = priceFor?.Price_ADULTS || 0;
          state.manageBooking.panelSelectingTime.priceChild = priceFor?.Price_CHILDREN || 0;
          state.manageBooking.panelSelectingTime.priceInfant = priceFor?.Price_INFANTS || 0;*/
        }
      }
      if (action.payload.prices !== undefined) {
        state.manageBooking.panelSelectingTime.prices = action.payload.prices;
      }

      if (action.payload.participantsAdults !== undefined) {
        state.manageBooking.panelSelectingTime.participants.adults = action.payload.participantsAdults;
      }
      if (action.payload.participantsChildren !== undefined) {
        state.manageBooking.panelSelectingTime.participants.children = action.payload.participantsChildren;
      }
      if (action.payload.participantsInfants !== undefined) {
        state.manageBooking.panelSelectingTime.participants.infants = action.payload.participantsInfants;
      }
      if (action.payload.participants !== undefined) {
        state.manageBooking.panelSelectingTime.participants = action.payload.participants;
      }

      if (action.payload.availableTimes !== undefined) {
        state.manageBooking.panelSelectingTime.availableTimes = action.payload.availableTimes;
      }

      if (action.payload.date !== undefined) {
        state.manageBooking.panelSelectingTime.date = action.payload.date;
      }

      if (action.payload.booking_id_for_editing !== undefined) {
        state.manageBooking.panelSelectingTime.booking_id_for_editing = action.payload.booking_id_for_editing;
      }
      
      if (action.payload.panelMobileOpened !== undefined) {
        state.manageBooking.panelSelectingTime.panelMobileOpened = action.payload.panelMobileOpened;
      }


    },

    setPopupAfterAddingActivityToCart: (state, action: {
      payload: {
        open?: boolean;
        cart?: ICartFrontend | null;
        pair?: ITourThumbnail | null;
        lastItem?: ICartListItemFrontend | null;
      }
    }) => {
      if (action.payload.open !== undefined) {
        state.manageBooking.popupAfterAddingActivityToCart.open = action.payload.open;
      }
      if (action.payload.cart !== undefined) {
        state.manageBooking.popupAfterAddingActivityToCart.cart = action.payload.cart;
      }
      if (action.payload.pair !== undefined) {
        state.manageBooking.popupAfterAddingActivityToCart.pair = action.payload.pair;
      }
      if (action.payload.lastItem !== undefined) {
        state.manageBooking.popupAfterAddingActivityToCart.lastItem = action.payload.lastItem;
      }
    },


    setBookingSorting: (state, action: { payload: EBookingSorting }) => {
      state.search_activities.sorting = action.payload;
    },

  },


  extraReducers: (builder) => {
    builder
      .addCase(fetchLivePrice.pending, (state) => {
        state.price_active_product.loading = true;
      })
      .addCase(fetchLivePrice.fulfilled, (state, action) => {
        state.price_active_product.loading = false;
        state.price_active_product = action.payload;
      })
      .addCase(fetchLivePrice.rejected, (state, action) => {
        state.price_active_product.loading = false;
        // state.price = initialState.price;
      })
  }
})

export const {
  setInitialHydratingData,

  /*setPayWith,
  setWhenToPay,
  setCardHolderName,*/

  // filters start
  setFilters,
  // setFilterSelectedTour,
  setFilterSelectedDates,
  setFilterParticipantsCount,
  setFilterParticipantCountAdults,
  setFilterParticipantCountChildren,
  setFilterAvailability,
  setFilterCategory,
  setFilterPriceRange,
  setFilterDuration,
  setFilterCity,
  // filters end

  // active time slot start
  setActiveTimeSlot,
  setActiveTimeSlotAndTour,
  setTour,
  setBooking,
  // active time slot end

  // Resetting slice
  doResetOfTheSlice,
  setPriceLoading,
  setPrice,


  // cart
  setCartDetails,
  setCartDetailsFrontend,

  // search activities
  setSearchActivitiesOpen,
  setSearchParticipants,
  setSearchDateAndDateLabel,
  setSearchCity,

  // additional filters
  setSearchAdditionalFiltersOpened,
  setSearchAdditionalFilters,
  setLoadedToursForAdditionalFilters,
  clearAdditionalFilters,
  setBookingSorting,

  // voucher
  setVoucherPopup,

  // manage
  // setManageBookingPopup,
  setPanelSelectingTime,
  setPopupAfterAddingActivityToCart

} = bookingSlice.actions;
