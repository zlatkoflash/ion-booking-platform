"use client";

import { Icon } from "@/components-tailwind/icons";
import { Button } from "@/components-tailwind/shared";
import { ECheckoutStep, setCheckoutStep, setProcessing } from "@/redux/booking/checkoutSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { AddCustomerBookingDetails, AttachDefaultPaymentForBooking, ConfirmReservedBooking } from "@/utils/booking-client";
import { attachPaymentMethodToCustomer, checkCardDetails, getCustomerIntent, setupCustomerPaymentMethod_card, setupCustomerPaymentMethod_paypal } from "@/utils/checkout-client";
import { EBookingStatus, IPaymentMethodRecord } from "@/utils/interface-database";
import { ICartListItemBooking } from "@/utils/interface-frontend";
import { updateUrlParam } from "@/utils/navigation";
import { GetPriceByCurrency } from "@/utils/strings";
import { getStripeCustomerId_ByBooking } from "@/utils/stripe";
import { CardNumberElement, ExpressCheckoutElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { SetupIntent } from "@stripe/stripe-js";
// import console from "console";
import { useLocale } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Fragment } from "react/jsx-runtime";

export default function ConfirmationButtons(
  { timerIsExpired, validateContact, total, isToday, cardHolderName, expressCheckoutButton, booking_parent_id, booking, existingPaymentMethod }
    :
    {
      timerIsExpired: boolean, validateContact: () => boolean, total: number, isToday: boolean, cardHolderName: string, expressCheckoutButton?: boolean,
      booking_parent_id: string,
      booking: ICartListItemBooking,
      existingPaymentMethod: IPaymentMethodRecord | null
    }
) {

  const checkout = useAppSelector((state) => state.checkout);
  const dispatch = useAppDispatch();
  const auth = useAppSelector((state) => state.auth);
  const rateState = useAppSelector(state => state.controls.rate);
  const totalFormatedRate = GetPriceByCurrency({
    priceEuros: total,
    rate: rateState.selectedRate,
    decimals: 2
  });

  const updateUrlParamFor = updateUrlParam();

  // const [progressingCheckout, setProgressingCheckout] = useState(false);
  const [updateCustomerDetailsError, setUpdateCustomerDetailsError] = useState<string | null>(null);

  const UpdateBookingCustomerDetailsAndContinue = async () => {
    // TODO: Update booking customer details and continue
    console.log('UpdateBookingCustomerDetailsAndContinue');
    // setProgressingCheckout(true);
    dispatch(setProcessing(true));
    setUpdateCustomerDetailsError(null);
    const detailsUpdating = await AddCustomerBookingDetails(
      {
        first_name: checkout.contactDetails.firstName,
        second_name: checkout.contactDetails.lastName,
        email_address: checkout.contactDetails.email,
        phone_number: checkout.contactDetails.phoneBase,
        phone_country_code: checkout.contactDetails.phoneCountryCode,
        address: "",
        city: "",
        country: "",
        x3_code: "",
        subscribeToNewsletter: checkout.contactDetails.subscribeToNewsletter
      },
      booking_parent_id as string,
      auth.user);
    console.log('detailsUpdating::::', detailsUpdating);

    // setProgressingCheckout(false)
    dispatch(setProcessing(false));
    if (!detailsUpdating.ok) {
      // setUpdateCustomerDetailsError(detailsUpdating.message);
      setUpdateCustomerDetailsError("The booking can not be processed at this time.");
    }
    else {
      console.log("ECheckoutStep.PAYMENT:::", ECheckoutStep.PAYMENT);
      // setProgressingCheckout(false)
      dispatch(setProcessing(false));
      dispatch(setCheckoutStep(ECheckoutStep.PAYMENT));
      // window.history.pushState()
      updateUrlParamFor([{ paramName: 'step', paramValue: ECheckoutStep.PAYMENT.toString() }], [], true);
    }

    return detailsUpdating;

  }

  const stripe = useStripe();
  const elements = useElements();

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");



  const confirmTheBookingWithCard = async () => {
    // setConfiramationLoading(true);
    dispatch(setProcessing(true));
    setErrorMessage("");
    setSuccessMessage("");

    if (stripe === null || elements === null) {
      // setConfiramationLoading(false);
      dispatch(setProcessing(false));
      setErrorMessage("Payment gateway is not available at this time.");
      return;
    }

    const billing_details = {
      name: cardHolderName,
      // email: parentBooking?.customer_details.email_address,
      email: checkout.contactDetails.email
      /*address: {
        line1: parentBooking?.customer_details.address,
        city: parentBooking?.customer_details.city,
      }*/
    };


    // getting stripe customer id
    const stripeCustomerId_details = await getStripeCustomerId_ByBooking(booking?.id as string);
    console.log("stripeCustomerId_details:", stripeCustomerId_details);

    const customerIntent = await getCustomerIntent(
      checkout.payWith,
      stripeCustomerId_details?.stripe_customer_id as string
    );
    if (customerIntent.ok === false) {
      // setConfiramationLoading(false);
      dispatch(setProcessing(false));
      setErrorMessage(customerIntent.message);
      return;
    }



    let paymentMethodIntentDetails: {
      ok: boolean,
      setupIntent: SetupIntent | null,
      message?: string
    } | null = null;

    if (checkout.payWith === "debit-credit-card") {
      const cardElementDetails = await checkCardDetails(
        elements,
        CardNumberElement
      );
      if (cardElementDetails.ok !== true) {
        // setConfiramationLoading(false);
        dispatch(setProcessing(false));
        setErrorMessage("Card information is not available.");
        return;
      }



      paymentMethodIntentDetails = await setupCustomerPaymentMethod_card(
        stripe,
        customerIntent,
        cardElementDetails,
        billing_details
      );
      // if (paymentMethodIntentDetails.ok !== true) return;

    }
    else if (checkout.payWith === "paypal") {
      paymentMethodIntentDetails = await setupCustomerPaymentMethod_paypal(
        stripe,
        `${window.location.origin}/checkout/?bid=${booking?.id}&payWith=${checkout.payWith}&step=${ECheckoutStep.PAYMENT}&whenToPay=${checkout.whenToPay}`,
        elements,
        customerIntent,
        billing_details
      );
      // because we need approve from paypal after this - we do not stop here and we do return
      return;
      // if(paymentMethodIntentDetails?.ok!==true)return;
    }

    if (paymentMethodIntentDetails === null || paymentMethodIntentDetails.ok !== true) {
      // setConfiramationLoading(false);
      dispatch(setProcessing(false));
      setErrorMessage(paymentMethodIntentDetails?.message || "Payment method setup failed.");
      return;
    }


    const details_setPaymentMethod = await attachPaymentMethodToCustomer(
      stripeCustomerId_details as {
        stripe_customer_id: string;
      },
      paymentMethodIntentDetails.setupIntent?.payment_method as string,
      auth.user
    );
    if (details_setPaymentMethod.ok !== true) {
      setErrorMessage(details_setPaymentMethod.message);
      // setConfiramationLoading(false);
      dispatch(setProcessing(false));
      return;
    };



    const resultAttachPMToBooking = await AttachDefaultPaymentForBooking(
      booking?.id as string,
      // setupIntent?.payment_method as string,
      paymentMethodIntentDetails.setupIntent?.payment_method as string,
      auth.user
    );
    if (resultAttachPMToBooking.ok !== true) {
      setErrorMessage(resultAttachPMToBooking.message)
      // setConfiramationLoading(false);
      dispatch(setProcessing(false));
      return;
    }



    await bookTheExperience();


    dispatch(setProcessing(false));


  }


  const searchParams = useSearchParams();
  const get_redirectStatus = searchParams.get('redirect_status') as null | "succeeded" | "failed";
  const get_setupIntentId = searchParams.get('setup_intent');
  const setup_intent_client_secret = searchParams.get('setup_intent_client_secret');
  /**
   * After paypal validation it will continue with the booking process
   */
  const continueWithPaypalExecution = async () => {
    // setLoading(true);

    dispatch(setProcessing(true));


    console.log("stripe:", stripe);

    if (stripe === null || setup_intent_client_secret === null || typeof setup_intent_client_secret !== 'string' || setup_intent_client_secret === "") {
      // setLoading(false);
      // setErrorMessage(tValidations("paymentGatewayNotAvailable"))
      setErrorMessage("Payment gateway not available");
      dispatch(setProcessing(false));
      return;
    }

    const { setupIntent, error } = await stripe.retrieveSetupIntent(
      setup_intent_client_secret
    );

    if (error) {
      console.error("Error retrieving setup intent:", error.message);
      // setLoading(false);
      dispatch(setProcessing(false));
      setErrorMessage(error.message || "An error occurred while retrieving the setup intent");
      return;
    }

    const stripeCustomerId_details = await getStripeCustomerId_ByBooking(booking_parent_id as string);

    const details_setPaymentMethod = await attachPaymentMethodToCustomer(
      stripeCustomerId_details as {
        stripe_customer_id: string;
      },
      /*{
        ok: true,
        setupIntent: setupIntent
      },*/
      setupIntent.payment_method as string,
      auth.user
    );
    if (details_setPaymentMethod.ok !== true) {
      setErrorMessage(details_setPaymentMethod.message)
      // setLoading(false);
      dispatch(setProcessing(false));
      return;
    }

    const resultAttachPMToBooking = await AttachDefaultPaymentForBooking(
      booking_parent_id as string,
      setupIntent?.payment_method as string,
      auth.user
    );
    if (resultAttachPMToBooking.ok !== true) {
      setErrorMessage(resultAttachPMToBooking.message)
      // setLoading(false);
      dispatch(setProcessing(false));
      return;
    }

    await bookTheExperience();

    dispatch(setProcessing(false));

    console.log("setupIntent:", setupIntent);

  }


  /**
   * Effect for executing the payment when is paypal or apple pay
   */
  const hasExecutedRef = useRef(false);
  useEffect(() => {

    if (stripe === null) return;

    if (hasExecutedRef.current === true) return;
    hasExecutedRef.current = true;

    if (get_redirectStatus === "succeeded" && get_setupIntentId != null && setup_intent_client_secret !== null
      // && get_payWith !== null
    ) {
      // dispatch(setPayWith(get_payWith));
      setSuccessMessage("Payment method is validated, confirming the booking...")

      continueWithPaypalExecution();

    }
    if (get_redirectStatus === "failed") {
      // show error message
      if (checkout.payWith === "paypal") {
        setErrorMessage("Paypal payment method not approved, please try again!")
      } else if (checkout.payWith === "apple-google-pay") {
        setErrorMessage("Apple Pay payment method not approved, please try again!")
      } else {
        setErrorMessage("Payment method not approved, please try again!")
      }
    }
  }, [stripe, setup_intent_client_secret]);


  const locale = useLocale();

  const bookTheExperience = async () => {



    const resultAfterConfirmation = await ConfirmReservedBooking(
      booking?.id as string,
      checkout.whenToPay,
      locale,
      auth.user
    );

    console.log("resultAfterReservation:", resultAfterConfirmation);
    if (resultAfterConfirmation.ok === false) {
      // setConfiramationLoading(false);
      dispatch(setProcessing(false));
      setErrorMessage(resultAfterConfirmation.message || "Something went wrong")
      return;
    }
    if (resultAfterConfirmation.ok === true && resultAfterConfirmation.bookingHash !== null && typeof resultAfterConfirmation.bookingHash === "string" && resultAfterConfirmation.bookingHash !== "") {
      // router.push(`/booking/${parentBooking?.id}/confirm`);
      // setConfiramationLoading(false);// debugging
      updateUrlParamFor([{ paramName: 'step', paramValue: ECheckoutStep.CONFIRMED.toString() }], []); // the data should be updated so the booking will be reloaded
      dispatch(setCheckoutStep(ECheckoutStep.CONFIRMED));
    }
    else {

      // now do reservation for the booking 
      setErrorMessage("Something went wrong");
      // setConfiramationLoading(false);
      dispatch(setProcessing(false));
    }

    return resultAfterConfirmation;
  }


  const [expressPaymentError, setExpressPaymentError] = useState<string | null>(null);

  const DoPaymentWithExpressCheckout = async () => {

    // alert(12)
    console.log("auth.userDB::::", auth.user);
    console.log("Is working!!!");
    if (existingPaymentMethod === null) {
      setExpressPaymentError("No payment method found")
      return;
    }

    // setProgressingCheckout(true);
    dispatch(setProcessing(true));

    setExpressPaymentError(null);


    const detailsUpdatingCustomer = await AddCustomerBookingDetails(
      {
        first_name: auth.userDB?.first_name || "",
        second_name: auth.userDB?.last_name || "",
        email_address: auth.userDB?.email || "",
        phone_number: auth.userDB?.phone || "",
        country: "",
        city: "",
        address: "",
        phone_country_code: "",
        x3_code: "",
        subscribeToNewsletter: false,
      },
      booking_parent_id as string,
      auth.user
    );

    if (!detailsUpdatingCustomer.ok) {
      // setProgressingCheckout(false);
      dispatch(setProcessing(false));
      setExpressPaymentError(detailsUpdatingCustomer.message || "Something went wrong while updating customer details");
      return;
    }

    dispatch(setProcessing(true));

    const resultAttachPMToBooking = await AttachDefaultPaymentForBooking(
      booking?.id as string,
      // setupIntent?.payment_method as string,
      checkout.existingPaymentMethod?.payment_method_id as string,
      auth.user
    );
    if (resultAttachPMToBooking.ok !== true) {
      // setProgressingCheckout(false);
      dispatch(setProcessing(false));
      setExpressPaymentError(resultAttachPMToBooking.message || "Something went wrong while attaching payment method to booking");
      return;
    }

    dispatch(setProcessing(true));

    const details = await bookTheExperience();

    if (!details?.ok) {
      setExpressPaymentError(details?.message || "Something went wrong while booking the experience");
      // setProgressingCheckout(false);
      dispatch(setProcessing(false));
      return;
    }

    // setProgressingCheckout(false);
    dispatch(setProcessing(false));

  }

  const optionsExpressCheckoutElement = useMemo(
    () => ({
      paymentMethods: {
        applePay: 'always' as const,
        googlePay: 'always' as const,
        link: 'never' as const,
      },
      buttonType: {
        googlePay: 'book' as const, // 'book', 'buy', 'checkout', 'subscribe', 'order', 'pay'
        applePay: 'book' as const,  // 'book', 'buy', 'checkout', 'subscribe', 'order', 'pay'
      },
    }),
    []
  );

  useEffect(() => {
    console.log("optionsExpressCheckoutElement:::::", optionsExpressCheckoutElement);
  }, [optionsExpressCheckoutElement]);

  useEffect(() => {
    console.log('ConfirmationButtons MOUNTED');
    return () => {
      console.log('ConfirmationButtons UNMOUNTED');
    };
  }, []);


  if (expressCheckoutButton === true && !timerIsExpired && existingPaymentMethod !== null && booking?.status === EBookingStatus.RESERVED)
    return <>
      <Button
        loading={checkout.processing}
        // disabled={progressingCheckout}
        type="button"
        onClick={() => {
          // completeBooking('apple_express', { express: true })
          // console.log("DoPaymentWithExpressCheckout:::", DoPaymentWithExpressCheckout);
          DoPaymentWithExpressCheckout();
          // console.log('Express checkout clicked');
          // console.log('Express checkout clicked 2');
        }}
        style={{ height: 52, borderRadius: 'var(--radius-pill)', border: 'none', background: '#000', color: '#fff', fontSize: 15.5, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%' }}>
        <Icon name="lock" size={15} color="#fff" />
        {
          (() => {
            if (existingPaymentMethod.details?.type === "card") {
              return <span>
                <span className="hidden md:inline">{
                  `${existingPaymentMethod.details?.card.brand.toUpperCase()}`
                }</span>
                <span>{` •••• ${existingPaymentMethod.details?.card.last4} - Express checkout`}</span></span>
            }
            else if (existingPaymentMethod.details?.type === "paypal") {
              return <span>
                <span className="hidden md:inline">PayPal ({existingPaymentMethod.details?.paypal.payer_email.split('@')[0]}...)</span>
                <span>{` - Express checkout`}</span>
              </span>;
            }
            return `Express checkout`
          })()
          // `Apple Pay — express checkout`
        }
      </Button>
      {expressPaymentError && (
        <div style={{ color: 'var(--wit-error-text)', fontSize: 13, marginTop: 8, textAlign: 'center' }}>
          {expressPaymentError}
        </div>
      )}
    </>

  if (expressCheckoutButton && !existingPaymentMethod) {
    return <>
    </>
  }


  if (booking?.status === EBookingStatus.RESERVED && !timerIsExpired && !expressCheckoutButton) {
    return <Fragment>
      {
        // `booking?.status: ${booking?.status}`
      }
      {
        checkout.step === ECheckoutStep.CONTACT_DETAILS
          ?
          <>
            <Button variant="accent" size="lg" fullWidth rightIcon="arrow-right"
              loading={checkout.processing}
              onClick={() => {
                // if (!validateContact()) { window.WIT_TRACK && window.WIT_TRACK('checkout_error', { step: 'contact' }); return; } window.WIT_TRACK && window.WIT_TRACK('checkout_step', { step: 'payment', total }); setStep(1); 
                if (!validateContact()) {
                  console.log('Contact validation failed');
                }
                else {
                  console.log('Contact validation passed');
                  UpdateBookingCustomerDetailsAndContinue();
                }
              }}>{`${
                // window.WIT_T("Continue to payment")
                `Continue to payment`
                } · ${totalFormatedRate.symbolAndPrice}`
                // €${total.toFixed(2)}
              }</Button>

            {updateCustomerDetailsError && <div role="alert" style={{ display: 'flex', gap: 6, alignItems: 'flex-start', marginTop: 7 }}><Icon name="x" size={13} color="var(--wit-danger)" style={{ flex: 'none', marginTop: 1 }} /><span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--wit-danger)' }}>{
              updateCustomerDetailsError
            }</span></div>}
          </>
          :
          <>

            {
              (
                checkout.payWith === "debit-credit-card"
                ||
                checkout.payWith === "paypal"
              ) &&
              <>
                <Button
                  className="pay-now-or-resever-confirmed-now"
                  variant="accent"
                  size="lg" fullWidth
                  loading={checkout.processing}
                  leftIcon={
                    // reserved 
                    checkout.whenToPay === "payment-later-reserve-now"
                      ? 'calendar' : 'lock'}
                  onClick={() => {
                    // if (!validateCard()) { window.WIT_TRACK && window.WIT_TRACK('checkout_error', { step: 'card' }); return; } if (!payErr && window.WIT_QA && window.WIT_QA.payDeclined) { setPayErr(true); window.WIT_TRACK && window.WIT_TRACK('payment_declined'); return; } completeBooking(pay); 
                    confirmTheBookingWithCard()

                  }}>{
                    // reserved 
                    checkout.whenToPay === "payment-later-reserve-now"
                      ? `Reserve now · ${
                      // D.CUR.fmt2(0)
                      `${totalFormatedRate.symbol}${0.00}`
                      } today` : `Pay ${totalFormatedRate.symbolAndPrice} securely`}</Button>

                {
                  errorMessage && <div role="alert" style={{ display: 'flex', gap: 6, alignItems: 'flex-start', marginTop: 7 }}><Icon name="x" size={13} color="var(--wit-danger)" style={{ flex: 'none', marginTop: 1 }} /><span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--wit-danger)' }}>
                    {errorMessage}
                  </span></div>
                }

              </>
            }

            {
              (
                checkout.payWith === "apple-google-pay"
                || 1
              ) && (
                <>
                  <div>

                    {
                      <>
                        <ExpressCheckoutElement
                          options={optionsExpressCheckoutElement}
                          onReady={() => {
                            console.log('Express Checkout element mounted successfully.');
                          }}
                          onAvailablePaymentMethodsChange={(event: any) => {
                            // This gives you the exact object containing what is active (e.g., { applePay: true, googlePay: false })
                            console.log('Available payment methods updated:', event.availablePaymentMethods);
                          }}
                          onClick={(event: any) => {
                            console.log('Wallet button clicked:', event.expressPaymentType);
                            event.resolve();
                          }}
                          onCancel={() => {
                            console.log('User cancelled or closed the wallet sheet.');
                          }}
                          onConfirm={async (event: any) => {
                            console.log('Payment authorization confirmed. Processing token...', event);

                            if (elements === null || stripe === null) return;

                            try {
                              // 1. Create the payment method from the elements instance (Google Pay data)
                              const { error, paymentMethod } = await stripe.createPaymentMethod({
                                elements,
                              });

                              if (error) {
                                console.error("Failed to create payment method:", error.message);
                                return;
                              }

                              if (paymentMethod) {
                                // 2. YOU GOT IT! This is your Payment Method ID (e.g., pm_12345...)
                                const paymentMethodId = paymentMethod.id;
                                console.log("Success! Payment Method ID:", paymentMethodId);

                                const stripeCustomerId_details = await getStripeCustomerId_ByBooking(booking_parent_id as string);

                                const details_setPaymentMethod = await attachPaymentMethodToCustomer(
                                  stripeCustomerId_details as {
                                    stripe_customer_id: string;
                                  },
                                  // paymentMethodIntentDetails,
                                  paymentMethod.id,
                                  auth.user
                                );
                                if (details_setPaymentMethod.ok !== true) {
                                  setErrorMessage(details_setPaymentMethod.message);
                                  // setLoading(false);
                                  dispatch(setProcessing(false))
                                  return;
                                };

                                const resultAttachPMToBooking = await AttachDefaultPaymentForBooking(
                                  booking_parent_id as string,
                                  // setupIntent?.payment_method as string,
                                  paymentMethod.id,
                                  auth.user
                                );
                                if (resultAttachPMToBooking.ok !== true) {
                                  setErrorMessage(resultAttachPMToBooking.message)
                                  // setLoading(false);
                                  dispatch(setProcessing(false))
                                  return;
                                }

                                await bookTheExperience();


                              }
                            } catch (err) {
                              console.error("An unexpected error occurred:", err);
                            }


                          }}
                        />
                      </>
                    }

                    {
                      errorMessage && (
                        <div style={{ color: 'var(--wit-error-text)', fontSize: 12, marginTop: 8 }}>
                          {errorMessage}
                        </div>
                      )
                    }

                  </div>
                </>
              )
            }

          </>
      }
      <div style={{ textAlign: 'center', fontSize: 11.5, color: 'var(--color-text-subtle)', marginTop: 8, display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span style={{ fontWeight: 600, color: 'var(--wit-success-text)' }}>{isToday ? 'Instant confirmation' : 'Free cancellation'}</span><span>·</span><span>Protected by encryption</span>
      </div>
      <div style={{ textAlign: 'center', fontSize: 11, lineHeight: 1.5, color: 'var(--color-text-subtle)', marginTop: 5 }}>By continuing you agree to our <a onClick={() => {
        // window.WIT_NAV && window.WIT_NAV('legal', { doc: 'terms', from: 'checkout' })
      }} style={{ color: 'var(--wit-navy-600)', textDecoration: 'underline', cursor: 'pointer' }}>Terms</a> and <a onClick={() => {
        // window.WIT_NAV && window.WIT_NAV('legal', { doc: 'privacy', from: 'checkout' })
      }} style={{ color: 'var(--wit-navy-600)', textDecoration: 'underline', cursor: 'pointer' }}>Privacy Policy</a>.</div>
    </Fragment>;
  }

  return (
    <>
    </>
  )
}