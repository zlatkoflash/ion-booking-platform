import { HeaderHomeTemplate } from "@/components-tailwind/headers/HeaderHome";
import { SavedScreenWrap } from "./components/Saved";
import { getApiData } from "@/utils/api";
import { ITourThumbnail } from "@/utils/interface-frontend";

export default async function Page() {

  const savedPageData = await getApiData<{
    ok: boolean,
    message: string,
    tours: ITourThumbnail[]
  }>("/booking-client/page-content-saved-walks", "POST", {}, "authorize", "application/json");

  // console.log("savedPageData::::", savedPageData);

  return <>
    <div style={{ height: '100%', position: 'relative', display: 'flex', flexDirection: 'column', background: 'var(--color-surface)' }}>

      <HeaderHomeTemplate />
      <SavedScreenWrap tours={savedPageData.tours} />

    </div>

  </>
}