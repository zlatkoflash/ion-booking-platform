import { ISupabaseUser } from "@/utils/interface-auth";
import { IDBUser, IPaymentMethodRecord } from "@/utils/interface-database";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { User } from "@supabase/supabase-js";

interface IAuthSlice {
  browser_user_id: string | null;
  user: ISupabaseUser | null;
  userDB: IDBUser | null;
  loading: boolean;
  error: string | null;

  modalAuth: {
    show: boolean;
    contentType: "login" | "signup" | "forgot-password" | "";
  },

  modalEdit: {
    show: boolean;
    contentType: "profile" | "password" | "";
    savingDetails: boolean;
  };

  payment_method: IPaymentMethodRecord | null;
  // modalAuth: 
}

const initialState: IAuthSlice = {
  browser_user_id: null,
  user: null,
  userDB: null,
  loading: true, // true by default so your UI shows a spinner while checking the initial session
  error: null,
  modalAuth: {
    // show: false,
    show: false,
    contentType: "login",
  },

  modalEdit: {
    show: false,
    contentType: "",
    savingDetails: false
  },
  payment_method: null
};

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    // Syncs Supabase state to Redux
    setAuthState: (state, action: PayloadAction<ISupabaseUser | null>) => {
      state.user = action.payload;
      state.loading = false;
      state.error = null;
    },

    setUserDB: (state, action: PayloadAction<IDBUser | null>) => {
      state.userDB = action.payload;
    },

    // Allows you to set an auth error manually if a login attempt fails
    setAuthError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.loading = false;
    },
    // Set loading explicitly during manual transitions
    setAuthLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setShowModalAuth: (state, action: PayloadAction<{ show: boolean, contentType: "login" | "signup" | "forgot-password" | "" }>) => {
      state.modalAuth.show = action.payload.show;
      state.modalAuth.contentType = action.payload.contentType;
    },

    setBrowserUserId: (state, action: PayloadAction<string>) => {
      state.browser_user_id = action.payload;
    },


    setShowModalEdit: (state, action: PayloadAction<{ show?: boolean, contentType?: "profile" | "password" | "", savingDetails?: boolean }>) => {
      if (action.payload.show !== undefined) {
        state.modalEdit.show = action.payload.show;
      }
      if (action.payload.contentType !== undefined) {
        state.modalEdit.contentType = action.payload.contentType;
      }
      if (action.payload.savingDetails !== undefined) {
        state.modalEdit.savingDetails = action.payload.savingDetails;
      }
    },
    setPaymentMethod: (state, action: PayloadAction<IPaymentMethodRecord | null>) => {
      state.payment_method = action.payload;
    }




  },
});

export const { setAuthState, setAuthError, setAuthLoading, setShowModalAuth, setBrowserUserId, setUserDB, setShowModalEdit, setPaymentMethod } = authSlice.actions;
export default authSlice.reducer;