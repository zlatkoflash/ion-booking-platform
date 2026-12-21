import type { Metadata } from "next";
import {
  // Geist, Geist_Mono,
  Inter,
} from "next/font/google";
// import "./globals.css";

// Import Bootstrap Style
// import "bootstrap/dist/css/bootstrap.min.css";

// Import Swiper styles
// import "swiper/css";
// import "swiper/css/pagination";

// Import Main Style
// import "@/assets/css/Style.scss";

import "@/assets/css/claude-template/StyleUpdates.scss";
import "@/assets/css/claude-template/StyleUpdatesZ.scss";
import "@/assets/css/claude-template/globals-tailwind.css";

import ScrollListener from "@/client-events/ScrollListener";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
// import { StoreProvider } from "@/providers/StoreProvider";
import ClientInitializer from "@/providers/ClientInitializer";
import
// ModalAuth, 
{ ModalAuthTemplate } from "@/components/modals/ModalAuth";
import { getLoggedUser, getLoggedUserDB } from "@/utils/supabaseServer";
import StoreProvider from "@/providers/StoreProvider";
import { getApiData, LoadJSONCache } from "@/utils/api";
// import ServerIsDown from "./ServerStatusScreens/ServerIsDown";
// import ZToasterGlobal from "@/components/toaster/ZToasterGlobal";
import LogoutTimer from "@/components/LogoutTimer/LogoutTimer";
import { initialState } from "@/redux/booking/bookingSlice";
import { getCartSessionId, getCartSessionId_single_product_check_price } from "@/utils/cart-server";
import { getCartDetails } from "@/utils/cart";
import { IUserStatsSlice } from "@/redux/auth/userStatsSlice";
import { SearchSheetWrap } from "@/components-tailwind/filters/search-activities";
import { NoResultsServerDown } from "@/components-tailwind/cards/experiences";
import { ICurrencyRateItem } from "@/utils/interface-frontend";
import { ECurrency } from "@/utils/interface-database";
import { getCookieVar } from "@/utils/cookies";

/*const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});*/

// Configure the Inter font
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter", // Defines the custom CSS variable
});

export const metadata: Metadata = {
  title: "Walks In Town",
  description: "Walks In Town",
  icons: {
    icon: '/favicon.ico',
    shortcut: '/android-chrome-512x512.png',
    apple: '/apple-touch-icon.png',
  },
};





export default async function RootLayout({
  children,
  params
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {

  // return <></>

  console.log("Layout init...");

  const [
    { locale },
    messages,
    // serverStatus,
    cart_session_id,
    cart_session_id_single_product_check_price,
    rates,
    user,
    userDB
  ] = await Promise.all([
    params,
    getMessages(),
    /*getApiData<{
      ok: boolean;
      message: string;
    }>(
      "/booking-public/health",
      "POST",
      {},
      "not-authorize",
      "application/json"
    ),*/
    getCartSessionId(),
    getCartSessionId_single_product_check_price(),
    LoadJSONCache<ICurrencyRateItem[]>("latest", "rates"),
    getLoggedUser(),
    getLoggedUserDB()
  ]);

  let selectedRate: ICurrencyRateItem | null = null;
  const cookieCurrence = await getCookieVar("currency", "");
  if (rates && rates.length > 0 && userDB !== null) {
    selectedRate = rates.find(r => r.quote === userDB.currency) || null;
  }
  else if (cookieCurrence !== "" && rates && rates.length > 0) {
    selectedRate = rates.find(r => r.quote === cookieCurrence) || null;
  }

  const preloadedState = {
    auth: {
      // user: authUser,
      user: user, // must be null on start
      userDB: userDB, // must be null on start
      loading: false,
      error: null,
      browser_user_id: null,
      modalAuth: { show: false, contentType: "login" as const },
      modalEdit: { show: false, contentType: "profile" as const }
    },

    booking: {
      ...initialState,
      cart: {
        cart_session_id: cart_session_id,
        cart_session_id_single_product_check_price:
          cart_session_id_single_product_check_price
      }
    },

    controls: {
      rate: {
        rates: rates || [],
        selectedRate:
          selectedRate
            ?
            selectedRate
            :
            {
              date: "-",
              base: ECurrency.EUR,
              quote: ECurrency.EUR,
              rate: 1.0
            }
      }
    }

    /*
    userStats: {
      ...userStats.stats
    }*/
  };

  // const key = authUser !== null ? `user-${authUser.id}` : `guest`;

  return (
    <html lang={locale} className={`${inter.variable} `}>
      <body>
        <div id="root"
        // key={key}
        >
          <NextIntlClientProvider messages={messages}>
            {
            /*!serverStatus.ok 
            // false
            && (
              <>
                <StoreProvider 
                  // key={key} 
                  preloadedState={preloadedState}>
                  <NoResultsServerDown />
                </StoreProvider>
              </>
            )*/}
            {
              // serverStatus.ok  && 
              (
                <>
                  <StoreProvider
                    // key={key} 
                    preloadedState={preloadedState}>
                    <ClientInitializer
                    // key={key}
                    // initialUser={authUser}
                    // initialUserDB={authUserDB}
                    // initialStats={preloadedState.userStats}
                    >
                      {children}
                    </ClientInitializer>

                    <ModalAuthTemplate />
                    {/* <ZToasterGlobal /> */}
                    <LogoutTimer />

                    <SearchSheetWrap />
                  </StoreProvider>
                </>
              )}
          </NextIntlClientProvider>
          <ScrollListener />
        </div>
      </body>
    </html>
  );
}