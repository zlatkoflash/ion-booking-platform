import IconTextsYellowPanel from "@/components/buttons/IconTextsYellowPanel";
import MainFooter from "@/components/footers/MainFooter";
import HeaderHome from "@/components/headers/HeaderHome";
import HeroHome from "@/components/heroes/HeroHome";
import CitySkeleton from "@/components/preloading-skeletons/CitiesSkeleton";
import BlueGridWithIcons from "@/components/sections/BlueGridWithIcons";
import ContentPhoto from "@/components/sections/ContentPhoto";
import SectionContainerCards from "@/components/sections/SectionContainerCards";
import SubscribeBanner from "@/components/sections/SubscribeBanner";
import TravellersStories from "@/components/sections/TravellersStories";
import SliderCities from "@/components/sliders/SliderCities";
import SliderExperiences from "@/components/sliders/SliderExperiences";
import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { Suspense } from "react";
import SliderCitiesAsync from "./page-components/SliderCitiesAsync";
import SliderExperiencesAsync from "./page-components/SliderExperiencesAsync";
import SiteHeader, { HeaderHomeTemplate } from "@/components-tailwind/headers/HeaderHome";
import { HeroWrap } from "@/components-tailwind/heroes/hero";
import { SearchSheetWrap } from "@/components-tailwind/filters/search-activities";
import {
  CitiesWrapper,
  // ICityThumbnail 

} from "@/components-tailwind/cards/cities";
import {
  // ITourThumbnail, 
  TrendingWrap

} from "@/components-tailwind/cards/experiences";
import { AboutWrap, FaqWrap, PromisesWrap, TrustBandWrap } from "@/components-tailwind/about/about-sections";
import { ReadyToWalkWrap } from "@/components-tailwind/booking/booking";
import { NeedHelpWrap } from "@/components-tailwind/booking/need-help";
import { NewsletterWrap } from "@/components-tailwind/contact-forms/newsletter";
import { FooterWrap } from "@/components-tailwind/footers/footer";
import { getApiData } from "@/utils/api";
import { ICityThumbnail, ITourThumbnail } from "@/utils/interface-frontend";
import { getLoggedUser } from "@/utils/supabaseServer";

export default async function Home() {

  // const tHome = await getTranslations("TemplateHome");
  // const tCommon = await getTranslations("Common");
  const userAuth = await getLoggedUser()
  // const tCommon = (s: string) => { return "" }

  const homePageData = await getApiData<{
    ok: boolean;
    cities: ICityThumbnail[];
    tours: ITourThumbnail[];
  }>("/booking-public/page-data-home", "POST", {},
    // "not-authorize", 
    userAuth !== null ? "authorize" : "not-authorize",
    "application/json");

  // console.log("homePageData::::", homePageData);

  return (
    <>
      {
        // <HeaderHome />
      }
      <HeaderHomeTemplate />
      {
        // <HeroHome />
      }
      <HeroWrap />

      <div data-scroll="wide">
        <CitiesWrapper cities={homePageData.cities} />
        <TrendingWrap tours={homePageData.tours} />
        <AboutWrap />
        <PromisesWrap />
        <TrustBandWrap />
        <FaqWrap />
        <ReadyToWalkWrap />
        <NeedHelpWrap />
        <NewsletterWrap />
        <FooterWrap />
      </div>
      {
        /*<IconTextsYellowPanel />

      {
        // <SliderCities />
      }
      <Suspense fallback={
        <SliderCities items={[]} title={tCommon("where_will_you_walk_next")} subTitle={tCommon("what_other_travelers_are_booking_this_week")} />
      }>
        <SliderCitiesAsync />
      </Suspense>

      <Suspense>
        <SliderExperiencesAsync />
      </Suspense>

      <BlueGridWithIcons />

      <TravellersStories />

      <ContentPhoto
        badgesStrings={tHome.raw("content_photo.badges_strings")}
        title={tHome("content_photo.title")}
        paragraphs={tHome.raw("content_photo.paragraphs")}
        blueParagraph={tHome("content_photo.blue_paragraph")}
        buttonDetails={{
          label: tHome("content_photo.button_details.label"),
          link: "/OurGuides",
          addArrowOnTheEnd: true
        }}
      />

      <SubscribeBanner />


      <MainFooter />*/
      }



      {
        // <SearchSheetWrap />
      }
    </>
  );
}
