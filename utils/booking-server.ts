import { getApiData } from "./api";
import { IBookingTimeActivitySlot } from "./interface-booking";
import { IDBBookingDetails } from "./interface-database";

export const LoadTheSlotsForTheDate = async (
  payload:{
    date: string;
    activeTimeSlot: IBookingTimeActivitySlot
     | null;
    experience_id: string;
  }
) => {
    // setLoading(true);
    const slots = await getApiData<{
      ok: boolean;
      slots: IBookingTimeActivitySlot[];
      message: string;
    }>(
      '/booking-public/get-availabilities',
      "POST",
      {
        dateFor: payload.date,
        api_experience_id: payload.experience_id,
        defaultRateId: payload.activeTimeSlot?.defaultRateId
      },
      "not-authorize"
    );
    // console.log("New loaded slots:", slots);
    // setLocalSlots(slots.slots);
    // setLoading(false);
    return slots;
  }