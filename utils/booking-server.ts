import { getApiData } from "./api";
import { IBookingTimeActivitySlot } from "./interface-booking";
import { IBookingTypeDetails, IDBBookingDetails } from "./interface-database";
import { IFrontendAvailabilitySlot } from "./interface-frontend";
import { getLoggedUser } from "./supabaseServer";

// export const LoadTheSlotsForTheDate = async (
export const LoadSlots = async (
  payload:{
    date: string;
    tourSlug: string;
    // activeTimeSlot: IBookingTimeActivitySlot | null;
    // experience_id: string;
  }
): Promise<{
  ok: boolean;
  message: string;
  bookingTypes: IBookingTypeDetails[];
  availabilities: IFrontendAvailabilitySlot[];
}> => {

    const user = await getLoggedUser()

    // setLoading(true);
    const Data = await getApiData<{
      ok: boolean;
      message: string;
      bookingTypes: IBookingTypeDetails[];
      availabilities: IFrontendAvailabilitySlot[];
    }>(
      '/booking-public/get-availabilities',
      "POST",
      /*{
        dateFor: payload.date,
        api_experience_id: payload.experience_id,
        defaultRateId: payload.activeTimeSlot?.defaultRateId
      },*/
      payload,
      user ? "authorize" : "not-authorize"
    );
    // console.log("New loaded slots:", slots);
    // setLocalSlots(slots.slots);
    // setLoading(false);
    return Data;
  }