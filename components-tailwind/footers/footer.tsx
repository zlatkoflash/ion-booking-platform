"use client";

import { WIT_DATA } from "@/utils/template-demo-data";
import { Container, cx } from "../grid";
import { Icon } from "../icons";
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import logoLight from "@/assets/images/logo-for-footer.png";
import { Link, usePathname, useRouter } from "@/translations-engine/routing";
import { useParams } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { setSelectedRate } from "@/redux/controls/controlsSlice";
import { ECurrency } from "@/utils/interface-database";
// import { UpdateUserDetails } from "@/utils/supabaseServer";
import { setCookieVar } from "@/utils/cookies";
import { setCurrency, UpdateUserDetails } from "@/utils/user";

/* ---------- Footer — one component, 1 → 4 columns ---------- */
export function Footer({ pad = 44, logoSrc }: { pad?: number; logoSrc: string }) {

  const tTranslation = useTranslations("TemplateClaude");
  const dispatch = useAppDispatch();
  const userDB = useAppSelector((state) => state.auth.userDB);
  // const userAuth = useAppSelector((state) => state.auth.user);
  // const authState = useAppSelector((state) => state.auth);
  // console.log('>>>>>:', userDB, userAuth, authState);

  // const D = typeof WIT_DATA !== 'undefined' ? WIT_DATA : {};
  const [pref, setPref] = useState(false);
  // const prefs = { lang: 'English', cur: 'EUR €' };
  // const lang = prefs.lang || 'English';
  // const cur = prefs.cur || 'EUR €';
  const alowedRates: { label: string, value: ECurrency }[] = [
    { label: 'EUR €', value: ECurrency.EUR },
    { label: 'USD $', value: ECurrency.USD },
    { label: 'GBP £', value: ECurrency.GBP }
  ];
  const currencies: Record<string, string> = {
    EUR: '€',
    USD: '$',
    GBP: '£',
  };
  const rateState = useAppSelector((state) => state.controls.rate);
  const selectedRate = rateState.selectedRate;
  const cur = alowedRates.find((r) => r.value === selectedRate?.quote) || alowedRates[0];
  const currencySymbol = currencies[cur.value];


  const ChangeCurrency = async (currency: ECurrency) => {
    dispatch(setSelectedRate(currency));
    console.log("userDB::::::", userDB);
    if (userDB !== null) {
      await UpdateUserDetails(
        {
          currency: currency
        }
        /*{
        details: {
          currency: currency
        },
        id: userDB.id
      }*/
      );
    }

    /*if (typeof window !== "undefined") {
      localStorage.setItem("currency", currency);
    }

    setCookieVar("currency", currency);*/
    setCurrency(currency);

  };

  /*useEffect(() => {
    console.log("userDB::::::", userDB);
    if(userDB!==null && userDB.currency.toString() !== "" && userDB.currency!==null){
      dispatch(setSelectedRate(userDB.currency));
    }
  }, [userDB]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedCurrency = localStorage.getItem("currency");
      if (savedCurrency && !userDB) {
        dispatch(setSelectedRate(savedCurrency as ECurrency));
      }
    }
  }, []);*/

  const local = useLocale();
  const languages = [
    // 'English', 'Italiano', 'Español', 'Français'
    { label: 'English', value: 'en' },
    { label: 'Italiano', value: 'it' },
    { label: 'Español', value: 'es' },
    { label: 'Français', value: 'fr' },
  ];


  const pathname = usePathname();
  const params = useParams();
  function handleChange(nextLocale: string) {
    router.replace(pathname, { locale: nextLocale });
  }

  /*const set = (k: string, v: string) => {
  };*/

  const router = useRouter();

  const nav = (r: string, doc?: string) => {
    /* Handle navigation */
    router.push(r);
  };

  const Chip = ({ on, label, onPick }: { on: boolean; label: string; onPick: () => void }) => (
    <button
      type="button"
      onClick={onPick}
      className={cx(
        'flex-none cursor-pointer whitespace-nowrap rounded-full px-3 py-1.5 text-[12.5px] font-bold',
        on
          ? 'border-[1.5px] border-yellow-400 bg-yellow-500 text-navy-800'
          : 'border border-white/30 bg-transparent text-white/90'
      )}
    >
      {label}
    </button>
  );

  // Strongly typed array structure
  const COLS = [
    [
      'explore',
      [
        ['florence_walks', '/experiences-search?city=Florence'],
        ['private_and_bespoke', '/private-and-bespoke'],
        ['saved_walks', '/account/saved-walks'],
        ['about_us', '/about-us'],
      ],
    ],
    [
      'help',
      [
        ['manage_booking', 'account'],
        ['contact', 'help'],
        ['travel_advisors', 'travel-advisors'],
      ],
    ],
    [
      'legal',
      [
        ['terms_and_conditions', 'legal', 'terms'],
        ['privacy_policy', 'legal', 'privacy'],
        ['cookie_policy', 'legal', 'cookies'],
        ['cookie_settings', 'cookie-settings'],
      ],
    ],
  ] as const;

  const quickActionButtons = [
    ['message', 'Help & contact', '/help'],
    ['heart', 'Saved walks', '/account/saved-walks'],
  ] as const;

  return (
    <footer className="wit-bleed mt-6 bg-navy-800 text-white/80" style={{ paddingBottom: pad }}>
      <Container className="pt-8 lg:pt-12">
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:gap-10">
          <div>
            <img src={logoLight.src} alt="Walks in Town" className="mb-3.5 h-[54px]" />
            <p className="m-0 !mb-4 max-w-[300px] text-[13.5px] leading-normal text-white/70">
              {tTranslation('small_group_and_private_walks')}
            </p>
            <div className="flex gap-2.5">
              <button
                type="button"
                aria-expanded={pref}
                onClick={() => setPref((o) => !o)}
                className={cx(
                  'flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-white/10 px-3.5 text-[13px] font-bold text-white',
                  pref ? 'border border-white/40' : 'border border-transparent'
                )}
              >
                <Icon name="globe" size={16} color="#fff" />
                {languages.find((l) => l.value === local)?.label} · {
                  // cur.split(' ')[1]
                  currencySymbol
                }
                <Icon
                  name="chevron-down"
                  size={14}
                  color="rgba(255,255,255,.7)"
                  style={{ transform: pref ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }}
                />
              </button>
              {quickActionButtons.map(([i, label, r]) => (
                <Link
                  href={r}
                  key={i}
                  // type="button"
                  aria-label={label}
                  onClick={() => nav(r)}
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-0 bg-white/10"
                >
                  <Icon name={i} size={18} color="#fff" />
                </Link>
              ))}
            </div>
            {pref && (
              <div className="mt-3 rounded-md bg-white/[.07] p-3.5">
                <div className="mb-2 text-[11px] font-bold uppercase tracking-[.07em] text-white/55">
                  {tTranslation('language')}
                </div>
                <div className="flex flex-wrap gap-2">
                  {languages.map((l) => (
                    <Chip key={l.value} on={local === l.value} label={l.label} onPick={() => {
                      // set('lang', l)
                      handleChange(l.value);
                    }} />
                  ))}
                </div>
                <div className="mb-2 mt-3 text-[11px] font-bold uppercase tracking-[.07em] text-white/55">
                  {tTranslation('currency')}
                </div>
                <div className="flex flex-wrap gap-2" data-type-control="currency-changer">
                  {alowedRates.map((c) => (
                    <Chip key={c.value} on={cur.value === c.value} label={c.label} onPick={() => {
                      // set('cur', c)
                      // dispatch(setSelectedRate(c.value));
                      ChangeCurrency(c.value)
                    }} />
                  ))}
                </div>
                { }
                {(cur.value !== 'EUR' || local !== "en") && (
                  <div className="mt-2.5 text-[11.5px] leading-normal text-white/55">
                    {cur.value !== 'EUR' ? 'Prices show at an indicative rate — you’ll always be charged in euro. ' : ''}
                    {local !== 'en'
                      ? 'Interface translation arrives at launch — your walk’s language is chosen at booking.'
                      : ''}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* mobile: one wrapped link row · lg: three titled columns */}
          <div className="contents lg:hidden">
            <div className="flex flex-wrap gap-x-6 gap-y-2.5 text-[13.5px]">

              {COLS.flatMap((c) => c[1] as readonly (readonly [string, string, string?])[]).map(([l, r, doc]) => (
                <Link
                  key={l}
                  href={r}
                  // onClick={() => nav(r, doc)}
                  className="cursor-pointer text-white/80 no-underline hover:text-white"
                >
                  {tTranslation(l)}
                </Link>
              ))}
            </div>
          </div>

          {COLS.map(([h, links]) => (
            <div key={h} className="hidden lg:block">
              <div className="mb-3 text-[11.5px] font-bold uppercase tracking-[.08em] text-yellow-400">
                {tTranslation(h)}
              </div>
              <div className="flex flex-col gap-2.5 text-[14px]">
                {links.map(([l, r, doc]) => (
                  <Link
                    key={l}
                    // onClick={() => nav(r, doc)}
                    href={r}
                    className="cursor-pointer !text-white/80 no-underline !hover:text-white"
                  >
                    {tTranslation(l)}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-col gap-1.5 border-t border-white/[.12] pt-4 text-[11.5px] text-white/55 lg:mt-10 lg:flex-row lg:justify-between">
          <span>Walks in Town srl · Licensed Tour Operator — Aut. n. FI-2019-0117 · Florence, Italy</span>
          <span className="flex items-center gap-1.5">
            <Icon name="lock" size={13} color="rgba(255,255,255,.55)" />
            {tTranslation('secure_checkout_powered_by_stripe')}
          </span>
        </div>
      </Container>
    </footer>
  );
}

export function FooterWrap() {
  return <>
    <Footer pad={44} logoSrc={logoLight.src} />
  </>
}