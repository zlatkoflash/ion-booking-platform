import { IBookingTimeActivitySlot } from "@/utils/interface-booking";
import { IDBTourIncludeDetails } from "@/utils/interface-database";
import { RootState } from "../store";
import { IFrontendRateWithPrices, ITourThumbnail } from "@/utils/interface-frontend";
import { createSelector } from "@reduxjs/toolkit";

// ⚡️ Shared helper that processes both Slot rules and Database Tour configurations
// will load the data from server or from api
export const calculateSlotData = (
  state: any,
  slot: IBookingTimeActivitySlot | null,
  tour: IDBTourIncludeDetails | null
) => {
  if (slot) {
    /*// 1. Core Bokun API data extraction
    state.activeRateId = slot.defaultRateId;

    const activeRateConfig = slot.rates.find((rate: any) => rate.id === slot.defaultRateId);
    state.activePricingCategoryIds = activeRateConfig ? activeRateConfig.pricingCategoryIds : [];

    const activePrices = slot.pricesByRate.find((p: any) => p.activityRateId === slot.defaultRateId);
    if (activePrices) {
      state.activePricesByCategory = activePrices.pricePerCategoryUnit.reduce((acc: any, currentUnit: any) => {
        acc[currentUnit.id] = {
          amount: currentUnit.amount.amount,
          currency: currentUnit.amount.currency
        };
        return acc;
      }, {});
    }

    // 2. Cross-reference processing using the 'tour' configuration from database
    if (tour) {
      // Example: Cross-reference ticket category labels from your database 
      // with Bokun's raw category IDs to make building ticket forms easier.
      // e.g., if (tour.ticketTypes) { ... map labels to state ... }
    }*/
  } else {
    /*// Clean up all dynamic states when slot is wiped
    state.activeRateId = null;
    state.activePricingCategoryIds = [];
    state.activePricesByCategory = {};*/
  }
};
// 1. Input selectors (only subscribe to rate and prices, ignoring participant counter clicks)
const selectRate = (state: RootState) => state.booking.manageBooking.panelSelectingTime.rate;
const selectPrices = (state: RootState) => state.booking.manageBooking.panelSelectingTime.prices;

// 2. Memoized output selector
export const getPrice = createSelector(
  [selectRate, selectPrices],
  (rate, prices): {
    price_adults: number;
    price_children: number;
    price_infants: number;
    price: IFrontendRateWithPrices | null;
  } => {
    if (rate === null) {
      return { price_adults: 0, price_children: 0, price_infants: 0, price: null };
    }

    const priceFor = prices.find((p: IFrontendRateWithPrices) => p.rateId === rate.id);

    if (priceFor) {
      return {
        price_adults: priceFor.Price_ADULTS,
        price_children: priceFor.Price_CHILDREN,
        price_infants: priceFor.Price_INFANTS,
        price: priceFor,
      };
    }

    return { price_adults: 0, price_children: 0, price_infants: 0, price: null };
  }
);


    
export const FilteredToursByAdditionalFilters = (active:{[key:string]:boolean}, tours:ITourThumbnail[]):ITourThumbnail[]=>{
  const filteredTours = tours.filter((tour: ITourThumbnail) => {
    
    if(active['top'] && tour.rating.score < 4.8) {
      return false;
    }
    if(active['cancel'] && tour.free_cancellation!==true) {
      return false;
    }
    if(active['skip'] && tour.reserved_entry!==true) {
      return false;
    }
    if(active['small'] && tour.small_group!==true) {
      return false;
    }
    if(active['vip'] && tour.vip_group!==true) {
      return false;
    }
    if(active['private'] && tour.private_group!==true) {
      return false;
    }
    return true;
    // return filterChecked;
  });
  return filteredTours;
}