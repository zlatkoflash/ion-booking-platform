"use client";

import HeaderHome from "@/components/headers/HeaderHome";
import BookingAndRefundsHeading from "@/app/[locale]/Client/BookingsAndRefunds/components/BookingAndRefundsHeading";
import NoContentIllustration from "@/app/[locale]/Client/BookingsAndRefunds/components/NoContentIllustration";
import { useTranslations } from "next-intl";
import { HeaderHomeTemplate } from "@/components-tailwind/headers/HeaderHome";
import { NeedHelpWrap } from "@/components-tailwind/booking/need-help";
import { NewsletterWrap } from "@/components-tailwind/contact-forms/newsletter";
import { FooterWrap } from "@/components-tailwind/footers/footer";
import { NoResults404 } from "@/components-tailwind/cards/experiences";

export default function NotFound() {

  const tCommon = useTranslations("Common");

  return <>


      <HeaderHomeTemplate />
      <div data-scroll="wide">
        
        <NoResults404 />
        
        {
          /*<CitiesWrapper cities={homePageData.cities} />
        <TrendingWrap tours={homePageData.tours} />
        <AboutWrap />
        <PromisesWrap />
        <TrustBandWrap />
        <FaqWrap />
        <ReadyToWalkWrap />*/
        }
        <NeedHelpWrap />
        <NewsletterWrap />
        <FooterWrap />
      </div>

    {
      /*<HeaderHome />

    <BookingAndRefundsHeading title={tCommon("not_found.title")} />
    <NoContentIllustration
      type="page-not-found"
      title={tCommon("not_found.title2")}
      paragraph={tCommon("not_found.paragraph")}

    />*/
    }

  </>
}
