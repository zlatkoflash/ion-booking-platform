import { isUserLoggedIn } from "./supabaseServer";
import { ITourThumbnail } from "./interface-frontend";
import { getApiData } from "./api";

export async function LoadTourByUser(tourID: string):Promise<ITourThumbnail | null> {
  const userIsLoggedIn = await isUserLoggedIn();
  // console.log("userIsLoggedIn:::", userIsLoggedIn);
  if(userIsLoggedIn===true){
    // load the tour again with the details user data
    const details = await getApiData<{
      ok: boolean;
      tour: ITourThumbnail;
      message: string;
    }>(`/booking-client/get-tour`, "POST", {
      id: tourID
    }, "authorize", "application/json");

    // console.log("details tour::::", details);

    if(details.ok===true){
      return details.tour;
    }
  }
  return null;
}