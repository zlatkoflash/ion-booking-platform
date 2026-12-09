"use client";

import { setAuthState, setBrowserUserId, setUserDB } from "@/redux/auth/authSlice";
import { initialState, IUserStatsSlice, setStats } from "@/redux/auth/userStatsSlice";
import { setSelectedRate } from "@/redux/controls/controlsSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { getApiData } from "@/utils/api";
import { getOrGenerateGuestId } from "@/utils/guest";
import { ISupabaseUser } from "@/utils/interface-auth";
import { ECurrency, IDBUser } from "@/utils/interface-database";
import { createClient } from "@/utils/supabaseClient";
import { getLoggedUser, getLoggedUserDB, isUserLoggedIn } from "@/utils/supabaseServer";
import { useEffect, useLayoutEffect } from "react";

export default function ClientInitializer(
  { children, 
    // initialUser, 
    // initialUserDB, initialStats 
  }:
    {
      children: React.ReactNode,
      // initialUser: ISupabaseUser | null,
      // initialUserDB: IDBUser | null,
      // initialStats: IUserStatsSlice
    }) {
  const dispatch = useAppDispatch();
  const supabase = createClient();
  // const authState = useAppSelector(state => state.auth);
  const auth = useAppSelector(state => state.auth);
  const cart = useAppSelector(state => state.booking.cart);
  const userDB = useAppSelector((state) => state.auth.userDB);

  // console.log("initialStats:::", initialStats);

  const asyncLoadData = async () => {

    const IamLoggedIn = await isUserLoggedIn();

    if(IamLoggedIn!==true)return;

    const userAuth = await getLoggedUser();

    const userStats = await getApiData<{
      ok: boolean;
      message: string;
      stats: IUserStatsSlice;
    }>(
      "/booking-public/get-user-stats",
      "POST",
      {
        cartSession: cart.cart_session_id
      },
      userAuth === null ? "not-authorize" : "authorize",
      "application/json"
    );
    

    dispatch(setStats(userStats.stats));
    /*dispatch(setAuthState(userAuth));

    const userDB = await getLoggedUserDB();
    // console.log("userDB:::::::", userDB);
    dispatch(setUserDB(userDB));

    if(userDB!==null && userDB.currency!==null){
      dispatch(setSelectedRate(userDB.currency));
    }*/

  }

  useLayoutEffect(() => {
    asyncLoadData();
    // console.log("useEffect:::: auth.user, cart.cart_session_id, auth.userDB", auth.user, cart.cart_session_id, auth.userDB);
  }, [
    // auth.user, cart.cart_session_id, auth.userDB
    dispatch
  ]);

  // 1. Synchronous initialization (No flicker)
  useLayoutEffect(() => {

    // dispatch(setAuthState(initialUser)); // this is happening from layout.tsx
    dispatch(setBrowserUserId(getOrGenerateGuestId()));
   



  }, [
    dispatch, 
    auth.userDB,
    auth.user,
    // initialUser, 
    // initialStats, initialUserDB
  ]);

  /*useEffect(() => {
    console.log("Use effect:::: initialStats::: ", initialStats);
    dispatch(setStats(initialStats));
  }, [
    dispatch, initialStats, authState.user
  ])*/

  useEffect(() => {

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {


      let userFor = null;
      if (session !== null && session.user !== null) {
        userFor = session?.user as ISupabaseUser;
      }
      else {
        // dispatch(setUserDB(null))
      }
      // dispatch(setAuthState(session?.user ?? null));
      dispatch(setAuthState(userFor));

      const loggedUserDB: IDBUser | null = await getLoggedUserDB();
      dispatch(setUserDB(loggedUserDB));

      /*if (userFor === null) {
        // set initial stats for the user
        dispatch(setStats(initialState))
      }*/


      // console.log("Updating user auth state::::>>>>>");

    });


    console.log("AuthInitializer onAuthStateChange effect completed");

    // Clean up subscription on unmount
    return () => {
      subscription.unsubscribe();
    };
  }, [dispatch, supabase]);

  
  useEffect(() => {
    console.log("userDB::::::", userDB);
    if(userDB!==null && userDB.currency.toString() !== "" && userDB.currency!==null){
      dispatch(setSelectedRate(userDB.currency));
    }
  }, [userDB]);
  
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedCurrency = localStorage.getItem("currency");
      if (savedCurrency && !userDB) {
        dispatch(setSelectedRate(savedCurrency as ECurrency));
      }
    }
  }, []);

  return <>{children}</>;
}