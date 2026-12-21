"use client";

import { Button } from "@/components-tailwind/shared";
import ButtonDefault from "@/components/buttons/ButtonDefault"
import { getApiData } from "@/utils/api";

export default function ButtonsForStripeTesting() {
  return <>
    <BtnAnalizeBookedProductRefunding />
    <BtnRetriveIntent />
    <BtnRetriveRefunds />
    <BtnDoRefund />
    <BtnDoRefundForBookingPaymentItem />
    <BtnCallToMuchStripeAPIRequests />
    <BtnRefundAmountFromMoreIntents />
  </>
}


function BtnAnalizeBookedProductRefunding() {

  const bookingId = "3918f11c-85f5-43f7-8886-2f099c218e52";

  const action = async () => {
    try {
      const data = await getApiData('/administrator/stripe-analize-booked-product-refunding', 'POST', {
        booking_id: bookingId
      }, 'authorize', 'application/json');
      console.log("data stripe analize booked product refunding: ", data);
    } catch (err) {
      console.log(err)
    }
  }

  return <>
    <Button
      // label={`Analize Booked Product Refunding for booking ${bookingId}`} 
      variant="primary" onClick={() => {
        action();
      }} >
      Analize Booked Product Refunding for booking {bookingId}
    </Button>
  </>
}

function BtnRetriveIntent() {

  const intenetId = 'pi_3TxBpVKhVoChiPYn0I5R62OD';

  const action = async () => {
    try {
      const data = await getApiData('/administrator/stripe-retrive-payment-intent', 'POST', {
        paymentIntentId: intenetId
      }, 'authorize', 'application/json');
      console.log("data stripe retrive payment intent: ", data);
    } catch (err) {
      console.log(err)
    }
  }

  return <>
    <Button
      // label={`Retrieve PaymentIntent for intent ${intenetId}`} 
      variant="primary" onClick={() => {
        action();
      }} >
      Retrieve PaymentIntent for intent {intenetId}
    </Button>
  </>
}


function BtnRetriveRefunds() {

  const paymentIntentId = 'pi_3Tv42kKhVoChiPYn1vTG0kp9';

  const action = async () => {
    try {
      const data = await getApiData('/administrator/stripe-retrive-refund-items', 'POST', {
        paymentIntentId: paymentIntentId
      }, 'authorize', 'application/json');
      console.log("data stripe retrive refund items: ", data);
    } catch (err) {
      console.log(err)
    }
  }

  return <>
    <Button variant="primary" onClick={() => {
      action();
    }} >
      Retrieve Refunds for {paymentIntentId}
    </Button>
  </>
}


function BtnDoRefund() {

  const paymentIntentId = 'pi_3Tv42kKhVoChiPYn1vTG0kp9';
  const amount_cents = 157;

  const action = async () => {
    try {
      const data = await getApiData('/administrator/stripe-do-refund', 'POST', {
        paymentIntentId: paymentIntentId,
        amount_cents: amount_cents
      }, 'authorize', 'application/json');
      console.log("data stripe do refund: ", data);
    } catch (err) {
      console.log(err)
    }
  }

  return <>
    <Button variant="primary" onClick={() => {
      action();
    }} >
      Do Refund for booking {paymentIntentId} amount_cents {amount_cents}
    </Button>
  </>
}


function BtnDoRefundForBookingPaymentItem() {

  const payment_intent_id = 'pi_3Tv42kKhVoChiPYn1vTG0kp9';
  const amount_cents = 10;

  const action = async () => {
    try {
      const data = await getApiData('/administrator/stripe-do-refund-for-booking-payment-item', 'POST', {
        paymentIntentId: payment_intent_id,
        amount_cents: amount_cents
      }, 'authorize', 'application/json');
      console.log("data stripe do refund for booking payment item: ", data);
    } catch (err) {
      console.log(err)
    }
  }

  return <>
    <Button variant="primary" onClick={() => {
      action();
    }} >
      Do Refund for booking payment item {payment_intent_id} amount_cents {amount_cents}
    </Button>
  </>
}


function BtnCallToMuchStripeAPIRequests() {


  const payment_intent_id = 'pi_3Tv42kKhVoChiPYn1vTG0kp9';

  const action = async () => {
    try {
      const data = await getApiData('/administrator/stripe-call-to-much-api-requests', 'POST', {
        paymentIntentId: payment_intent_id,
      }, 'authorize', 'application/json');
      console.log("data stripe do refund for booking payment item: ", data);
    } catch (err) {
      console.log(err)
    }
  }

  return <>
    <Button variant="primary" onClick={() => {
      action();
    }} >
      Call To Much Stripe API Requests {payment_intent_id}
    </Button>
  </>
}

function BtnRefundAmountFromMoreIntents() {

  const amountCentsToBeRefunded = 36271 * 100;
  const intents = [
    // "pi_3TwoUFKhVoChiPYn0iGVD8Q0", // done 
    // "pi_3Tv3NxKhVoChiPYn1GXnD3Oc", // done
    // "pi_3Tx80YKhVoChiPYn1b1Q18Me", // done
    'pi_3TxBpVKhVoChiPYn0I5R62OD'
  ];

  const action = async () => {
    try {
      const data = await getApiData('/administrator/test-stripe-refund-amount-from-more-intents', 'POST', {
        intents,
        amountCentsToBeRefunded
      },
        'authorize', 'application/json');
      console.log("data stripe refund amount from more intents: ", data);
    } catch (err) {
      console.log(err)
    }
  }

  return <>
    <Button variant="primary" onClick={() => {
      action();
    }} >
      Refund amount from more intents: {intents.join(", ")}
    </Button>
  </>
}