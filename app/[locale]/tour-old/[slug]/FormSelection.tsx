"use client";

import IconText from "@/components/buttons/IconText";
import PriceGroup from "@/components/typography/PriceGroup";
import SelectorDate from "./SelectorDate";
import SelectorTime from "./SelectorTime";
import SelectorParticipants from "./SelectorParticipants";
import CartItemsLines from "@/components/typography/CartItemsLines";
import TourFormSubmitButtons from "./TourFormSubmitButtons";
import FormSectionChecksItems from "./FormSectionChecksItemst";
import { EBookingStatus, IDBTourIncludeDetails } from "@/utils/interface-database";
import { IBookingTimeActivitySlot } from "@/utils/interface-booking";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { 
  // getPriceForCategory, 
  participantsCount 
} from "@/utils/booking-client";
import AvailableSlotsLabel from "./AvailableSlotsLabel";
import { updateUrlParam } from "@/utils/navigation";
import { setActiveTimeSlot, setFilterParticipantsCount, setPriceLoading } from "@/redux/booking/bookingSlice";
import { useTranslations } from "next-intl";

export default function FormSelectionTourDetails(
  {
    tour = null,
    initialSelectedDates = [],
    initialParticipants = {
      adults: 0,
      children: 0
    },
    slots = []
  }
    :
    {
      tour?: IDBTourIncludeDetails | null,
      initialSelectedDates?: string[],
      initialParticipants?: {
        adults: number;
        children: number;
      },
      slots: IBookingTimeActivitySlot[]
    }
) {

  const tCommon = useTranslations("Common");

  const selectedTimeSlot = useAppSelector((state) => state.booking.activeTimeSlot);
  const updateUrlParamFor = updateUrlParam();
  const dispatch = useAppDispatch()


  const startTimeSlot = useAppSelector((state) => state.booking.activeTimeSlot);
  const booked_product = useAppSelector((state) => state.booking.booked_product);


  let max_participants = 999;
  if (
    startTimeSlot !== null && booked_product !== null && booked_product.time_slot_id === startTimeSlot.startTimeId
    && (
      booked_product.status === EBookingStatus.RESERVED ||
      booked_product.status === EBookingStatus.CONFIRMED
    )
  ) {
    max_participants = startTimeSlot.availabilityCount + participantsCount(booked_product.count_participants);
  }
  else if (startTimeSlot !== null) {
    // max_participants = startTimeSlot.availabilityCount - tour.occupied_spots_count;
    max_participants = startTimeSlot.availabilityCount;
  }
  if (max_participants < 0) {
    max_participants = 0;
  }

  console.log("max_participants:::", max_participants);



  if (tour === null) {
    return <></>
  }





  return <>

    <form className="form-booking-selection">

      <PriceGroup price={tour.price as number}
        // discountPercent={tour.discount} 
        currencySign="€" type="price-group-for-tour-page" />



      {
        (selectedTimeSlot !== null && tour !== null) &&
        <AvailableSlotsLabel
          ocupiedSlots={tour.occupied_spots_count}
          availableSlotsFromTimeSlot={selectedTimeSlot?.availabilityCount || 0}
        />
      }


      {
        /*(
          selectedTimeSlot !== null && getPriceForCategory(
            tour,
            selectedTimeSlot,
            "children"
          ) < getPriceForCategory(
            tour,
            selectedTimeSlot,
            "adult"
          )
        ) &&
        <IconText iconType="ticket" text={tCommon("discounted_rates_for_kids")} type="label-for-form" />*/
      }


      <SelectorDate initialSelectedDates={initialSelectedDates} onUpdateDates={(dates: string[]) => {
        updateUrlParamFor([
          // "selectedDates", dates
          { paramName: "selectedDates", paramValue: dates }
        ], [
          //'participantsCount', 
          'timeSlot'
        ]);
        dispatch(setPriceLoading(true));
      }} />
      <SelectorTime
        isForExistingBooking={false}
        slots={slots}
        onUpdateTimeSlot={(timeslot: IBookingTimeActivitySlot) => {
          updateUrlParamFor(
            // "timeSlot", timeslot?.id as string
            [{ paramName: "timeSlot", paramValue: timeslot?.id as string }]
          );
          dispatch(setPriceLoading(true));
          dispatch(setActiveTimeSlot(timeslot))
        }} />
      <SelectorParticipants
        // initialParticipants={initialParticipants} 
        max_participants={max_participants}
        onUpdateParticipants={(participants) => {
          updateUrlParamFor(
            // "participantsCount", participants
            [{ paramName: "participantsCount", paramValue: participants }]
          );
          dispatch(setPriceLoading(true));
          dispatch(setFilterParticipantsCount(
            participants
          ));
        }}
      />

      {
        tour.booked_tours_yesterday > 5 &&
        <IconText iconType="info-circle-outline" type="info-form" text={`${tCommon("booked")} ${tour.booked_tours_yesterday} ${tCommon("times_yesterday")}`} />
      }

      <CartItemsLines />

      <TourFormSubmitButtons />

      <FormSectionChecksItems />

    </form>

  </>
}