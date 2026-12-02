"use client";

import { Button } from "@/components-tailwind/shared";
// import ButtonDefault from "@/components/buttons/ButtonDefault";
import { useAppSelector } from "@/redux/hooks";
import { getApiData } from "@/utils/api";
import { getReservedBookingDetails } from "@/utils/booking-client";
import { useLocale } from "next-intl";

export default function BtnsBooking() {
  return <>
    <BtnFetchBooking />
    <BtnFetchBookeActivityInfo />
    <BtnGetBookingSummary />
    <BtnAbortReservedBooking />
    <BtnCancelTheBooking />
    <BtnGetReservedBookingDetails />
  </>
}



function BtnFetchBooking() {

  /// cart.json/{sessionId}
  const bookingId = 'WAL-104609191';

  const action = async () => {
    const result = await getApiData(`/administrator/test-fetch-booking`, "POST", {
      bookingId: bookingId
    }, "authorize", "application/json");
    console.log("result: ", result);
  }

  return <>
    <Button onClick={() => {
      action();
    }} >
      Fetch Booking {bookingId}
    </Button>
  </>
}


function BtnFetchBookeActivityInfo() {
  /// cart.json/{sessionId}
  const bookingId = 'WAL-T148266131';

  const action = async () => {
    const result = await getApiData(`/administrator/test-fetch-activity-info`, "POST", {
      activityId: bookingId
    }, "authorize", "application/json");
    console.log("result: ", result);
  }

  return <>
    <Button onClick={() => {
      action();
    }} >
      Fetch Booked Activity {bookingId}
    </Button>
  </>
}



function BtnGetBookingSummary() {

  const bookingId = 97681510;

  const action = async () => {
    const result = await getApiData(`/administrator/test-summary-booking`, "POST", {
      bookingId: bookingId
    }, "authorize", "application/json");
    console.log("result: ", result);
  }

  return <>
    <div>
      <Button className="d-flex w-100" onClick={() => {
        action();
      }}>
        Get Booking Summary {bookingId}
      </Button>
      <small>It is returning some encrypted text it is some file</small>
    </div>
  </>
}


function BtnAbortReservedBooking() {

  const bookingId = 97694162;

  const action = async () => {
    const result = await getApiData(`/administrator/test-abort-reserved-bokun-booking`, "POST", {
      bookingId: bookingId
    }, "authorize", "application/json");
    console.log("result: ", result);
  }

  return <>
    <div>
      <Button className="d-flex w-100" onClick={() => {
        action();
      }} >
        Abort Reserved Booking {bookingId}
      </Button>
    </div>
  </>
}


function BtnCancelTheBooking() {
  const bookingId = "WAL-97694162";

  const action = async () => {
    const result = await getApiData(`/administrator/test-cancel-bokun-booking`, "POST", {
      bookingId: bookingId
    }, "authorize", "application/json");
    console.log("result: ", result);
  }

  return <>
    <div>
      <Button className="d-flex w-100" onClick={() => {
        action();
      }} >
        Cancel The Booking {bookingId}
      </Button>
    </div>
  </>
}


function BtnGetReservedBookingDetails() {

  const auth = useAppSelector((state) => state.auth);
  const locale = useLocale();
  // const 

  const bookingId = "4e424a4e-e9b2-4da0-9157-704dc330a683";

  const action = async () => {
    const details = await getReservedBookingDetails({
      userAuth: auth.user,
      booking_id: bookingId,
      locale: locale,
      browserGuestId: auth.browser_user_id || ""
    });
    console.log("details booking: ", details);
  }

  return <>
    <div>
      <Button className="d-flex w-100" onClick={() => {
        action();
      }} >
        Get Reserved Booking Details {bookingId}
      </Button>
    </div>
  </>
}