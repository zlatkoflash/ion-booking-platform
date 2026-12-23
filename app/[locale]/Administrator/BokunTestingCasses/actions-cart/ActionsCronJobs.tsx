"use client";

import { Button } from "@/components-tailwind/shared"
import { getApiData } from "@/utils/api"

export default function ActionsCronJobs() {
  return <>
    <BtnCheckHealth />
    <BtnChargeForConfirmedProducts />
    <CancelNotPaidConfirmedProducts />
    <BtnNotificationBeforeCharging />
    <BtnThankyouMessageBeforeActivity />
    <BtnThankyouMessageAfterActivity />
  </>
}


function BtnCheckHealth() {

  const action = async () => {
    const details = await getApiData(`/cron-jobs/health`, "POST", {}, "not-authorize", "application/json");
    console.log("details: ", details);
  }

  return <>
    <Button variant="primary" onClick={() => {
      // TODO: Implement check health action
      console.log("Check Health clicked");
      action()
    }}>
      Check Health
    </Button>
  </>
}


function BtnChargeForConfirmedProducts() {
  const action = async () => {
    const details = await getApiData(`/cron-jobs/auto-charging-24-48h-before-the-activity`, "POST", {}, "not-authorize", "application/json");
    console.log("details: ", details);
  }
  return <>
    <Button variant="primary" onClick={() => {
      console.log("Charge For Confirmed Products clicked");
      action()
    }}>
      Charge For Confirmed Products
    </Button>
  </>
}

function CancelNotPaidConfirmedProducts() {
  const action = async () => {
    const details = await getApiData(`/cron-jobs/auto-cancelling-24hours-before-activity`, "POST", {}, "not-authorize", "application/json");
    console.log("details: ", details);
  }
  return <>
    <Button variant="primary" onClick={() => {
      console.log("Cancel Not Paid Confirmed Products clicked");
      action()
    }}>
      Cancel Not Paid Confirmed Products
    </Button>
  </>
}

function BtnNotificationBeforeCharging() {
  const action = async () => {
    const details = await getApiData(`/cron-jobs/charging-notification-72hours-before-activity-starts`, "POST", {}, "not-authorize", "application/json");
    console.log("details: ", details);
  }
  return <>
    <Button variant="primary" onClick={() => {
      console.log("Notification Before Charging clicked");
      action()
    }}>
      Notification Before Charging
    </Button>
  </>
}


function BtnThankyouMessageBeforeActivity() {
  const action = async () => {
    const details = await getApiData(`/cron-jobs/welcome-message-before-the-activity`, "POST", {}, "not-authorize", "application/json");
    console.log("details: ", details);
  }
  return <>
    <Button variant="primary" onClick={() => {
      console.log("Welcome Message Before Activity clicked");
      action()
    }}>
      Welcome Message Before Activity
    </Button>
  </>
}

function BtnThankyouMessageAfterActivity() {
  const action = async () => {
    const details = await getApiData(`/cron-jobs/thank-you-message-after-activity`, "POST", {}, "not-authorize", "application/json");
    console.log("details: ", details);
  }
  return <>
    <Button variant="primary" onClick={() => {
      console.log("Thankyou Message After Activity clicked");
      action()
    }}>
      Thankyou Message After Activity
    </Button>
  </>
}