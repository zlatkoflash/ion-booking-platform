

interface IControlSlice {
  mobileMenuIsOpened: boolean;
  modalFiltersShow: boolean;
  tourMobileSectionActive: string;
  showModalForEarlyPayment: {
    show: boolean;
    booking: IDBBookingDetails | null
  };
  globalToaster: {
    show: boolean;
    message: string;
    title: string;
    type: "info" | "success" | "warning" | "danger";
  },

  rate:{
    rates:ICurrencyRateItem[],
    selectedRate:ICurrencyRateItem
  }
}

const initialState: IControlSlice = {
  mobileMenuIsOpened: false,
  modalFiltersShow: false,
  tourMobileSectionActive: "",
  showModalForEarlyPayment: {
    show: false,
    booking: null
  },
  globalToaster: {
    show: false,
    message: "",
    title: "",
    type: "info"
  },

  rate:{
    rates:[],
    selectedRate:{
      date:"-",
      base:ECurrency.EUR,
      quote:ECurrency.EUR,
      rate:1.0
    }
  }
}

import { ECurrency, IDBBookingDetails } from "@/utils/interface-database";
import { ICurrencyRateItem } from "@/utils/interface-frontend";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export const controlsSlice = createSlice({
  name: "controls",
  initialState,
  reducers: {
    setMobileMenuIsOpened(state, action: PayloadAction<boolean>) {
      state.mobileMenuIsOpened = action.payload;
    },
    setModalFiltersShow(state, action: PayloadAction<boolean>) {
      state.modalFiltersShow = action.payload;
    },
    setTourMobileSectionActive(state, action: PayloadAction<string>) {
      state.tourMobileSectionActive = action.payload;
    },
    setShowModalForEarlyPayment(state, action: PayloadAction<{ show: boolean, booking: IDBBookingDetails | null }>) {
      state.showModalForEarlyPayment = action.payload;
    },
    setGlobalToaster(state, action: PayloadAction<{ show: boolean, message: string, title: string, type: "info" | "success" | "warning" | "danger" }>) {
      state.globalToaster = action.payload;
    },


    // rates reducers
    setRates(state, action: PayloadAction<ICurrencyRateItem[]>) {
      state.rate.rates = action.payload;
    },
    setSelectedRate(state, action: PayloadAction<ECurrency>) {
      const rate = state.rate.rates.find(r=>r.quote===action.payload);
      if(rate){
        state.rate.selectedRate = rate;
      }
      else{
        state.rate.selectedRate = initialState.rate.selectedRate;
      }
      // state.rate.selectedRate = action.payload;
    }


  },
});

export default controlsSlice.reducer;
export const { setMobileMenuIsOpened, setModalFiltersShow, setTourMobileSectionActive, setShowModalForEarlyPayment, setGlobalToaster, setRates, setSelectedRate } = controlsSlice.actions;