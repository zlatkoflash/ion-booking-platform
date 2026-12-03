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
import ModalAuth, { ModalAuthTemplate } from "@/components/modals/ModalAuth";
import { getLoggedUser, getLoggedUserDB } from "@/utils/supabaseServer";
import StoreProvider from "@/providers/StoreProvider";
import { getApiData } from "@/utils/api";
import ServerIsDown from "./ServerStatusScreens/ServerIsDown";
import ZToasterGlobal from "@/components/toaster/ZToasterGlobal";
import LogoutTimer from "@/components/LogoutTimer/LogoutTimer";
import { initialState } from "@/redux/booking/bookingSlice";
import { getCartSessionId, getCartSessionId_single_product_check_price } from "@/utils/cart-server";
import { getCartDetails } from "@/utils/cart";
import { IUserStatsSlice } from "@/redux/auth/userStatsSlice";
import { SearchSheetWrap } from "@/components-tailwind/filters/search-activities";
import { NoResultsServerDown } from "@/components-tailwind/cards/experiences";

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

/*export default async function RootLayout({
  children,
  params
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {

  // 1. Await the parameters to get the real, active URL token ('it', 'en', etc.)
  // return <></>

  console.log("Layout init...");
  const { locale } = await params;
  console.log("Layout init: locale", locale);
  const messages = await getMessages();
  // console.log("Layout init: messages", messages);
  const authUser = await getLoggedUser();
  const authUserDB = await getLoggedUserDB();

  // console.log("Layout init: authUser", authUser);
  console.log("Layout, Before serverStatus....");
  const serverStatus = await getApiData<{
    ok: boolean;
    message: string;
  }>(
    "/booking-public/health", "POST", {},
    "not-authorize", "application/json"
  );
  console.log("after serverStatus:", serverStatus);
  console.log("server status is working.... ");

  const cart_session_id = await getCartSessionId();
  const cart_session_id_single_product_check_price = await getCartSessionId_single_product_check_price();

  const userStats = await getApiData<{
    ok: boolean;
    message: string;
    stats: IUserStatsSlice
  }>("/booking-public/get-user-stats", "POST", {
    cartSession: cart_session_id
  }, authUser === null ? "not-authorize" : "authorize", "application/json");

  console.log("userStats:::", userStats);

  // Build the exact initial state structure
  const preloadedState = {

    auth: {
      user: authUser,
      loading: false, // We already have the answer, so loading is done!
      error: null,
      browser_user_id: null, // Will be set by AuthInitializer
      modalAuth: { show: false, contentType: "login" as const }
    },

    booking: {
      ...initialState,
      cart: {
        cart_session_id: cart_session_id,
        cart_session_id_single_product_check_price: cart_session_id_single_product_check_price,
        // cartDetails: cartDetails.ok ? cartDetails.detailsCart : null
      }
    },

    userStats: {
      ...userStats.stats
    }
    // You can initialize booking state here too if needed
    // booking: {  }
  };

  const key = authUser !== null ? `user-${authUser.id}` : `guest`;
  console.log("key of the storeProvider:::", key);

  return (
    <html lang={locale} className={`${inter.variable} `}>
      <body>
        <div id="root" key={key}>
          <NextIntlClientProvider
            messages={messages}
          >
            {
              !serverStatus.ok && <>
                <StoreProvider
                  key={key}
                  preloadedState={preloadedState}
                >
                  {
                    // <ServerIsDown />
                  }
                  <NoResultsServerDown />
                </StoreProvider>
              </>
            }
            {
              serverStatus.ok && <>
                <StoreProvider
                  key={key}
                  // key={authUser !== null ? `user-${authUser.id}` : "guest"}
                  // key={Math.random()}
                  preloadedState={preloadedState}>
                  <ClientInitializer
                    key={key}
                    initialUser={authUser} 
                    initialUserDB={authUserDB}
                    initialStats={preloadedState.userStats}>
                    {children}
                  </ClientInitializer>

                  {
                    // <ModalAuth />
                  }
                  <ModalAuthTemplate />
                  <ZToasterGlobal />
                  <LogoutTimer />

                  <SearchSheetWrap />

                </StoreProvider>
              </>
            }
          </NextIntlClientProvider>
          <ScrollListener />
        </div>
      </body>
    </html>
  );
}*/




export default async function RootLayout({
  children,
  params
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {

  // return <></>

  const [
    { locale },
    messages,
    authUser,
    // authUserDB,
    serverStatus,
    cart_session_id,
    cart_session_id_single_product_check_price
  ] = await Promise.all([
    params,
    getMessages(),
    getLoggedUser(),
    // getLoggedUserDB(),
    /**/
    getApiData<{
      ok: boolean;
      message: string;
    }>(
      "/booking-public/health",
      "POST",
      {},
      "not-authorize",
      "application/json"
    ),
    getCartSessionId(),
    getCartSessionId_single_product_check_price()
  ]);

  /*
  const userStats = await getApiData<{
    ok: boolean;
    message: string;
    stats: IUserStatsSlice;
  }>(
    "/booking-public/get-user-stats",
    "POST",
    {
      cartSession: cart_session_id
    },
    authUser === null ? "not-authorize" : "authorize",
    "application/json"
  );*/

  const preloadedState = {
    auth: {
      user: authUser,
      loading: false,
      error: null,
      browser_user_id: null,
      modalAuth: { show: false, contentType: "login" as const }
    },

    booking: {
      ...initialState,
      cart: {
        cart_session_id: cart_session_id,
        cart_session_id_single_product_check_price:
          cart_session_id_single_product_check_price
      }
    },

    /*
    userStats: {
      ...userStats.stats
    }*/
  };

  const key = authUser !== null ? `user-${authUser.id}` : `guest`;

  return (
    <html lang={locale} className={`${inter.variable} `}>
      <body>
        <div id="root" key={key}>
          <NextIntlClientProvider messages={messages}>
            {
            !serverStatus.ok 
            // false
            && (
              <>
                <StoreProvider key={key} preloadedState={preloadedState}>
                  <NoResultsServerDown />
                </StoreProvider>
              </>
            )}
            {
            serverStatus.ok 
            // true 
            && (
              <>
                <StoreProvider key={key} preloadedState={preloadedState}>
                  <ClientInitializer
                    key={key}
                    initialUser={authUser}
                    // initialUserDB={authUserDB}
                    // initialStats={preloadedState.userStats}
                  >
                    {children}
                  </ClientInitializer>

                  <ModalAuthTemplate />
                  <ZToasterGlobal />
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