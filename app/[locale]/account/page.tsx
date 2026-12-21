import { AccountWrap } from "@/components-tailwind/account/Account";
import ModalEditAccount from "@/components-tailwind/account/ModalEditAccount";
import { VoucherChooserWrap } from "@/components-tailwind/booking/Voucher";
import { HeaderHomeTemplate } from "@/components-tailwind/headers/HeaderHome";
import { getApiData } from "@/utils/api";
import { IPaymentMethodRecord } from "@/utils/interface-database";
import { IBooking, ITourThumbnail } from "@/utils/interface-frontend";
import { getLocale } from "next-intl/server";

export default async function Page() {

  const language = await getLocale();

  const details = await getApiData<{
    ok: boolean;
    message: string;
    pastBookings: IBooking[],
    upcomingBookings: IBooking[],
    tours: ITourThumbnail[],
    count_upcoming: number;
    count_past: number;
    payment_method: IPaymentMethodRecord | null;
  }>("/booking-client/page-content-account", "POST", {
    language: language
  }, "authorize", "application/json");

  // console.log("details acount booking:::", details);

  return <>
    <div style={{ height: '100%', position: 'relative', display: 'flex', flexDirection: 'column', background: 'var(--color-surface)' }}>
      <HeaderHomeTemplate />
      <AccountWrap
        pastBookings={details.pastBookings}
        upcomingBookings={details.upcomingBookings}
        tours={details.tours}
        count_upcoming={details.count_upcoming}
        count_past={details.count_past}
        payment_method={details.payment_method}
      />
    </div>

    <VoucherChooserWrap />

    <ModalEditAccount />

  </>
}