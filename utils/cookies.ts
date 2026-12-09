"use server";

import { cookies } from "next/headers";

const MAX_AGE = 60 * 60 * 24 * 365;

export async function getCookieVar(name: string, fallback = ""): Promise<string> {
  const store = await cookies();
  return store.get(name)?.value || fallback;
}

export async function setCookieVar(name: string, value: string, maxAge = MAX_AGE): Promise<string> {
  const store = await cookies();
  store.set(name, value, {
    path: "/",
    maxAge,
    sameSite: "lax",
    httpOnly: false,
  });
  return value;
}