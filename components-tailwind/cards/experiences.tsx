"use client";

import { useTranslations } from "next-intl";
import { Button, Eyebrow, railProps, railStyle, SectionHead, SwipeTourCard } from "../shared";
import { WIT_DATA } from "@/utils/template-demo-data";
import { Link, useRouter } from "@/translations-engine/routing";
import { Fragment } from "react/jsx-runtime";
import { Icon } from "../icons";
import { ITourThumbnail } from "@/utils/interface-frontend";
import { SaveStateHeart } from "@/components/buttons/ButtonAddHeart";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { setShowModalAuth } from "@/redux/auth/authSlice";
import { GetPriceByCurrency } from "@/utils/strings";
import { useSearchParams } from "next/navigation";
import { FilteredToursByAdditionalFilters } from "@/redux/booking/bookingUtils";
import { EBookingSorting } from "@/redux/booking/bookingSlice";

export function Trending({ wish, toggle, onTour, 
  // onWishlistChange, 
  tours }: {
  wish: any;
  toggle: (id: string) => void;
  onTour: (tour: any) => void;
  // onWishlistChange: (tour: ITourThumbnail) => void;
  tours: ITourThumbnail[];
}) {

  const tTemplate = useTranslations("TemplateClaude");

  // const D = WIT_DATA;
  // console.log("(D.TRENDING || D.TOURS):::", (D.TRENDING || D.TOURS));


  return (
    <section style={{
      paddingTop:
        // DZ ? 18 : 24 
        24
    }}>
      <SectionHead title={tTemplate("the_walks_guests_write_home_about")} sub={tTemplate(`florences_most_booked_favourites`)} />
      <div className="wit-rail" style={railStyle} {...railProps('Trending walks')}>
        {
          // (D.TRENDING || D.TOURS)
          tours.map(t => (
            <div key={t.id} style={{
              scrollSnapAlign: 'start', flex: 'none', width:
                // DZ ? 218 : 256 
                256
            }}>
              <SwipeTourCard t={t} 
                /*wished={
                // !!wish[t.id]
                t.wished
              }*/ 
              /*onWishlist={() => {
                // toggle(t.id)
                // onWishlist()
                // t.wished = !t.wished;
                onWishlistChange(t)
              }}*/ onOpen={() => onTour(t)} ctaLabel="View details" />
            </div>
          ))}
      </div>
    </section>
  );
}

export function TrendingWrap({ tours }: { tours: ITourThumbnail[] }) {

  const router = useRouter();

  /*const dispatch = useAppDispatch();
  const user = useAppSelector(state => state.auth.user);

  const SaveStateHeart_do = async (tour: ITourThumbnail) => {
    const details = await SaveStateHeart({
      subject_id: tour.id_db,
      target_type: "experience",
      like_type: "heart"
    })
    console.log("details adding - removing cart:", details);
  }*/

  return <>
    <Trending
      tours={tours}
      onTour={(tour: ITourThumbnail) => {
        // console.log("tour::::", tour);
        router.push(`/tour/${tour.id}`)
      }}
      toggle={(id: string) => {
        console.log("On tour toggle::::");
      }}
      wish={{}}
      /*onWishlistChange={(tour: ITourThumbnail) => {
        if (user === null) {
          dispatch(setShowModalAuth({
            show: true,
            contentType: "login"
          }))
        }
        else {
          SaveStateHeart_do(tour)
        }
      }}*/
    />
  </>
}




/* ---------- empty filter result ---------- */
/*function NoResults({ onClear }: {
  onClear: () => void;
}) {
  return (
    <div style={{ textAlign: 'center', padding: '40px 28px 8px' }}>
      <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--wit-gray-100)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
        <Icon name="search" size={26} color="var(--wit-gray-500)" />
      </div>
      <div style={{ fontSize: 17, fontWeight: 800, color: 'var(--wit-navy-800)' }}>No walks match those filters</div>
      <p style={{ fontSize: 14, color: 'var(--color-text-muted)', margin: '6px auto 16px', maxWidth: 260 }}>Try removing a filter — every walk has free cancellation and a small group.</p>
      <Button variant="secondary" size="md" leftIcon="x" onClick={onClear}>Clear all filters</Button>
    </div>
  );
}*/
export function NoResults({
  onClear,
  title = "No walks match those filters",
  description = "Try removing a filter — every walk has free cancellation and a small group.",
  buttonText = "Clear all filters",
  className = "",
}: {
  onClear: () => void;
  title?: string;
  description?: string;
  buttonText?: string;
  className?: string;
}) {
  return (
    <div
      className={`no-results ${className}`}
      role="status"
      aria-live="polite"
      style={{ textAlign: 'center', padding: '40px 28px 8px' }}
    >
      <div
        aria-hidden="true"
        style={{
          width: 64,
          height: 64,
          borderRadius: '50%',
          background: 'var(--wit-gray-100)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 16px',
        }}
      >
        <Icon name="search" size={26} color="var(--wit-gray-500)" />
      </div>

      <div
        style={{
          fontSize: 17,
          fontWeight: 800,
          color: 'var(--wit-navy-800)',
        }}
      >
        {title}
      </div>

      <p
        style={{
          fontSize: 14,
          color: 'var(--color-text-muted)',
          margin: '6px auto 16px',
          maxWidth: 260,
        }}
      >
        {description}
      </p>

      <Button
        variant="secondary"
        size="md"
        leftIcon="x"
        onClick={onClear}
        aria-label={buttonText}
      >
        {buttonText}
      </Button>
    </div>
  );
}

export function NoResults404(){
  const router = useRouter();
  return <>
    <NoResults 
      onClear={() => { router.push("/"); }}
      title="Page not found"
      description="The page you're looking for doesn't exist or has been moved."
      buttonText="Go back home"
      className="mt-20"
      />
  </>
}

export function NoResults500() {
  const router = useRouter();
  return (
    <>
      <NoResults
        onClear={() => {
          // router.push("/");
          window.location.reload();
        }}
        title="Well, this is awkward..."
        description="Something went wrong on our end. Give the page a quick refresh or try again in a moment."
        buttonText="Try again"
        className="mt-20"
      />
    </>
  );
}

export function NoResultsServerDown(){
  const router = useRouter();
  return <>
    <NoResults 
      onClear={() => { router.push("/"); }}
      title="Server is down"
      description="We're experiencing technical difficulties. Please try again later."
      buttonText="Go back home"
      className="mt-20"
      />
  </>
}



export function ExperiencesInSearchResults({ tours_most_loved, tours_the_rest, onTour }: {
  tours_most_loved: ITourThumbnail[],
  tours_the_rest: ITourThumbnail[],
  onTour: (tour: ITourThumbnail) => void
}) {

  const canon = 'Florence';
  // const D = WIT_DATA;
  // const results: ITourThumbnail[] = D.FLORENCE_ICONS as unknown as ITourThumbnail[];
  const results: ITourThumbnail[] = [...tours_most_loved, ...tours_the_rest];
  console.log("results::::", results);
  const sortedResults = results;
  const filtering = false;
  const sort = 'rec';
  const where = '';
  const bestMatch = sortedResults[0];
  // const browseIcons = sortedResults;
  // const browseMore = sortedResults;

  const thumnail_tours = tours_most_loved;
  const row_tours = tours_the_rest;

  return <>

    {
      /*<NoResults onClear={() => {
      // clearAll();
    }} />*/
    }

    {results.length === 0 ? (
      <NoResults onClear={() => {
        // clearAll();
      }} />
    ) : (filtering || sort !== 'rec') ? (
      /* filtered: single result list */
      <section style={{ paddingTop: 16 }}>
        <div className="wit-cards" style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: '0 20px' }}>
          {sortedResults.map(t => (
            <SwipeTourCard key={t.id} t={t} 
            fluid 
            /*wished={
              // !!wish[t.id]
              true
            }*/ 
            /*onWishlist={() => {
              // toggle(t.id)
            }}*/ onOpen={() => {
              onTour(t)
            }} ctaLabel="View details" />
          ))}
        </div>
      </section>
    ) : (
      /* browse: one vertical list — must-see walks first, then the rest.
         Results never scroll sideways (research: primary content in a
         horizontal rail gets skipped; vertical lists get compared). */
      <Fragment>
        {/*bestMatch && (
          <section style={{ paddingTop: 14 }}>
            <div style={{ padding: '0 20px' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 8, padding: '4px 10px', background: 'var(--wit-navy-800)', borderRadius: 'var(--radius-pill)', fontSize: 11.5, fontWeight: 700, color: '#fff' }}>
                <Icon name="landmark" size={12} color="var(--wit-yellow-400)" />Best match for “{(where || '').trim()}”
              </div>
              <SwipeTourCard t={bestMatch} fluid wished={
                // !!wish[bestMatch.id]
                true
              } onWishlist={() => {
                // toggle(bestMatch.id)
              }} onOpen={() => {
                // onTour(bestMatch)
              }} ctaLabel="View details" />
            </div>
          </section>
        )*/}


        {
          // browseIcons.length > 0 
          thumnail_tours.length > 0
          && (
            <section style={{ paddingTop: 14 }}>
              <div className="wit-cards" style={{ padding: '0 20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8, fontSize: 11, fontWeight: 800, letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--wit-yellow-700)' }}>
                  <Icon name="heart" size={12} color="var(--wit-yellow-600)" />{canon}'s most-loved walks
                </div>
              </div>
              <div className="wit-cards" style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: '0 20px' }}>
                {
                  // browseIcons.map(
                  thumnail_tours.map(
                    (t, i) => (
                      <div key={`${t.id}-${i}`}>
                        {/*i === 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8, fontSize: 11, fontWeight: 800, letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--wit-yellow-700)' }}>
                      <Icon name="heart" size={12} color="var(--wit-yellow-600)" />{canon}'s most-loved walks
                    </div>
                  )*/}
                        <SwipeTourCard t={t} fluid 
                        /*wished={
                          // !!wish[t.id]
                          true
                        }*/ /*onWishlist={() => {
                          // toggle(t.id)
                        }}*/ onOpen={() => {
                          onTour(t)
                        }} ctaLabel="View details" />
                      </div>
                    ))}
              </div>
            </section>
          )}


        {
          // browseMore.length > 0 
          row_tours.length > 0
          && (
            <section style={{ paddingTop: 24 }}>
              <SectionHead eyebrow="Keep exploring" title={`More of ${canon}`} size={23} />
              <div className="md:!grid md:grid-cols-2 md:gap-3 xl:grid-cols-3" style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '0 20px' }}>
                {
                  // browseMore.map(
                  row_tours.map(
                    (t, i) => (
                      <TourRow key={t.id} t={t} city={canon} wished={
                        // !!wish[t.id]
                        // true
                        t.wished
                        // row_tours.
                      } onWishlist={() => {
                        // toggle(t.id)
                      }} onOpen={() => {
                        onTour(t)



                      }} />
                    ))}
              </div>
            </section>
          )}
      </Fragment>
    )}
  </>
}


export function ExperiencesInSearchResultsWrap(
  {
    tours_most_loved,
    tours_the_rest
  }
    :
    {
      tours_most_loved: ITourThumbnail[],
      tours_the_rest: ITourThumbnail[]
    }
) {

  const router = useRouter();

  const searchParams = useSearchParams();
  const date = searchParams.get("date");
  const cadults = searchParams.get("cadults");
  const cchildren = searchParams.get("cchildren");
  const cinfants = searchParams.get("cinfants");

  const sorting = useAppSelector((state) => state.booking.search_activities.sorting);

  const params = new URLSearchParams({
    date: date || new Date().toISOString().split('T')[0],
    cadults: cadults || '2',
    cchildren: cchildren || '0',
    cinfants: cinfants || '0',
  });

  const filtersAdditional = useAppSelector((state) => state.booking.search_activities.filters_additional);
  let toursMostLovedFiltered = FilteredToursByAdditionalFilters(filtersAdditional.fitlers, tours_most_loved);
  let toursTheRestFiltered = FilteredToursByAdditionalFilters(filtersAdditional.fitlers, tours_the_rest);

  /*if(sorting !== EBookingSorting.RECOMMENDED){
    toursTheRestFiltered = [...toursMostLovedFiltered, ...toursTheRestFiltered];
    toursMostLovedFiltered = [];
  }*/
  if(sorting === EBookingSorting.RATING_DESCENDING){
    toursMostLovedFiltered = toursMostLovedFiltered.sort((a, b) => Number(b.rating.score) - Number(a.rating.score));
    toursTheRestFiltered = toursTheRestFiltered.sort((a, b) => Number(b.rating.score) - Number(a.rating.score));
  }
  else if(sorting === EBookingSorting.PRICE_ASCENDING){
    toursMostLovedFiltered = toursMostLovedFiltered.sort((a, b) => Number(a.price) - Number(b.price));
    toursTheRestFiltered = toursTheRestFiltered.sort((a, b) => Number(a.price) - Number(b.price));
  }
  else if(sorting === EBookingSorting.PRICE_DESCENDING){
    toursMostLovedFiltered = toursMostLovedFiltered.sort((a, b) => Number(b.price) - Number(a.price));
    toursTheRestFiltered = toursTheRestFiltered.sort((a, b) => Number(b.price) - Number(a.price));
  }

  return <>
    <ExperiencesInSearchResults 
      tours_most_loved={toursMostLovedFiltered} 
      tours_the_rest={toursTheRestFiltered}
      onTour={(t)=>{
        router.push(`/tour/${t.id}?${params.toString()}`);
      }}
      />
  </>
}


/* ---------- compact catalog row (used for "more of {city}" — smaller cards
   below the big most-loved SwipeTourCards) ---------- */
function TourRow({ t, wished, onWishlist, onOpen, city }: {
  t: ITourThumbnail;
  wished: boolean;
  onWishlist: () => void;
  onOpen: () => void;
  city: string;
}) {

  const rateState = useAppSelector((state) => state.controls.rate);
  const priceDetails = GetPriceByCurrency({
    priceEuros: Number(t.price),
    rate: rateState.selectedRate,
    decimals: 2
  });

  const rowTitle = city ? (t.shortTitle || t.title).replace(new RegExp('^' + city + '\\s*[:,\u2013\u2014-]\\s*'), '') : (t.shortTitle || t.title);
  return (
    <div className="explore-more-cell" style={{ position: 'relative' }}>
      <Link 
        href={`/tour/${t.id}`}
        // onClick={onOpen} 
        style={{ display: 'flex', alignItems: 'center', gap: 13, width: '100%', padding: 11, background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-xs)', cursor: 'pointer', textAlign: 'left' }}>
        <div style={{ width: 104, height: 104, flex: 'none', borderRadius: 'var(--radius-md)', background: `url(${t.image}) center/cover` }} />
        
        <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4, paddingRight: 22 }}>
          <span style={{ fontSize: 14.5, fontWeight: 700, color: 'var(--wit-navy-800)', lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{rowTitle}</span>
          <span style={{ fontSize: 12.5, color: 'var(--color-text-subtle)' }}>{t.duration} · <span style={{ color: 'var(--wit-yellow-600)', fontWeight: 700 }}>★ {t.rating.score}</span> ({t.rating.count})</span>
          <span style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap', rowGap: 2 }}>
            
            
            <span data-control-type="experience-price" style={{ fontSize: 14.5, fontWeight: 800, color: 'var(--wit-navy-800)' }}>From {
              // window.WIT_DATA.CUR ? window.WIT_DATA.CUR.fmt(t.price, 0) : '€' + t.price
              // '€' + Number(t.price).toFixed(2)
              priceDetails.symbolAndPrice
            }</span>


            {

              // t.skipLine
              1 === 1
              && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 10.5, fontWeight: 700, color: 'var(--wit-navy-600)' }}><Icon name="ticket" size={11} color="var(--wit-navy-600)" />Reserved entry</span>}
            {
              // window.WIT_DATA.hasPrivate && window.WIT_DATA.hasPrivate(t) 
              1 === 1
              && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 10.5, fontWeight: 700, color: 'var(--wit-navy-600)' }}><Icon name="user" size={11} color="var(--wit-navy-600)" />Private available</span>}
          </span>
        </span>

        <Icon name="chevron-right" size={16} color="var(--wit-gray-400)" style={{ flex: 'none' }} />
      </Link>
      {onWishlist && (
        <button aria-label={wished ? 'Remove from saved' : 'Save walk'} aria-pressed={!!wished} onClick={(e) => { e.stopPropagation(); onWishlist(); }} style={{ position: 'absolute', top: 8, right: 8, width: 30, height: 30, borderRadius: '50%', border: '1px solid var(--color-border)', background: 'rgba(255,255,255,.9)', backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: 0 }}>
          <Icon name="heart" size={15} color={wished ? 'var(--wit-coral, #e2564d)' : 'var(--wit-navy-600)'} fill={wished ? 'var(--wit-coral, #e2564d)' : 'none'} />
        </button>
      )}
    </div>
  );
}






/* ---------- private tour CTA — hands off to the Bespoke inquiry (real
   collection: request text + email + optional phone), never a fake submit ---------- */
export function PrivateTour() {

  const router = useRouter()

  const go = () => {
    // window.WIT_TRACK && window.WIT_TRACK('private_tour_request'); window.WIT_BESPOKE_INTENT = true; 
    // window.WIT_NAV && window.WIT_NAV('bespoke', { from: 'search' }); 
    router.push(`/private-and-bespoke`)
  };
  return (
    <section style={{ padding: '24px 20px 0' }}>
      <div style={{ background: 'var(--wit-navy-800)', borderRadius: 'var(--radius-xl)', padding: '26px 22px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -30, right: -20, width: 130, height: 130, borderRadius: '50%', background: 'rgba(245,193,66,.16)' }} />
        <Eyebrow color="var(--wit-yellow-400)">Made for you</Eyebrow>
        <h2 style={{ fontSize: 23, fontWeight: 800, letterSpacing: '-0.02em', color: '#fff', margin: '6px 0 8px', lineHeight: 1.2 }}>Want something just for you?</h2>
        <p style={{ fontSize: 14.5, lineHeight: 1.55, color: 'rgba(255,255,255,.82)', margin: '0 0 16px' }}>
          Art, food, hidden corners, special access. Private days across Italy, crafted for your group.
        </p>
        <Button variant="accent" size="lg" fullWidth rightIcon="arrow-right" onClick={go}>Request your private walk</Button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginTop: 12, fontSize: 12, color: 'rgba(255,255,255,.65)' }}>
          <Icon name="message" size={13} color="var(--wit-yellow-400)" style={{ flex: 'none' }} />Two minutes, in your own words — a local planner replies within one working day.
        </div>
      </div>
    </section>
  );
}

export function PrivateTourWrap() {
  return <>
    <PrivateTour />
  </>
}