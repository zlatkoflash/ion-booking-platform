import { getBookedProductDetails, getReservedBookingDetails } from "@/utils/booking-client";
import { getLoggedUser } from "@/utils/supabaseServer";
import QRCode from 'qrcode';
import VaucherContent from "./VaucherContent";

export default async function VoucherPage(
  { params, searchParams }
    :
    { params: Promise<{ confirmationCode: string }>, searchParams: Promise<{ bid: string }> }
) {
  const { confirmationCode } = await params;

  // should be parent booking id, but in case is not, the backend will check if the booking is related to the parent booking
  const { bid } = await searchParams;



  const user = await getLoggedUser();

  /*const details = await getReservedBookingDetails({
    booking_id: bid,
    userAuth: user,
    locale: '',
    browserGuestId: '',
  })*/
  const details = await getBookedProductDetails({
    booking_id: bid,
    productConfirmationCode: confirmationCode
  });


  // console.log("details::::", details);

  if (!details.ok) {
    return <>Booking not found</>
  }


  /*const cartItem = details.checkout.items.find(item=>item.booking.confirmation_code_product === confirmationCode);

  if(!cartItem){
    return <>Booking not found</>
  }*/



  // const booking = cartItem.bookingForCard;
  // const tour = cartItem.tour;

  // Fetch booking from DB or build ref:
  const ref = confirmationCode || 'WIT';

  let srcQRCode = '';
  try {
    srcQRCode = await QRCode.toDataURL(ref, { width: 180, margin: 4 });
  } catch (err) {
    console.error(err);
  }


  return <>
    <VaucherContent QRCodeURL={srcQRCode} b={details.booking} tour={details.tour} witLogoUrl="" witQrSvg={null} />
  </>

}