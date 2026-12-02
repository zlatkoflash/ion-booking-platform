import { HeaderHomeTemplate } from "@/components-tailwind/headers/HeaderHome";
import CartScreenWrapper from "./Cart";
import { getCartSessionId } from "@/utils/cart-server";
import { getCartDetails } from "@/utils/cart";

export default async function Page(){
  

  const cart_session_id = await getCartSessionId();
  const cartDetails = await getCartDetails(cart_session_id);
  console.log("cartDetails::::", cartDetails);

  
  return <>
  
    <HeaderHomeTemplate />
    <CartScreenWrapper cart={cartDetails.cart} />

  </>


}