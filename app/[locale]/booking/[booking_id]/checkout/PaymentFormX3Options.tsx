"use client";

import { loadStripe } from "@stripe/stripe-js";
import RadioSlidingPanels from "./RadioSlidingPanels";
import { Elements } from "@stripe/react-stripe-js";
import PaymentFormApplePay from "./PaymentFormApplePay";
import PaymentFormCreditCards from "./PaymentFormCreditCards";
import PaymentFormPaypal from "./PaymentFormPaypal";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { bookingSlice, IBookedOrderPrice } from "@/redux/booking/bookingSlice";
import BookingCheckoutFooter from "./BookingCheckoutFooter";
import { useTranslations } from "next-intl";
import { IDBBookingDetails } from "@/utils/interface-database";
import { setPayWith, TPayWithMethod } from "@/redux/booking/checkoutSlice";

// 2. Initialize Stripe outside of your component render tree
// This ensures you don't recreate the Stripe instance on every state refresh
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PK!);

export default function PaymentFormX3Options(
  { price_booking, parentBooking }
    :
    { price_booking: IBookedOrderPrice, parentBooking: IDBBookingDetails }
) {


  // const priceDetails = useAppSelector((state) => state.booking.price_active_product);

  const stripeOptions = {
    mode: "payment" as const,
    currency: "eur",
    amount: 0,
    payment_method_types: [
      "card", "paypal",
      // "apple_pay"
    ],
  };
  const stripeOptionsPaypal = {
    mode: "payment" as const,
    currency: "eur",
    amount: 0,
    payment_method_types: [
      "paypal"
    ],
  };

  const stripeOptionsApplePay = {
    mode: "payment" as const,
    currency: "eur",
    amount: Math.round(price_booking.total * 100),
    payment_method_types: [
      "card",
      // "apple_pay"
    ],
  };

  const tForms = useTranslations("Forms");

  // let activePaymentType = "debit-credit-card";
  // activePaymentType = "apple-google-pay";
  const payWith = useAppSelector((state) => state.checkout.payWith);
  const dispatch = useAppDispatch();

  return (
    <>

      {
        payWith === "apple-google-pay" && <Elements stripe={stripePromise} options={{
          ...stripeOptionsApplePay,
          paymentMethodCreation: "manual"
        }}>
          <RadioSlidingPanels
            panelId="payment-forms"
            title={tForms("pay_with")}
            activeRadio={payWith}
            afterChange={(slug: string) => {
              dispatch(setPayWith(slug as TPayWithMethod))
            }}
            panels={[
              {
                slug: "apple-google-pay",
                // leftTitle: tForms("apple_pay"),
                leftTitle: tForms("express_checkout"),
                content: payWith === "apple-google-pay" ? <PaymentFormApplePay /> : null
              },
              {
                slug: "debit-credit-card",
                leftTitle: tForms("debit_credit_card"),
                content: null
              },
              {
                slug: "paypal",
                leftTitle: tForms("paypal"),
                content: null
              }
            ]} />


          <BookingCheckoutFooter price_booking={price_booking} parentBooking={parentBooking} />

        </Elements>
      }
      {
        payWith === "debit-credit-card" && <Elements stripe={stripePromise} options={stripeOptions}>
          <RadioSlidingPanels
            panelId="payment-forms"
            title={tForms("pay_with")}
            activeRadio={payWith}
            afterChange={(slug: string) => {
              dispatch(setPayWith(slug as TPayWithMethod))
            }}
            panels={[
              {
                slug: "apple-google-pay",
                leftTitle: tForms("express_checkout"),
                content: null
              },
              {
                slug: "debit-credit-card",
                leftTitle: tForms("debit_credit_card"),
                content: payWith === "debit-credit-card" ? <PaymentFormCreditCards /> : null
              },
              {
                slug: "paypal",
                leftTitle: tForms("paypal"),
                content: null
              }
            ]} />


          <BookingCheckoutFooter price_booking={price_booking} parentBooking={parentBooking} />

        </Elements>
      }
      {
        payWith === "paypal" && <Elements stripe={stripePromise} options={stripeOptionsPaypal}>
          <RadioSlidingPanels
            panelId="payment-forms"
            title={tForms("pay_with")}
            activeRadio={payWith}
            afterChange={(slug: string) => {
              dispatch(setPayWith(slug as TPayWithMethod))
            }}
            panels={[
              {
                slug: "apple-google-pay",
                leftTitle: tForms("express_checkout"),
                content: null
              },
              {
                slug: "debit-credit-card",
                leftTitle: tForms("debit_credit_card"),
                content: null
              },
              {
                slug: "paypal",
                leftTitle: tForms("paypal"),
                content: payWith === "paypal" ? <PaymentFormPaypal /> : null
              }
            ]} />


          <BookingCheckoutFooter price_booking={price_booking} parentBooking={parentBooking} />

        </Elements>
      }



    </>
  )
}