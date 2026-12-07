"use client";

import { setPanelSelectingTime } from "@/redux/booking/bookingSlice";
import { useAppDispatch } from "@/redux/hooks";
import { LoadSlots } from "@/utils/booking-server";
import { useEffect } from "react";

export default function HydrateWithSlots(
  {tourSlug, date}
  :
  {tourSlug: string, date: string}
) {
  
  const dispatch = useAppDispatch();


  const loadSlotsDo = async () => {

    const details = await LoadSlots({
      date,
      tourSlug
    });

    // console.log("details::::", details);

    dispatch(setPanelSelectingTime({
      bookingTypes: details.bookingTypes,
      availableTimes: details.availabilities,
      // date: "2026-12-10"
    }))

  }

  useEffect(() => {
    loadSlotsDo();
  }, [tourSlug, date]);

  return null;
}