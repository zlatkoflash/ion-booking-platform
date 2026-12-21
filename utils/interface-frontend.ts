import { IBookingParticipants } from "@/redux/booking/bookingSlice";
import { EBookingStatus, EBookingTypeKind, ECurrency, ETourCategory, IBookingTypeDetails, IInvoiceItem, IKeyPhoto } from "./interface-database";
import { IBookedPassangersForUpdate } from "./interface-bokun";

export interface ICityThumbnail {
  name: string;
  status: 'live' | 'soon';
  label: string;
  cta: string;
  image: string;
}


export interface ITourThumbnail {
  id: string;
  id_db: string;
  experience_id: number;
  image: string;
  badge: {
    label: string;
    tone: "neutral" | "success" | "danger" | "warning" | "info" | "brand" | "onImage" | undefined;
    icon: string;
    dot?: boolean;
  };
  location: string;
  city: string;
  rating: {
    score: number;
    count: number;
  };
  title: string;
  shortTitle: string;
  description: string;
  duration: string;
  price: string;
  guided: boolean;
  capacity: number;
  gallery: string[];
  highlights: string[];
  included: string[];
  notIncluded: string[];
  route: Array<{
    n: number;
    geo: [number, number];
    name: string;
    d: string;
    top?: boolean;
  }>;
  goodToKnow: string[];
  meeting: {
    name: string;
    photo: string;
    address: string;
    note: string;
  };
  wished: boolean;
  category: ETourCategory;

  free_cancellation: boolean;
  reserved_entry: boolean;
  small_group: boolean;
  vip_group: boolean;
  private_group: boolean;
}


export interface IBooking {
  ref: string;
  booking_id: string;
  tourId: string;
  date: string;
  dateYYYYMMDD: string;
  party: string;
  status: EBookingStatus;
  reviewed: boolean;
  datetime_reserved_expiration: string;
  // due: string; // ex: €118.00
  timeString: string;

  bookingType: EBookingTypeKind;
  bookingTypeDetails: IBookingTypeDetails;

  rate_id: number;
  time_slot_id: number;
  participants: IBookingParticipants;

  cancellable: boolean;
  updatable: boolean;

  invoice_items: IInvoiceItem[];

  date_charging: string;
  date_start_ms: number;

  paid_initial: boolean;

  price: number;
}

export interface IFrontendRate {
  id: number;
  title: string;
  pricingCategoryIds: number[];
  startTimeIds: number[];
}

export interface ITimeSlotForOption {
  time: string;
  left: number;
  cap: number;
  soldOut: boolean;
  tag: string | null;
  departed?: boolean;
  soon?: boolean;
  startTimeId: number;
  mins: number;
}

export interface IFrontendRateWithPrices {
  rateId: number;
  Price_ADULTS: number;
  Price_CHILDREN: number;
  Price_INFANTS: number;
  PricingCategory_ADULTS: number;
  PricingCategory_CHILDREN: number;
  PricingCategory_INFANTS: number;
}

export interface IFrontendAvailabilitySlot {
  defaultRateId: number;
  startTimeId: number;
  startTimeLabel: string;
  availabilityCount: number;
  bookedParticipants: number;
}



export interface IBookingPrice {
  total: number;
  total100: number;
  items: {
    pricingCategoryId: number;
    quantity: number;
    unitPrice: number;
    unitPriceUpdated: number;
    title: string;
  }[]
}





export interface ICartListItemBooking {
  id: string; // id of the booking
  dateLabel: string; // Tue, Nov 17
  time: string; // 10:30
  party: string; // 2 Adults, 1 Child
  title: string;
  photo: IKeyPhoto;
  type: EBookingTypeKind; // private 
  label: string; // English tour, or other label based on the rate
  tour_slug: string;

  dateStartMS: number;
  date: string; // YYYY-MM-DD
  time_id: number;
  rate_id: number;
  party_object: IBookingParticipants;
  iStartToday: boolean;
  earliestActivityStartToday: boolean;
  status: EBookingStatus;

  confirmation_code: string;
  confirmation_code_product: string;

  passangersInfo: IBookedPassangersForUpdate[];
}
export interface ICartListItemFrontend {
  title: string;
  price: IBookingPrice;
  // tourFrontend: ITourThumbnail;
  // bookingFrontend: IBooking;
  booking: ICartListItemBooking;
  bookingForCard: IBooking;
  tour: ITourThumbnail;
}
export interface ICartFrontend {
  items: ICartListItemFrontend[];
  total: number;
  lastItem: ICartListItemFrontend | null;
}





export interface ICurrencyRateItem {
  date: string;
  base: ECurrency;
  quote: ECurrency;
  rate: number;
}