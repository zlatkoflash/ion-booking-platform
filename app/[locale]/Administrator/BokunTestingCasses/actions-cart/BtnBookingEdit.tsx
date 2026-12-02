"use client";

import { Button } from "@/components-tailwind/shared";
import ButtonDefault from "@/components/buttons/ButtonDefault";
import { useAppSelector } from "@/redux/hooks";
import { getApiData } from "@/utils/api";
import { updatePassengersInfo } from "@/utils/booking-client";

export default function BtnBookingEdit() {
  return <>
    <BtnUpdateParticipants />
    <ButtonAddPayment />
    <ButtonUpdateTheDateForTheBooking />
    <BtnUpdatePassangersInfo />
  </>
}

function BtnUpdateParticipants() {
  const bookingId = 97665817;
  const bookingActivityId = 138308695;

  const action = async () => {
    const result = await getApiData(`/administrator/test-change-participants`, "POST", {
      // bookingId: bookingId,
      bookingId: bookingId,
      bookingActivityId: bookingActivityId,
      participantsToBeRemoved: [
        { pricingCategoryBookingId: 354425801 },
        { pricingCategoryBookingId: 354425802 },
      ],
      participantsToBeAdded: [
        { pricingCategoryBooking: { pricingCategoryId: 753166 } },
        { pricingCategoryBooking: { pricingCategoryId: 753166 } },
        { pricingCategoryBooking: { pricingCategoryId: 753166 } },
        { pricingCategoryBooking: { pricingCategoryId: 753166 } },
        { pricingCategoryBooking: { pricingCategoryId: 753166 } },
        { pricingCategoryBooking: { pricingCategoryId: 753166 } },
        { pricingCategoryBooking: { pricingCategoryId: 753166 } },
        { pricingCategoryBooking: { pricingCategoryId: 753167 } },
        { pricingCategoryBooking: { pricingCategoryId: 753167 } },
      ],
    }, "authorize", "application/json");
    console.log("result: ", result);
  }
  return <>
    <Button onClick={() => {
      action();
    }} >Update Participants {bookingId} booking acitivity id:{bookingActivityId}</Button>
  </>
}


function ButtonAddPayment() {

  const bookingId = 97733951;

  const action = async () => {
    const result = await getApiData(`/administrator/test-edit-booking-add-payment`, "POST", {
      bookingId: bookingId,
    }, "authorize", "application/json");
    console.log("result: ", result);
  }

  return <Button onClick={() => {
    action();
  }} >Add Payment {bookingId}</Button>
}


function ButtonUpdateTheDateForTheBooking() {
  const bookingId = 98123140;

  const action = async () => {
    const result = await getApiData(`/administrator/test-edit-booking-update-the-date`, "POST", {
      bookingId: bookingId,
    }, "authorize", "application/json");
    console.log("result: ", result);
  }

  return <Button onClick={() => {
    action();
  }} >Update the date for {bookingId}</Button>

}


function BtnUpdatePassangersInfo() {

  const bookingId = '54582d8c-6b29-4a4e-9d83-d5a39baf00d5';
  const auth = useAppSelector(state=>state.auth)

  const action = async () => {
    const details = await updatePassengersInfo({
      booking_id: bookingId,
      authUser: auth.user,
      passangerInfo: [{
        activityBookingId: 154999626,
        pricingCategoryBookingId: 394783421,
        titleActivity: "Test Activity",
        passengerInfo: {
          firstName: "Zlatko",
          lastName: "Derkoski",
          email: "zlatko.derkoski@example.com",
          phoneNumber: "123456789",
          // Add other required fields as needed
        }
      }]
    });

    console.log("details:::", details);
  }

  return <Button onClick={() => {
    action();
  }} >Update passangers info for {bookingId}</Button>

}
