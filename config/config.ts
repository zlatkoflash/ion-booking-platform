export const zconfig: {
  supabase: {
    url: string,
    api_link: string,
    isForLive: boolean,
    anon: string,
    // api_key: string
  },
  stripe: {
    pk: string,
    // sk?: string,
  },
  languages:{
    code: string,
    name: string
  }[]
} = {
  supabase: {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    api_link: process.env.NEXT_PUBLIC_SUPABASE_EDGE_API as string,
    isForLive: process.env.NODE_ENV === "production",
    anon: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY as string,
    // api_key: process.env.NEXT_PUBLIC_SUPABASE_API_KEY as string
  },
  stripe: {
    pk: process.env.NEXT_PUBLIC_STRIPE_PK as string,
    // sk: process.env.STRIPE_SK as string
  },
  languages: [
    {
      code: "en",
      name: "English"
    },
    {
      code: "it",
      name: "Italiano"
    },
    {
      code: "es",
      name: "Español"
    },
    {
      code: "fr",
      name: "Français"
    }
  ]
};