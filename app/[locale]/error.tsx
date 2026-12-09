"use client";

// import HeaderHome from "@/components/headers/HeaderHome";
// import BookingAndRefundsHeading from "./Client/BookingsAndRefunds/components/BookingAndRefundsHeading";
// import NoContentIllustration from "./Client/BookingsAndRefunds/components/NoContentIllustration";
import { useTranslations } from "next-intl";
import { HeaderHomeTemplate } from "@/components-tailwind/headers/HeaderHome";
import { NoResults404, NoResults500 } from "@/components-tailwind/cards/experiences";
import { NeedHelpWrap } from "@/components-tailwind/booking/need-help";
import { NewsletterWrap } from "@/components-tailwind/contact-forms/newsletter";
import { FooterWrap } from "@/components-tailwind/footers/footer";

export default function ErrorPage() {

  const tCommon = useTranslations("Common");
  console.log("Error page!!!");

  return <>

      {
        // <HeaderHomeTemplate />
      }

      <div data-scroll="wide">
        
        <NoResults500 />
        
        {
          /*<CitiesWrapper cities={homePageData.cities} />
        <TrendingWrap tours={homePageData.tours} />
        <AboutWrap />
        <PromisesWrap />
        <TrustBandWrap />
        <FaqWrap />
        <ReadyToWalkWrap />*/
        }
        {
          /*<NeedHelpWrap />
        <NewsletterWrap />
        <FooterWrap />*/
        }
      </div>

    {
      /*<HeaderHome />

    <BookingAndRefundsHeading title={tCommon("error_page.title")} />
    <NoContentIllustration
      type="error"
      title={tCommon("error_page.title2")}
      paragraph={tCommon("error_page.paragraph")}
      button={{
        label: tCommon("error_page.button"),
        onClick: () => {
          window.location.reload();
        }
      }}
    />*/
    }
  </>
}