import { getApiData } from "./api";
import { setCookieVar } from "./cookies";
import { ECurrency, IDBUser } from "./interface-database";



export async function UpdateUserDetails(/*payload: {
  details: Partial<IDBUser>,
  id: string
}*/userDetails: Partial<IDBUser>) {
  const details = await getApiData<{
    ok: boolean,
    message: string
  }>("/booking-client/update-user", "POST", {
    // details: payload.details,
    details: userDetails
    // id: payload.id
  }, "authorize", "application/json");

  console.log("UpdateUserDetails: details::::::::", details);

  return details;
}

// use only in client component not on server
export async function setCurrency(currency: ECurrency) {
  if (typeof window !== "undefined") {
    localStorage.setItem("currency", currency);
  }

  setCookieVar("currency", currency);
}