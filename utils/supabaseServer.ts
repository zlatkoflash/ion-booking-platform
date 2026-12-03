"use server"

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { zconfig } from '@/config/config'
import { ISupabaseUser } from './interface-auth'
import { cache } from 'react'
import { IDBUser } from './interface-database'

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

export const getLoggedUser = cache(async function getLoggedUser(): Promise<ISupabaseUser | null> {
  const supabase = await createServerSupabase();

  // Safely refresh and retrieve the authenticated user session
  const { data: { user } } = await supabase.auth.getUser();
  const userAuth = user as ISupabaseUser | null;

  return userAuth;
});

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