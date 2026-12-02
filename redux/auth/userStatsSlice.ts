import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface IUserStatsSlice {
  cartCount: number;
  wishListCount: number;
  reservedToursCount: number;
  bookedToursCount: number;
}

export const initialState: IUserStatsSlice = {
  cartCount: 0,
  wishListCount: 0,
  reservedToursCount: 0,
  bookedToursCount: 0,
}


export const userStatsSlice = createSlice({
  name: "userStats",
  initialState,
  reducers: {
    setCartCount: (state, action: PayloadAction<number>) => {
      state.cartCount = action.payload;
    },
    setWishListCount: (state, action: PayloadAction<number>) => {
      state.wishListCount = action.payload;
    },
    setReservedToursCount: (state, action: PayloadAction<number>) => {
      state.reservedToursCount = action.payload;
    },
    setBookedToursCount: (state, action: PayloadAction<number>) => {
      state.bookedToursCount = action.payload;
    },

    setStats: (state, action: PayloadAction<IUserStatsSlice>) => {
      return action.payload; // <--- Return the payload directly
    }
  }
});

export const { setCartCount, setWishListCount, setReservedToursCount, setBookedToursCount, setStats } = userStatsSlice.actions;
export default userStatsSlice.reducer;