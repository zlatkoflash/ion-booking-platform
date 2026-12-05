"use client";

import { setAuthState, setBrowserUserId, setUserDB } from "@/redux/auth/authSlice";
import { initialState, IUserStatsSlice, setStats } from "@/redux/auth/userStatsSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { getApiData } from "@/utils/api";
import { getOrGenerateGuestId } from "@/utils/guest";
import { ISupabaseUser } from "@/utils/interface-auth";
import { IDBUser } from "@/utils/interface-database";
import { createClient } from "@/utils/supabaseClient";
import { getLoggedUser, getLoggedUserDB } from "@/utils/supabaseServer";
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

  // console.log("initialStats:::", initialStats);

  const asyncLoadData = async () => {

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
    /*const [
      // userDB, 
      userAuth
    ] = await Promise.all([
      // getLoggedUserDB(),
      getLoggedUser(),
    ]);*/

    dispatch(setStats(userStats.stats));
    dispatch(setAuthState(userAuth));
    // dispatch(setUserDB(userDB));

  }

  useLayoutEffect(() => {
    asyncLoadData();
    console.log("useEffect:::: auth.user, cart.cart_session_id, auth.userDB", auth.user, cart.cart_session_id, auth.userDB);
  }, [
    // auth.user, cart.cart_session_id, auth.userDB
    dispatch
  ]);

  // 1. Synchronous initialization (No flicker)
  useLayoutEffect(() => {

    // dispatch(setAuthState(initialUser)); // this is happening from layout.tsx
    dispatch(setBrowserUserId(getOrGenerateGuestId()));
    /*dispatch(setStats(initialStats));
    dispatch(setUserDB(initialUserDB));*/

    console.log("AuthInitializer useLayoutEffect completed");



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

      // const loggedUserDB: IDBUser | null = await getLoggedUserDB();
      // dispatch(setUserDB(loggedUserDB));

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

  return <>{children}</>;
}