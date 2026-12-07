import { HeaderHomeTemplate } from "@/components-tailwind/headers/HeaderHome";
import TourDetailWrap from "./TourDetail";
import { getApiData, LoadJSONCache } from "@/utils/api";
import { IFrontendAvailabilitySlot, IFrontendRate, IFrontendRateWithPrices, ITourThumbnail } from "@/utils/interface-frontend";
import { getLoggedUser } from "@/utils/supabaseServer";
import { IBookingTypeDetails, EBookingTypeKind } from "@/utils/interface-database";
import { IBokunBookingRate, IBokunBookingStartTime } from "@/utils/interface-bokun";
import { IBookingTimeActivitySlot } from "@/utils/interface-booking";
import { CupolinoSheetWrap } from "../../help/help";
import HydrateWithSlots from "./HydrateWithSlots";

export default async function Page(
  { params, searchParams }: {
    params: Promise<{
      slug: string;
    }>;
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
  }
) {

  const paramsFor = await params;
  const searchParamsFor = await searchParams;

  const date = searchParamsFor.date || (new Date()).toISOString().split('T')[0];
  const rate = searchParamsFor.rate || null;
  const option = searchParamsFor.option || EBookingTypeKind.DEFAULT;
  const time = searchParamsFor.time || null;

  const cadults = Number(searchParamsFor.cadults || 2);
  const cchildren = Number(searchParamsFor.cchildren || 0);
  const cinfants = Number(searchParamsFor.cinfants || 0);

  const edit = searchParamsFor.edit || null;

  const slug = paramsFor.slug;
  // const user = await getLoggedUser();

  /*const data = await getApiData<{
    ok: boolean;
    message: string;
    tour: ITourThumbnail;
    bookingTypes: IBookingTypeDetails[];
    rates: IFrontendRate[];
    times: IBokunBookingStartTime[];
    availabilities: IFrontendAvailabilitySlot[];
    prices: IFrontendRateWithPrices[];
  }>(
    "/booking-public/page-data-tour", 
    "POST", 
    {
      slug: slug,
      date: date,
      rate: rate
    }, 
    user!==null ? "authorize" : "not-authorize", 
    "application/json"
  );*/

  const data = await LoadJSONCache<{
    ok: boolean;
    message: string;
    tour: ITourThumbnail;
    // bookingTypes: IBookingTypeDetails[];
    rates: IFrontendRate[];
    times: IBokunBookingStartTime[];
    // availabilities: IFrontendAvailabilitySlot[];
    prices: IFrontendRateWithPrices[];
  } | null>(slug, "tours");

  // console.log("tour data:::::", data);
  // data.prices
  // data.times

  // data.times[0].;
  // data.availabilities[0];
  // data.rates[0];
  // console.log("data::::", data);

  // data.availabilities[0].startTimeId

  if(data===null){
    return <>Tour not found</>
  }

  return <>
    <HeaderHomeTemplate />
    <TourDetailWrap 
      selectedRateId={rate !== null ? Number(rate) : (data.rates.length>0?data.rates[0].id:null)}
      tour={data.tour} 
      // bookingTypes={data.bookingTypes} 
      selectedType={option as EBookingTypeKind}
      rates={data.rates}
      times={data.times}
      selectedTime={time? Number(time) : null}
      selectedDate={date as string}
      prices={data.prices}
      // availabilities={data.availabilities}
      participants={{
        adults: cadults as number,
        children: cchildren as number,
        infants: cinfants as number
      }}
      booking_id_for_editing={edit as string | null}
      />
    <CupolinoSheetWrap tour={data.tour} />
    <HydrateWithSlots tourSlug={slug} date={date as string} />
  </>
}