"use client";

import { useTranslations } from "next-intl";
import { Container, cx } from "../grid";
import { Icon, SuitcaseIcon } from "../icons";
import LogoImage from '../../assets/images/logo-for-auth.png';
import { setSearchActivitiesOpen } from "@/redux/booking/bookingSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { setShowModalAuth } from "@/redux/auth/authSlice";
import { Link, usePathname, useRouter } from "@/translations-engine/routing";
import { logoutAction } from "@/redux/auth/authThunks";

export default function SiteHeader({
  active,
  onGo,
  onSearch,
  wishCount = 0,
  cartCount = 0,
  logoSrc,
  transparent
}: {
  active: string;
  onGo: (id: string) => void;
  onSearch: () => void;
  wishCount?: number;
  cartCount?: number;
  logoSrc: string;
  transparent: boolean;
}) {


  const tTemplate = useTranslations("TemplateClaude");

  const searchFilters = useAppSelector(state => state.booking.search_activities)
  const loggedUser = useAppSelector(state => state.auth.user);
  const dispatch = useAppDispatch();
  const router = useRouter();

  const NAV = [
    ['search', tTemplate('explore_florence'), '/experiences-search?city=Florence'],
    ['bespoke', tTemplate('private_and_bespoke'), '/private-and-bespoke'], ['agents', tTemplate('travel_advisors'), '/travel-advisors'],
    ['about', tTemplate('about_us'), '/about-us'],
    ['help', tTemplate('help'), '/help']
  ];

  return <>



    <header className={cx('hidden lg:block flex-none z-chrome border-b', transparent ? 'border-transparent bg-transparent' : 'border-slate-200 bg-white/90 backdrop-blur-md')}>
      <Container className="flex h-[72px] items-center gap-6">

        <Link href="/" onClick={() => {
          // onGo('home')
          // router.push('/')
        }} aria-label="Walks in Town — home" className="flex-none cursor-pointer border-0 bg-transparent p-0"><img src={logoSrc} alt="Walks in Town" className="block h-11" /></Link>

        <nav aria-label="Main" className="flex items-center gap-1">
          {NAV.map(([id, label, link]) => {

            const activePathName = link.split("?")[0];

            /*return <button key={id} aria-current={active === activePathName ? 'page' : undefined} onClick={() => {
              // onGo(id)
              router.push!(link)
            }} className={cx('cursor-pointer rounded-pill border-0 px-3.5 py-2 text-[14px] font-bold transition-colors hover:bg-slate-100', active === activePathName ? 'bg-navy-50 text-navy-700' : 'bg-transparent text-navy-800')}>{label}</button>;*/
             return <Link key={id} href={link} className={cx('cursor-pointer rounded-pill border-0 px-3.5 py-2 text-[14px] font-bold transition-colors hover:bg-slate-100', active === activePathName ? 'bg-navy-50 text-navy-700' : 'bg-transparent text-navy-800')}>
              {label}
             </Link>
          })}
        </nav>
        <button onClick={onSearch} className="ml-auto flex h-11 w-[300px] xl:w-[360px] cursor-pointer items-center gap-2.5 rounded-pill border border-slate-300 bg-slate-50 px-4 text-left shadow-xs hover:border-slate-400">
          <Icon name="search" size={16} color="var(--wit-navy-600)" />
          <span className="min-w-0 flex-1 truncate text-[13.5px] font-bold text-navy-800">{tTemplate('where_will_you_walk')}<span className="font-semibold text-slate-600"> · {
            // (window.WIT_STATE && window.WIT_STATE.where) || 
            // 'Florence'
            searchFilters.filters.city
          }</span></span>
          <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-yellow-500"><Icon name="arrow-right" size={14} color="var(--wit-navy-800)" /></span>
        </button>
        <div className="flex items-center gap-2">


          <HeaderIcon label={tTemplate('saved_walks')} badge={wishCount} onClick={() => {
            // onGo('saved')
            if (loggedUser === null) {
              dispatch(setShowModalAuth({
                show: true,
                contentType: "login"
              }))
            }
            else {
              router.push("/account/saved-walks")
            }
          }} >
            <Icon name="heart" size={18} color="var(--wit-navy-700)" />
          </HeaderIcon>


          {
            cartCount > 0 &&
            <HeaderIcon className="cart-button" label={tTemplate('your_cart')} badge={cartCount} onClick={() => {
              // onGo('cart')
              router.push("/cart")
            }}>{
              // window.WIT_UI && <window.WIT_UI.SuitcaseIcon />
              <SuitcaseIcon />
            }</HeaderIcon>
          }


          <button onClick={() => {
            // onGo('account')
            if (loggedUser === null) {
              dispatch(setShowModalAuth({
                show: true,
                contentType: "login"
              }))
            }
            else {
              router.push("/account")
            }
          }} className="my-trips-buttonflex h-10 cursor-pointer items-center gap-2 rounded-pill border border-slate-200 bg-white px-3.5 text-[13.5px] font-bold text-navy-800 hover:bg-slate-50 flex whitespace-nowrap"><Icon name="ticket" size={16} color="var(--wit-navy-700)" />{tTemplate('my_trips')}</button>


          {
            /*<button onClick={async () => {
            await dispatch(logoutAction())
            router.refresh()
            // router.push(`/`)
            // window.location.reload();
          }} className="flex h-10 cursor-pointer items-center gap-2 rounded-pill border border-slate-200 bg-white px-3.5 text-[13.5px] font-bold text-navy-800 hover:bg-slate-50"><Icon name="ticket" size={16} color="var(--wit-navy-700)" />Logout</button>*/
          }

        </div>

      </Container>
    </header >

  </>
}


export function HeaderHomeTemplate() {

  const dispatch = useAppDispatch()
  const userStats = useAppSelector(state => state.userStats)
  const pathname = usePathname();

  // console.log("pathname::::", pathname);

  return <>
    <SiteHeader
      active={pathname}
      onGo={() => { }}
      onSearch={() => {
        dispatch(
          setSearchActivitiesOpen(true)
        )
      }}
      wishCount={userStats.wishListCount}
      cartCount={userStats.cartCount}
      logoSrc={LogoImage.src}
      transparent={false}
    />
  </>
}



export function HeaderIcon({
  label,
  badge = 5,
  onClick,
  children,
  className,
}: {
  label: string;
  badge?: number;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={`relative inline-flex ${className || ''}`}>
      <button
        aria-label={label}
        onClick={onClick}
        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white p-0 hover:bg-slate-50"
      >
        {children}
      </button>
      {(badge && badge > 0) ? (
        <span
          aria-hidden="true"
          className="absolute -right-0.5 -top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-yellow-500 px-1 text-[10.5px] font-extrabold text-navy-800 shadow-[0_1px_4px_rgba(10,37,71,.25)]"
        >
          {badge}
        </span>
      ) : <></>}
    </span>
  );
}