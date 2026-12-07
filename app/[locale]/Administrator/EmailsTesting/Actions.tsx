"use client";

import { Button } from "@/components-tailwind/shared";
import ButtonDefault from "@/components/buttons/ButtonDefault"
import { getApiData } from "@/utils/api";
import { useState } from "react";

export default function EmailsTestingActions() {
  return <>
    <div className="d-flex flex-wrap gap-3 p-5">
      <BtnSendX6CodesForResettingPassword />
      <BtnSend_ConfirmationEmailAfterSignup />
      <BtnSend_WelcomeOnBoardEmail />
      <BtnSend_PaymetSuccess_BookingCOnfirmFail />
      <BtnSend_PaymentSuccess_BookingSuccess />
      <BtnSend_BookingCancelledByClient_BookingCancelledByAdmin />
      <BtnSend_UpdateConfirmedBooking />
      <EmailTemplatePreviewer />
    </div>
  </>
}


function BtnSendX6CodesForResettingPassword() {

  const action = async () => {
    const details = await getApiData("/administrator/test-email-x6-code-password-reset", "POST", {}, "authorize", "application/json");
    console.log("details", details);
  }

  return <>

    <Button
      variant="primary"
      onClick={() => {

        action()

      }}
    >
      Send X6 Codes For Resetting Password
    </Button>

  </>
}

function BtnSend_ConfirmationEmailAfterSignup() {
  const action = async () => {
    const details = await getApiData("/administrator/test-email-confirmation-signup", "POST", {}, "authorize", "application/json");
    console.log("details", details);
  }

  return <>

    <Button
      variant="primary"
      onClick={() => {

        action()

      }}
    >
      Send Confirmation Email After Signup
    </Button>

  </>
}


function BtnSend_WelcomeOnBoardEmail() {
  const action = async () => {
    const details = await getApiData("/administrator/test-email-welcome-onboard", "POST", {}, "authorize", "application/json");
    console.log("details", details);
  }

  return <>

    <Button
      // label="Send Welcome OnBoard Email"
      variant="primary"
      onClick={() => {

        action()

      }}
    >
      Send Welcome OnBoard Email
    </Button>

  </>
}

function BtnSend_PaymetSuccess_BookingCOnfirmFail() {

  const action = async () => {
    const details = await getApiData("/administrator/test-email-booking-paymentSuccess-confirmationFailed", "POST", {}, "authorize", "application/json");
    console.log("details", details);
  }

  return <>

    <Button
      // label="Send Payment Success_Booking Confirm Fail Email (client+admin) and email for initial payment"
      variant="primary"
      onClick={() => {

        action()

      }}
    >
      Send Payment Success_Booking Confirm Fail Email (client+admin) and email for initial payment
    </Button>

  </>
}

function BtnSend_PaymentSuccess_BookingSuccess() {

  const action = async () => {
    const details = await getApiData("/administrator/test-email-paymentSuccess-confirmationSuccess", "POST", {}, "authorize", "application/json");
    console.log("details", details);
  }

  return <>
    <Button
      // label="Send Payment Success + Booking Success"
      variant="primary"
      onClick={() => {

        action()

      }}
    >
      Send Payment Success + Booking Success
    </Button>

  </>
}


function BtnSend_BookingCancelledByClient_BookingCancelledByAdmin() {

  const action = async () => {
    const details = await getApiData("/administrator/test-email-booking-cancelled-client-admin", "POST", {}, "authorize", "application/json");
    console.log("details", details);
  }
  return <>

    <Button
      // label="Send Booking Cancelled By Client + Booking Cancelled By Admin"
      variant="primary"
      onClick={() => {

        action()

      }}
    >
      Send Booking Cancelled By Client + Booking Cancelled By Admin
    </Button>
  </>
}


function BtnSend_UpdateConfirmedBooking() {

  const action = async () => {
    const details = await getApiData("/administrator/test-email-update-confirmed-booking", "POST", {}, "authorize", "application/json");
    console.log("details", details);
  }

  return <>
    <Button
      // label="Send Update Confirmed Booking ( date time + participants ) + error changing participans"
      variant="primary"
      onClick={() => {

        action()

      }}
    >
      Send Update Confirmed Booking ( date time + participants ) + error changing participans
    </Button>
  </>
}






export enum EMAIL_TEMPLATE_TYPE {
  SIGNUP_VERIFICATION_CODE = "signup-verification-x6-digits-code",
  RESET_PASSWORD_VERIFICATION_CODE = "reset-password-verification-x6-digits-code",
  WELCOME_USER_IN_OUR_PLATFORM = 'welcome-user-in-our-platform',

  BOOKING_PAYMENT_SUCCESS_BUT_CONFIRMATION_FAILED = 'booking-payment-success-but-confirmation-failed',
  FOR_ADMIN_BOOKING_PAYMENT_SUCCESS_BUT_CONFIRMATION_FAILED = 'for-admin-booking-payment-success-but-confirmation-failed',
  // BOOKING_PAYMENT_FAILED_CAN_NOT_FINISH_THE_BOOKING='booking-payment-failed-can-not-finish-the-booking', // no need for this email
  BOOKING_PAYMENT_AND_CONFIRM_SUCCESS = 'booking-payment-and-confirmation-success',
  BOOKING_CONFIRMED_WITH_PAYMENT_ON_HOLD = 'booking-confirmed-with-payment-on-hold',
  CANCELLATION_OF_BOOKING = 'cancellation-of-booking',
  CANCELLATION_OF_BOOKING_BY_ADMIN = 'cancellation-of-booking-by-admin',
  UPDATED_CONFIRMED_BOOKING_DATE_TIME_CHANGED = 'updated-confirmed-booking-date-time-changed',
  UPDATED_CONFIRMED_BOOKING_PARTICIPANTS = 'updated-confirmed-booking-participants',
  UPDATED_CONFIRMED_BOOKING_PARTICIPANTS_FAILED = 'updated-confirmed-booking-participants-error',
  DELAYED_PAYMENT_COMPLETED_EARLY = 'delayed-payment-completed-early',

  CONTACT_EMAIL = 'contact-email',

  /**
   * Notification 72 hours before activity info that client will be charged
   * 96 hours = 4 days will be 
   */
  CHARGING_NOTIFICATION_72HOURS_BEFORE_ACTIVITY = 'charging-notification-72hours-before-activity',

  /**
   * Notification 48 hours before activity info that client will be charged
   * charging mail should be done 72 hours before the activity
   */
  CHARGING_NOTIFICATION_48HOURS_BEFORE_ACTIVITY_SUCCESS = 'charging-notification-48hours-before-activity-success',
  CHARGING_NOTIFICATION_48HOURS_BEFORE_ACTIVITY_FAILED = 'charging-notification-48hours-before-activity-failed',

  AUTO_CANCEL_NOTIFICATION_24HOURS_BEFORE_ACTIVITY = 'auto-cancel-notification-24hours-before-activity',

  NOTIFICATION_BEFORE_3HOURS_OF_ACTIVITY = 'notification-before-3hours-of-activity',

  NOTIFICATION_AFTER_3HOURS_OF_ACTIVITY = 'notification-after-3hours-of-activity',

  LEAD_EMAIL = 'lead-email',
}

const BASE_URL = 'http://localhost:8000/booking-public/view-email-template';
const SECRET_KEY = 'WIT____48297bK9____';

function getTemplateUrl(template: string, nonce = 0) {
  const params = new URLSearchParams({
    template,
    WIT_SECRETE_APP_KEY: SECRET_KEY,
  });
  return `${BASE_URL}?${params.toString()}&_ts=${nonce}`;
}

function EmailTemplatePreviewer() {
  const [selected, setSelected] = useState(EMAIL_TEMPLATE_TYPE.WELCOME_USER_IN_OUR_PLATFORM);
  const [src, setSrc] = useState(() => getTemplateUrl(EMAIL_TEMPLATE_TYPE.WELCOME_USER_IN_OUR_PLATFORM, 0));
  const [nonce, setNonce] = useState(0);

  const handleSelect = (e:any) => {
    const val = e.target.value;
    const nextNonce = nonce + 1;
    setSelected(val);
    setNonce(nextNonce);
    setSrc(getTemplateUrl(val, nextNonce));
  };

  const handleLoad = () => {
    const nextNonce = nonce + 1;
    setNonce(nextNonce);
    setSrc(getTemplateUrl(selected, nextNonce));
  };

  return (
    <div className="w-full space-y-3 p-4">
      <div className="flex items-center gap-3">
        <select
          value={selected}
          onChange={handleSelect}
          className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
        >
          {Object.entries(EMAIL_TEMPLATE_TYPE).map(([key, value]) => (
            <option key={key} value={value}>
              {value}
            </option>
          ))}
        </select>
        <p>Selected: {selected}</p>

        <button
          type="button"
          onClick={handleLoad}
          className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          Load
        </button>
      </div>

      <iframe
        src={src}
        title={selected}
        className="min-h-[900px] w-full rounded-md border border-gray-300 bg-white"
      />
    </div>
  );
}