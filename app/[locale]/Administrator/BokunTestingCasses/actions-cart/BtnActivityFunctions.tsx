"use client";

import { Button } from "@/components-tailwind/shared";
// import ButtonDefault from "@/components/buttons/ButtonDefault"
import { getApiData } from "@/utils/api"
import { LoadTheSlotsForTheDate } from "@/utils/booking-server";

export default function BtnActivityFunctions() {
  return <>

    <BtnFetchAllActivities />
    <BtnFetchSingleActivity />
    <BtnGetAvailabilityPriceList />
    <BtnGetAvailabilitySlots />

  </>
}


function BtnFetchAllActivities() {

  const action = async () => {
    const data = await getApiData("/administrator/test-get-availabilities/fetch-activity-from-source", "POST", {}, "authorize", "application/json")
    console.log(data)
  }

  return <>
    <Button onClick={() => {
      action()
    }} >Fetch All Activities</Button>
  </>
}

function BtnFetchSingleActivity() {

  const activityId = "914000";

  const action = async () => {
    const data = await getApiData("/administrator/test-fetch-single-activity", "POST", {
      activityId
    }, "authorize", "application/json")
    console.log(data)
  }

  return <>
    <Button onClick={() => {
      action()
    }} >Fetch Single Activity {activityId}</Button>
  </>
}


function BtnGetAvailabilityPriceList() {

  const availabilityId = "914000";

  const action = async () => {
    const data = await getApiData(`/administrator/test-get-availability-price-list/get-availability-price-list`, "POST", {
      availabilityId: availabilityId
    }, "authorize", "application/json")
    console.log(data)
  }

  return <>
    <Button onClick={() => {
      action()
    }} >Get Availability PriceList {availabilityId}</Button>
  </>
}


function BtnGetAvailabilitySlots() {
  const availabilityId = "914000"; // testing
  // const availabilityId = "775291"; // live
  const forDate = "2026-11-11";

  const action = async () => {
    
    const slots = await LoadTheSlotsForTheDate({
      activeTimeSlot: null,
      experience_id: availabilityId,
      date: forDate
    });
    console.log(slots)
  }

  return <>
    <Button onClick={() => {
      action()
    }} >Get Availability Slots for experience{availabilityId} - date:{forDate}</Button>
  </>
}