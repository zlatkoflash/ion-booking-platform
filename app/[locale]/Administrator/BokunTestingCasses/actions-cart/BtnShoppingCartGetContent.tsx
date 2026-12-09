"use client";

import { Button } from "@/components-tailwind/shared";
import ButtonDefault from "@/components/buttons/ButtonDefault";
import { useAppSelector } from "@/redux/hooks";
import { getApiData } from "@/utils/api";
import { AddActivityToCart, ClearCart, getCartDetails, UpdateCartItem } from "@/utils/cart";
import { EBookingTypeKind } from "@/utils/interface-database";
import { useLocale } from "next-intl";
// import { getCartSessionId } from "@/utils/cart-server";

export default function BtnShoppingCartGetContent() {
  return <>
    <BTNGetSessionShoppingCart />
    <BtnUpdateShoppingCart />
    <BtnClearCart />
    <BtnAddActivityToCart />
    <BtnAddMoreActivitiesToCart />
  </>
}



function BTNGetSessionShoppingCart() {

  const cart = useAppSelector((state) => state.booking.cart);

  const action = async () => {
    /*const details = await getApiData("/administrator/test-bokun-shopping-cart", "POST", {
      sessionId: cart.cart_session_id,
      type: "get-shopping-cart"
    }, "authorize");*/
    const details = await getCartDetails(cart.cart_session_id)

    console.log("details:", details);
  }

  return <>
    <Button onClick={() => {
      action();
    }} >Get Session Cart(same result as above)</Button>
  </>
}



function BtnAddActivityToCart() {

  const cart = useAppSelector((state) => state.booking.cart);

  const browserGuestId = useAppSelector((state) => state.auth.browser_user_id);
  const locale = useLocale();

  // those both belong to same row in the database
  const activityId = 914000;
  const tour_id = "d9b2f0f0-9405-4089-b544-121db0c378c1";

  const action = async () => {
    
    const details = await AddActivityToCart(cart.cart_session_id, {
      date_start: "2027-12-31",
      startTimeId: 3218822,
      participantsCount:{
        adults: 1,
        children: 0,
        infants: 0
      },
      activityId: activityId,
      tour_id: tour_id,
      rateId: 1762438,
      browserGuestId: browserGuestId || "",
      locale: locale,
      booking_type: EBookingTypeKind.DEFAULT, 
    })

    console.log("details:", details);
  }

  return <>
    <Button onClick={() => {
      action();
    }} >Add Activity To Shoping Cart {activityId} {tour_id}</Button>
  </>
}

function BtnAddMoreActivitiesToCart() {

  const cart = useAppSelector((state) => state.booking.cart);

  const browserGuestId = useAppSelector((state) => state.auth.browser_user_id);
  const locale = useLocale();

  // those both belong to same row in the database
  const activityId = 914000;
  const tour_id = "d9b2f0f0-9405-4089-b544-121db0c378c1";
  const date_start = '2027-12-20';

  const action = async () => {
    
    const details = await AddActivityToCart(cart.cart_session_id, {
      date_start: date_start,
      startTimeId: 3218822,
      participantsCount:{
        adults: 2,
        children: 0,
        infants: 0
      },
      activityId: activityId,
      tour_id: tour_id,
      rateId: 1762438,
      browserGuestId: browserGuestId || "",
      locale: locale,
      booking_type: EBookingTypeKind.DEFAULT, 
    })
    
    const details2 = await AddActivityToCart(cart.cart_session_id, {
      date_start: date_start,
      startTimeId: 3218822,
      participantsCount:{
        adults: 1,
        children: 1,
        infants: 1
      },
      activityId: activityId,
      tour_id: tour_id,
      rateId: 1762438,
      browserGuestId: browserGuestId || "",
      locale: locale,
      booking_type: EBookingTypeKind.DEFAULT, 
    })
    
    const details3 = await AddActivityToCart(cart.cart_session_id, {
      date_start: date_start,
      startTimeId: 3218822,
      participantsCount:{
        adults: 0,
        children: 2,
        infants: 3
      },
      activityId: activityId,
      tour_id: tour_id,
      rateId: 1762438,
      browserGuestId: browserGuestId || "",
      locale: locale,
      booking_type: EBookingTypeKind.DEFAULT, 
    })

    console.log("details:", details);
  }

  return <>
    <Button onClick={() => {
      action();
    }} >Add more activities to cart {activityId} {tour_id}</Button>
  </>
}

function BtnUpdateShoppingCart(){

  
  const cart = useAppSelector((state) => state.booking.cart);
  const browserGuestId = useAppSelector((state) => state.auth.browser_user_id);
  const booking_id = '3c10927a-6cc9-4832-acb9-538d12074237';

  const action = async ()=>{
    const details = await UpdateCartItem(
      cart.cart_session_id,
      booking_id,
      {
        booking_type:EBookingTypeKind.SMALL,
        browserGuestId: browserGuestId as string,
        locale: "en",
        startTimeId: 3218839,
        rateId: 1762473,
        date_start: "2026-11-22",
        participantsCount:{
          adults: 13,
          children: 1,
          infants: 1
        }
      }
    );

    console.log("details after updating cart item::::", details);
  }

  return <>
    <Button onClick={()=>{
      action()
    }}>Update Shopping Cart bid:{booking_id}</Button> 
  </>
}

function BtnClearCart() {
  const cart = useAppSelector((state) => state.booking.cart);

  const action = async () => {
    /*const details = await getApiData("/administrator/test-bokun-shopping-cart", "POST", {
      sessionId: cart.cart_session_id,
      type: "clear-cart"
    }, "authorize");*/
    const details = await ClearCart(cart.cart_session_id);

    console.log("details:", details);
  }

  return <>
    <Button onClick={() => {
      action();
    }} >Clear Cart</Button>
  </>
}