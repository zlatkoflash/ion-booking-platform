import { getLoggedUser } from "@/utils/supabaseServer";
import CheckoutWrap from "./Checkout";
import { getReservedBookingDetails } from "@/utils/booking-client";
import { VoucherChooserWrap } from "@/components-tailwind/booking/Voucher";
import { ECheckoutStep, TPayWithMethod, TWhenToPay } from "@/redux/booking/checkoutSlice";

export default async function (
  {searchParams}: {searchParams: Promise<{
    bid: string
    payWith?: string
    step?: string
    whenToPay?: string
  }>}
){
  
  const {bid, payWith, step, whenToPay} = await searchParams;
  const user = await getLoggedUser();
  const checkoutDetails = await getReservedBookingDetails(
    {
      booking_id: bid,
      userAuth: user,
      locale: "", // no need for now
      browserGuestId: "" // no need for rnow
    }
  );

  // checkoutDetails.

  console.log("checkoutDetails:::::", checkoutDetails);
  
  return <>
    <CheckoutWrap 
      creationMilliseconds={checkoutDetails.creationMilliseconds}
      details={checkoutDetails.checkout}
      booking_parent_id={bid}
      dateTill_fullBookingCancellationCanBeDone={checkoutDetails.dateTill_fullBookingCancellationCanBeDone}
      customer={checkoutDetails.customer}
      booking={checkoutDetails.booking}
      existingPaymentMethod={checkoutDetails.paymentMethod}
      // booking={}
      passangersInfo={checkoutDetails.passangersInfo}
      detailsStates={{
        payWith: (payWith ? payWith : "apple-google-pay" ) as TPayWithMethod,
        step: (step ? Number(step) : ECheckoutStep.CONTACT_DETAILS) as ECheckoutStep,
        whenToPay: (whenToPay ? whenToPay : "payment-type-pay-now" ) as TWhenToPay,
      }}
      />
      
    <VoucherChooserWrap />
  </>


}