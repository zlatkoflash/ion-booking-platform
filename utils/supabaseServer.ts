"use server"

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { zconfig } from '@/config/config'
import { ISupabaseAppMetadata, ISupabaseUser, ISupabaseUserMetadata } from './interface-auth'
import { cache } from 'react'
import { IDBUser } from './interface-database'
import { getApiData } from './api'

// createServerClient()

// 1. Make the function ASYNC
export async function createServerSupabase() {
  // 2. AWAIT the cookies
  const cookieStore = await cookies()

  return createServerClient(
    zconfig.supabase.url,
    zconfig.supabase.anon,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // This error is expected if called from a Server Component
          }
        },
      },
    }
  )
}

/*export async function getLoggedUser(): Promise<ISupabaseUser | null> {
  const supabase = await createServerSupabase()

  // 4. Safely refresh and retrieve the authenticated user session
  const { data: { user } } = await supabase.auth.getUser()
  const userAuth = user as ISupabaseUser | null

  return userAuth;
}*/

/**/
export const getLoggedUser = cache(async function getLoggedUser(): Promise<ISupabaseUser | null> {
  const supabase = await createServerSupabase();

  const claims = await supabase.auth.getClaims();
  // console.log("claims:::::", claims);
  // Safely refresh and retrieve the authenticated user session
  if(claims.data===null)return null
  if(claims.data.claims===null)return null

  // console.log("claims.data.claims:::::", claims.data.claims);


  // return userAuth;
  return {
    app_metadata: claims.data.claims.app_metadata! as ISupabaseAppMetadata,
    aud: claims.data.claims.aud! as string,
    confirmation_sent_at: claims.data.claims.confirmation_sent_at,
    confirmed_at: claims.data.claims.confirmed_at,
    created_at: claims.data.claims.created_at,
    email: claims.data.claims.email!,
    email_confirmed_at: claims.data.claims.email_confirmed_at,
    id: claims.data.claims.sub,
    last_sign_in_at: claims.data.claims.last_sign_in_at,
    phone: claims.data.claims.phone!,
    role: claims.data.claims.role!,
    updated_at: claims.data.claims.updated_at,
    user_metadata: claims.data.claims.user_metadata! as ISupabaseUserMetadata,
    identities: claims.data.claims.identities!,
    is_anonymous: claims.data.claims.is_anonymous!,
    recovery_sent_at: claims.data.claims.recovery_sent_at!,

  };
});


/*export const getLoggedUser = cache(async function getLoggedUser(): Promise<ISupabaseUser | null> {
  const supabase = await createServerSupabase();

  const { data: { user } } = await supabase.auth.getUser();
  const userAuth = user as ISupabaseUser | null;

  return userAuth;
});*/


export const getLoggedUserDB = cache(async function getLoggedUserDB(): Promise<IDBUser | null> {

  const authUser = await getLoggedUser();
  if (authUser === null) return null;

  const supabase = await createServerSupabase();

  // 2. Query the 'users' table using the auth user's ID
  const { data: dbUser, error: dbError } = await supabase
    .from('users')
    .select('*')
    .eq('id', authUser.id)
    .maybeSingle();

  // console.log("getLoggedUserDB: dbUser::::::::", dbUser, "error::::", dbError, "authUser.id::::", authUser.id);

  if (dbError || !dbUser) {
    return null;
  }

  return dbUser as IDBUser;
});


export async function isUserLoggedIn(): Promise<boolean> {
  const supabase = await createServerSupabase();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  return Boolean(session?.access_token);
}


export async function UpdateUserDetails(payload:{
  details: Partial<IDBUser>,
  id: string
}){
  const details = await getApiData<{
    ok: boolean,
    message: string
  }>("/booking-client/update-user", "POST", {
    details: payload.details,
    id: payload.id
  }, "authorize", "application/json");

  console.log("UpdateUserDetails: details::::::::", details);

  return details;
}