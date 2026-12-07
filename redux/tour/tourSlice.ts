

import { ITourThumbnail } from "@/utils/interface-frontend";
import { createSlice } from "@reduxjs/toolkit";

interface ITourSlice {

  tour: ITourThumbnail | null;
  tourByUser: ITourThumbnail | null;
  // haveHeart: boolean;
  // galleryOpened: boolean,
  lightBox: {
    i: number
  } | null

}

const initialState: ITourSlice = {
  // galleryOpened: false,
  lightBox: null,
  tour: null,
  tourByUser: null
}

export const tourSlice = createSlice({
  name: 'tour',
  initialState,
  reducers: {
    /*setGalleryOpened: (state, action) => {
      state.galleryOpened = action.payload;
    },*/
    resetTour: () => {
      // state = initialState;
      return initialState;
    },
    setLightbox: (state, action:{payload: {i: number} | null}) => {
      state.lightBox = action.payload;
    },

    setTour: (state, action:{payload: ITourThumbnail | null}) => {
      state.tour = action.payload;
    },

    setTourByUser: (state, action:{payload: ITourThumbnail | null}) => {
      state.tourByUser = action.payload;
    },
  },
});

export const { setLightbox, resetTour, setTour, setTourByUser } = tourSlice.actions;

export default tourSlice.reducer;