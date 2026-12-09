"use client";

import { Icon, SuitcaseIcon } from "@/components-tailwind/icons";
import { CartItem } from "@/components-tailwind/layout";
import { Button, PageShell } from "@/components-tailwind/shared";
import { setCartDetailsFrontend } from "@/redux/booking/bookingSlice";
import { setReserving30min } from "@/redux/booking/checkoutSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { useRouter } from "@/translations-engine/routing";
import { ProcessTheCartToReservedBooking } from "@/utils/booking-client";
import { RemoveTheCartItem } from "@/utils/cart";
import { EBookingTypeKind } from "@/utils/interface-database";
import { ICartFrontend, ICartListItemFrontend } from "@/utils/interface-frontend";
import { GetPriceByCurrency } from "@/utils/strings";
import { WIT_DATA } from "@/utils/template-demo-data";
import { useLocale } from "next-intl";
import { useEffect, useState } from "react";

function CartScreen({ onBack, onTour, onEdit, onCheckout, onExplore, cartFrontend }:{
  onBack: () => void;
  onTour: (tour: any) => void;
  onEdit: (item: any) => void;
  onCheckout: (
    // items: any[]
  ) => void;
  onExplore: () => void;
  cartFrontend: ICartFrontend;
}) {

  // const cart = useAppSelector((state) => state.booking.cart.details);
  const cart = cartFrontend;
  const cart_session_id = useAppSelector((state) => state.booking.cart.cart_session_id);
  const dispatch = useAppDispatch();
  const router = useRouter();
  const checkout = useAppSelector((state) => state.checkout);
  const rateState = useAppSelector((state) => state.controls.rate);
  const rateTotal = GetPriceByCurrency({
    decimals: 2,
    priceEuros: cart?.total || 0,
    rate: rateState.selectedRate,
  });

  const D = WIT_DATA;
  // const C = window.WIT_CART;
  // const fmt = (x:number) => D.CUR.fmt2(x);
  // const [items, setItems] = useState(() => (C ? C.all() : []));
  // const [items, setItems] = useState([]);
  // const items = cart?.items || [];
  // console.log("cart:::", cart);
  // console.log("items::::", items);
  // useEffect(() => (C ? C.subscribe(() => setItems(C.all())) : undefined), []);
  // const [, tick] = useState(0);
  // useEffect(() => { const f = () => tick(t => t + 1); window.addEventListener('wit:qa', f); return () => window.removeEventListener('wit:qa', f); }, []);
  // const stateOf = (it) => (C && C.stateOf ? C.stateOf(it) : 'ok');
  // const stateOf = (it:any) => ('ok');
  // const rows = items.map(it => { const st = stateOf(it); return { it: st === 'repriced' && it.prevTotal == null ? Object.assign({}, it, { prevTotal: Math.round(it.totalNum / 1.08 * 100) / 100 }) : it, st }; });
  // const rows:ICartListItemFrontend[] = items;
  // const blocked = rows.filter(r => r.st === 'unavailable').length;
  const blocked = 0;
  // const payable = items.filter(it => stateOf(it) !== 'unavailable');
  // const payable:any[] = [];
  // const payable = items;
  // const pricing = C ? C.pricing(items) : { subtotal: 0, discount: 0, total: 0, eligible: [] };
  const pricing = { subtotal: cart?.total || 0, discount: 0, total: cart?.total || 0, eligible: [] };
  // const disc = {}; 
  // (pricing.eligible || []).forEach((u:any) => { disc[u] = true; });
  // const suggestions = D.FLORENCE_MORE.concat(D.FLORENCE_ICONS).filter((x:any) => !items.some((i:any) => i.tourId === x.id)).slice(0, 2);
  const suggestions:any[] = [];
  // const empty = items.length === 0;
  const empty = cart?.items.length === 0;
  /*const edit = (it:any) => { 
    // window.WIT_TRACK && window.WIT_TRACK('cart_edit_open', { tour: it.title }); (onEdit || onTour)(D.ALL_TOURS[it.tourId], it); 
  };*/
  // const discounted = !!disc[it.uid];
  const discounted = false;
  const typesLabels = {
    "default": "Standard",
    "private": "Private",
    "small": "Small group",
    "vip": "VIP"
  };

  const [removeLoading, setRemoveLoading] = useState("");
  const DoRemoveCartItem = async (item:ICartListItemFrontend)=>{
    // item.booking.
    setRemoveLoading(item.booking.id);
    const details = await RemoveTheCartItem({
      cart_session_id: cart_session_id,
      booking_id: item.booking.id
      // activityBookingId: item.booking?.id
    });
    if(details.ok){
      dispatch(setCartDetailsFrontend({
        details: details.cart as ICartFrontend
      }));
    }
    setRemoveLoading("");
  }

  console.log("rateState.selectedRate::::", rateState.selectedRate);

  const priceRateDiscount = GetPriceByCurrency({
    decimals: 2,
    priceEuros: pricing.discount,
    rate: rateState.selectedRate,
  });
  console.log("priceRateDiscount:::::", priceRateDiscount);

  const totals = !empty && (
    <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 lg:p-5">
      <div className="mb-1 hidden text-[15px] font-extrabold text-navy-800 lg:block">Order summary</div>
      <div className="flex justify-between py-1 text-[13px]"><span className="text-slate-600">Subtotal · {
        // payable.length
        cart?.items.length
      } walk{
        // payable.length !== 1 ? 's' : ''
        cart?.items.length !== 1 ? 's' : ''
        }</span><span className="font-bold text-navy-800">{
          // fmt(pricing.subtotal)
          rateTotal.symbolAndPrice
          }</span></div>
      {pricing.discount > 0 && <div className="flex justify-between py-1 text-[13px] font-bold text-success-text"><span>Promotion</span><span>−{
        // fmt(pricing.discount)
        priceRateDiscount.symbolAndPrice
      }</span></div>}
      {blocked > 0 && <div className="flex justify-between py-1 text-[12.5px] font-semibold text-slate-600"><span>{blocked} walk{blocked > 1 ? 's' : ''} waiting for a new time</span><span>—</span></div>}
      <div className="mt-1 flex justify-between border-t border-dashed border-slate-200 pb-0.5 pt-2 text-[14.5px] font-extrabold text-navy-800"><span>Total</span><span>{
      // fmt(pricing.total)
      rateTotal.symbolAndPrice
      }</span></div>
      <div className="mt-0.5 text-[11.5px] text-slate-600">Includes VAT · free cancellation on every walk</div>
      <div className="mt-3 hidden flex-col gap-1.5 lg:flex">
        <Button 
          variant="accent" 
          loading={checkout.reserving30min.loading}
          size="lg" fullWidth rightIcon="arrow-right" disabled={
          // payable.length === 0
          cart?.items.length === 0
        } onClick={() => { 
          //window.WIT_TRACK && window.WIT_TRACK('cart_checkout', { walks: payable.length, total: pricing.total }); onCheckout(payable); 
          // router.push(`/checkout`)
          // onCheckout(payable);
          onCheckout()
        }}>{`Proceed to checkout · ${
          // fmt(pricing.total)
          rateTotal.symbolAndPrice
          }`}</Button>
        <Button variant="ghost" size="md" fullWidth onClick={onExplore}>Continue exploring</Button>
        {blocked > 0 && <div className="text-center text-[11.5px] font-semibold text-slate-600">Walks without an open time stay in your cart but aren't charged.</div>}
      </div>
    </div>
  );

  return (
    <PageShell title="Your cart" icon={<SuitcaseIcon size={18} />} meta={!empty ? `· ${
      // items.length
      cart?.items.length
    } walk${
      // items.length > 1 ? 's' : ''
      cart?.items!==undefined && cart?.items?.length > 1 ? 's' : ''
    }` : null} onBack={onBack} column="wide" padBottom={empty ? 24 : 170}
      bottom={!empty && (
        <div className="lg:hidden">
          <Button 
            variant="accent" 
            size="lg" 
            loading={checkout.reserving30min.loading}
            fullWidth rightIcon="arrow-right" disabled={
            // payable.length === 0
            cart?.items.length===0
          } 
          onClick={() => { 
            
            // window.WIT_TRACK && window.WIT_TRACK('cart_checkout', { walks: payable.length, total: pricing.total }); 
            // onCheckout(payable); 
            onCheckout();

          }}>{`Proceed to checkout · ${
            // fmt(pricing.total)
            rateTotal.symbolAndPrice
            }`}</Button>
          <Button variant="ghost" size="md" fullWidth style={{ marginTop: 6 }} onClick={onExplore}>Continue exploring</Button>
        </div>
      )}
      
      >
      {empty ? (
        <div className="px-8 pt-16 text-center lg:pt-24">
          <div className="mx-auto mb-4 flex h-[72px] w-[72px] items-center justify-center rounded-full bg-slate-100"><SuitcaseIcon size={30} color="var(--wit-gray-500)" /></div>
          <div className="text-[18px] font-extrabold text-navy-800">Your cart is empty</div>
          <p className="mx-auto mb-[18px] mt-1.5 max-w-[260px] text-[14px] leading-normal text-slate-600">Pick a walk, choose your date and time, and it lands here — book several in one checkout.</p>
          <Button variant="accent" size="lg" rightIcon="arrow-right" onClick={onExplore}>Explore Florence walks</Button>
        </div>
      ) : (
        <div className="px-5 pt-4 md:px-0 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-10 xl:grid-cols-[minmax(0,1fr)_420px]">
          <div className="min-w-0">
            <div className="flex flex-col gap-2.5">
              {// rows.map(
              cart?.items.map(
                /*({ it, st }:{
                it: ICartListItemFrontend;
                st: string;
              }*/(item:ICartListItemFrontend, index:number) => { 
                return <CartItem 
                // key={it.uid} 
                key={item.booking.id}
                removing={removeLoading === item.booking.id}
                item={{
                  dateLabel: item.booking.dateLabel,
                  time: item.booking.time,
                  party: item.booking.party,
                  title: item.booking.title,
                  image: item.booking.photo.thumbnail,
                  totalNum: item.price.total,
                  option: typesLabels[item.booking.type],
                  rateLabel: item.booking.label,
                }} 
                state={"ok"} 
                discounted={
                  discounted
                } 
                // fmt={fmt} 
                onEdit={() => {
                  // edit(it)
                  router.push(`/tour/${item.booking.tour_slug}?${new URLSearchParams({
                    date: item.booking.date,
                    time: item.booking.time_id.toString(),
                    rate: item.booking.rate_id.toString(),
                    option: item.booking.type,
                    cadults: item.booking.party_object.adults.toString(),
                    cchildren: item.booking.party_object.children.toString(),
                    cinfants: item.booking.party_object.infants.toString(),
                    edit: item.booking.id
                  }).toString()}`);
                }} 
                onRemove={() => {
                  
                  // C && C.remove(it.uid)} onAccept={() => C && C.update(it.uid, { prevTotal: undefined })
                  DoRemoveCartItem(item);

                }} />
              })}
            </div>
            {!D.CUR.eur() && <div className="mt-3 text-[12.5px] font-semibold text-slate-600">Prices shown at an indicative rate — charged in euro.</div>}
            {/* pair it with… */}
            {suggestions.length > 0 && (
              <div className="pt-5">
                <div className="text-[12px] font-bold uppercase tracking-[.08em] text-yellow-700">Pair it with</div>
                <div className="mt-2 grid gap-2.5 md:grid-cols-2">
                  {suggestions.map(x => {
                    const p = Number(String(x.price).replace(/[^0-9.]/g, '')) || 0;
                    const ratePerPerson = GetPriceByCurrency({
                      decimals: 2,
                      priceEuros: p,
                      rate: rateState.selectedRate,
                    });
                    return (
                      <div key={x.id} onClick={() => onTour(x)} className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 bg-white p-2.5 shadow-xs hover:border-slate-300">
                        <img src={x.image} alt="" loading="lazy" className="h-14 w-14 flex-none rounded-md object-cover" />
                        <div className="min-w-0 flex-1">
                          <div className="line-clamp-2 text-[13.5px] font-bold leading-snug text-navy-800">{x.shortTitle || x.title}</div>
                          <div className="mt-0.5 text-[12.5px]"><span className="font-extrabold text-navy-800">{
                          // fmt(p)
                          ratePerPerson.symbolAndPrice
                          }</span><span className="ml-1 text-slate-600">pp</span></div>
                        </div>
                        <Icon name="chevron-right" size={18} color="var(--wit-gray-400)" style={{ flex: 'none' }} />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            <div className="mt-4 lg:hidden">{totals}</div>
          </div>
          <aside className="hidden lg:block"><div className="sticky top-6">{totals}</div></aside>
        </div>
      )}
    </PageShell>
  );
}


export default function CartScreenWrapper({cart}: {cart: ICartFrontend}){

  const cartState = useAppSelector((state) => state.booking.cart);
  const dispatch = useAppDispatch();
  const router = useRouter();
  const locale = useLocale();
  const auth = useAppSelector((state) => state.auth);

  useEffect(()=>{
    dispatch(setCartDetailsFrontend({
      details: cart
    }));
  }, [cart])

  const reserveTheCart30minDo = async () => {
    // TODO: Implement reservation logic
    dispatch(setReserving30min({
      loading: true,
      error: null
    }));

    const details = await ProcessTheCartToReservedBooking(
      {
        userAuth: auth.user,
        browserGuestId: auth.browser_user_id || "",
        cart_session_id: cartState.cart_session_id || "",
        locale: locale
      }
    );

    if(!details.ok){
      dispatch(setReserving30min({
        error: details.message
      }));
      dispatch(setReserving30min({
        loading: false,
        // error: null
      }));
    }
    else{
      router.push(`/checkout?bid=${details.booking.id}`);
    }

  }

  if(cartState.cartDetails===null)return <></>

  return <CartScreen 
    cartFrontend={cart}
    onBack={() => {}}
    onTour={() => {}}
    onEdit={() => {}}
    onCheckout={() => {
      // router.push('/checkout');
      reserveTheCart30minDo();
    }}
    onExplore={() => {
      router.push('/experiences-search');
    }}
  />;

}
