

import { ITourThumbnail } from "@/utils/interface-frontend";
import { createSlice } from "@reduxjs/toolkit";

interface ITourSlice {

  // galleryOpened: boolean,
  lightBox: {
    i: number
  } | null

}

const initialState: ITourSlice = {
  // galleryOpened: false,
  lightBox: null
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
  },
});

export const { setLightbox, resetTour } = tourSlice.actions;

export default tourSlice.reducer;