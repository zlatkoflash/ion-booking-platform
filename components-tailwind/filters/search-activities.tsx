"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Icon, IconButton } from "../icons";
import { Button, DateChips, ISearchItem, PartyPicker, partySummary, PlaceField, SheetGrip } from "../shared";
import { WIT_DATA } from "@/utils/template-demo-data";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { clearAdditionalFilters, EBookingSorting, setBookingSorting, setLoadedToursForAdditionalFilters, setSearchActivitiesOpen, setSearchAdditionalFilters, setSearchAdditionalFiltersOpened, setSearchCity, setSearchDateAndDateLabel, setSearchParticipants } from "@/redux/booking/bookingSlice";
import { useRouter } from "@/translations-engine/routing";
import { participantsCount } from "@/utils/booking-client";
import { updateUrlParam } from "@/utils/navigation";
import { useSearchParams } from "next/navigation";
import { ITourThumbnail } from "@/utils/interface-frontend";
import { FilteredToursByAdditionalFilters } from "@/redux/booking/bookingUtils";
import { SortDropdown } from "./DropdownSort";


/**
 * MenuSheet should go somewhere is the header or menu
 * @param param0 
 * @returns 
 */
export function MenuSheet({ open, onClose, onGo }: {
  open: boolean;
  onClose: () => void;
  onGo: (go: string) => void;
}) {


  const tTemplate = useTranslations("TemplateClaude");

  const D = WIT_DATA;
  const panelRef = useRef(null);

  // useSheetHistory(open, onClose);

  const [, bumpPrefs] = useState(0);
  useEffect(() => {
    /*const f = () => bumpPrefs(t => t + 1);
    window.addEventListener('wit:prefs', f);
    return () => window.removeEventListener('wit:prefs', f);*/
  }, []);
  const prefs: any =
    // (D.PREFS && D.PREFS.get()) || 
    {};
  const setPref = (k: string, v: string) => {
    // if (D.PREFS) D.PREFS.set(k, v); 
    // window.WIT_TRACK && window.WIT_TRACK('pref_change', { [k]: v }); 
  };
  const lang = prefs.lang || 'English', cur = prefs.cur || 'EUR €';
  const PrefChip = ({ on, label, onPick }: { on: boolean; label: string; onPick: () => void; }) => (
    <button onClick={onPick} style={{ flex: 'none', padding: '7px 13px', borderRadius: 'var(--radius-pill)', border: on ? '1.5px solid var(--wit-navy-600)' : '1px solid var(--color-border)', background: on ? 'var(--wit-navy-600)' : 'var(--color-surface)', color: on ? '#fff' : 'var(--wit-navy-800)', fontSize: 13, fontWeight: on ? 700 : 600, cursor: 'pointer', whiteSpace: 'nowrap' }}>{label}</button>
  );
  const items = [
    { icon: 'search', label: tTemplate('explore_florence'), sub: tTemplate('explore_florence_sub'), go: 'search' },
    { icon: 'sparkles', label: tTemplate('private_bespoke'), sub: tTemplate('private_bespoke_sub'), go: 'bespoke' },
    { icon: 'heart', label: tTemplate('saved_walks'), sub: tTemplate('saved_walks_sub'), go: 'saved' },
    { icon: 'ticket', label: tTemplate('my_trips'), sub: tTemplate('my_trips_sub'), go: 'account' },
    { icon: 'compass', label: tTemplate('about_us'), sub: tTemplate('about_us_sub'), go: 'about' },
    { icon: 'message', label: tTemplate('help_contact'), sub: D.CONTACT.hours, go: 'help' },
  ];
  return (
    <div aria-hidden={!open} style={{ position: 'absolute', inset: 0, zIndex: 90, pointerEvents: open ? 'auto' : 'none' }}>
      <div onClick={onClose} style={{ position: 'absolute', inset: 0, background: 'rgba(10,37,71,.45)', opacity: open ? 1 : 0, transition: 'opacity .3s', backdropFilter: open ? 'blur(3px)' : 'none' }} />
      <div ref={panelRef} className="wit-sheet" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, maxHeight: '88%', overflowY: 'auto', scrollbarWidth: 'none', background: 'var(--color-surface)', borderRadius: '24px 24px 0 0', boxShadow: 'var(--shadow-xl)', transform: open ? 'translateY(0)' : 'translateY(110%)', visibility: open ? 'visible' : 'hidden', transition: 'transform .34s cubic-bezier(.22,1,.36,1), visibility 0s ' + (open ? '0s' : '.34s'), padding: '12px 20px calc(20px + env(safe-area-inset-bottom))' }}>
        <SheetGrip onClose={onClose} sheetRef={panelRef} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <h3 style={{ fontSize: 20, fontWeight: 800, color: 'var(--wit-navy-800)', margin: 0 }}>{tTemplate("menu")}</h3>
          <IconButton icon="x" label="Close menu" size="sm" variant="ghost" onClick={onClose} />
        </div>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {items.map(it => (
            <button key={it.label} onClick={() => { onClose(); onGo(it.go); }} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', background: 'var(--color-surface)', cursor: 'pointer', textAlign: 'left' }}>
              <span style={{ width: 36, height: 36, flex: 'none', borderRadius: 'var(--radius-sm)', background: 'var(--wit-yellow-50)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={it.icon} size={17} color="var(--wit-yellow-600)" /></span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: 'block', fontSize: 14.5, fontWeight: 700, color: 'var(--wit-navy-800)' }}>{it.label}</span>
                <span style={{ display: 'block', fontSize: 12, color: 'var(--color-text-subtle)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{it.sub}</span>
              </span>
              <Icon name="chevron-right" size={16} color="var(--wit-gray-400)" />
            </button>
          ))}
        </nav>
        <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--color-border)' }}>
          <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--color-text-subtle)', marginBottom: 8 }}>{tTemplate('language')}</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {['English', 'Italiano', 'Español', 'Français'].map(l => <PrefChip key={l} on={lang === l} label={l} onPick={() => setPref('lang', l)} />)}
          </div>
          {lang !== 'English' && <div style={{ fontSize: 11.5, lineHeight: 1.5, color: 'var(--color-text-subtle)', marginTop: 8 }}>Interface translation arrives at launch — your walk's spoken language is chosen at booking.</div>}
          <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--color-text-subtle)', margin: '12px 0 8px' }}>{tTemplate('currency')}</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {['EUR €', 'USD $', 'GBP £'].map(c => <PrefChip key={c} on={cur === c} label={c} onPick={() => setPref('cur', c)} />)}
          </div>
          {cur !== 'EUR €' && <div style={{ fontSize: 11.5, lineHeight: 1.5, color: 'var(--color-text-subtle)', marginTop: 8 }}>Prices now show in {cur.split(' ')[0]} at an indicative rate — you'll always be charged in euro.</div>}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 20px', fontSize: 13, marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--color-border)' }}>
          <a onClick={() => { onClose(); onGo('about'); }} style={{ color: 'var(--wit-navy-600)', fontWeight: 600, cursor: 'pointer' }}>{tTemplate("about_us")}</a>
          <a onClick={() => { onClose(); onGo('help'); }} style={{ color: 'var(--wit-navy-600)', fontWeight: 600, cursor: 'pointer' }}>{tTemplate("faq")}</a>
          <a onClick={() => {
            onClose();
            // window.WIT_NAV && window.WIT_NAV('legal', { doc: 'terms' }); 
          }} style={{ color: 'var(--wit-navy-600)', fontWeight: 600, cursor: 'pointer' }}>{tTemplate("terms")}</a>
          <a onClick={() => {
            onClose();
            // window.WIT_NAV && window.WIT_NAV('legal', { doc: 'privacy' }); 
          }} style={{ color: 'var(--wit-navy-600)', fontWeight: 600, cursor: 'pointer' }}>{tTemplate("privacy")}</a>
        </div>
      </div>
    </div>
  );
}



export function SearchSheet({ open, onClose, onSubmit, onTour }: {
  open: boolean;
  onClose: () => void;
  onSubmit: () => void;
  onTour: (searchItem: ISearchItem) => void;
}) {
  const tTemplate = useTranslations("TemplateClaude");

  const filters = useAppSelector((state) => state.booking.search_activities.filters);
  const dispatch = useAppDispatch()

  // const saved = window.WIT_STATE || {};
  // const saved = {};
  /*const [where, setWhere] = useState(
    // saved.where || 
    'Florence');
  const [whenKey, setWhenKey] = useState<string | null>(
    // saved.whenKey || 
    null
  );
  const [whenLabel, setWhenLabel] = useState(
    // saved.whenLabel || 
    'Any date'
  );
  const [party, setParty] = useState(
    // saved.party || 
    { adults: 2, children: 0, infants: 0 }
  );*/
  const panelRef = useRef(null);
  // useSheetHistory(open, onClose);
  const submit = () => {
    // window.WIT_STATE = { whenKey, whenLabel, party, where: where.trim() || 'Florence' };
    // onSubmit ? onSubmit(where.trim() || 'Florence') : onClose();
    onSubmit();
  };

  const D = WIT_DATA;

  return (
    <div id="popup-search" aria-hidden={!open} style={{
      position: 'fixed', inset: 0, zIndex: 80, pointerEvents: open ? 'auto' : 'none',
    }}>
      <div onClick={onClose} style={{
        position: 'absolute', inset: 0, background: 'rgba(10,37,71,.45)',
        opacity: open ? 1 : 0, transition: 'opacity .3s', backdropFilter: open ? 'blur(3px)' : 'none',
      }} />
      <div className="wit-sheet" ref={panelRef} style={{
        position: 'absolute', left: 0, right: 0, bottom: 0, maxHeight: '88%', display: 'flex', flexDirection: 'column', background: 'var(--color-surface)',
        borderRadius: '24px 24px 0 0', boxShadow: 'var(--shadow-xl)',
        transform: open ? 'translateY(0)' : 'translateY(110%)', transition: 'transform .34s cubic-bezier(.22,1,.36,1)',
      }}>
        <div style={{ flex: 'none', padding: '12px 20px 0' }}>
          <SheetGrip onClose={onClose} sheetRef={panelRef} />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <h3 style={{ fontSize: 20, fontWeight: 800, color: 'var(--wit-navy-800)', margin: 0 }}>{tTemplate("find_your_walk")}</h3>
            <IconButton icon="x" label="Close" size="sm" variant="ghost" onClick={onClose} />
          </div>
        </div>
        <div onKeyDown={e => { if (e.key === 'Enter') submit(); }} style={{ overflowY: 'auto', overflowX: 'hidden', padding: '0 20px 8px', scrollbarWidth: 'none', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <PlaceField
            value={filters.city}
            onChange={(city: string) => {
              // setWhere
              dispatch(setSearchCity(city))
            }} onPickTour={onTour} />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
            {D.CITIES.map(c => (
              <button key={c.name} onClick={() => {
                // setWhere(c.name)
                dispatch(setSearchCity(c.name))
              }} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 'var(--radius-pill)', border: '1px solid var(--color-border)', background: filters.city === c.name ? 'var(--wit-navy-800)' : 'var(--color-surface)', color: filters.city === c.name ? '#fff' : 'var(--wit-navy-800)', fontSize: 13.5, fontWeight: 600, cursor: 'pointer' }}>
                {c.name}{c.status !== 'live' && <span style={{ fontSize: 10.5, fontWeight: 700, opacity: .7 }}>soon</span>}
              </button>
            ))}
          </div>

          <DateChips
            value={filters.date}
            onChange={(value: string | null, label: string) => {
              // setWhenKey(value); 
              // setWhenLabel(label); 
              dispatch(
                setSearchDateAndDateLabel({ date: value, labeldDate: label })
              )
            }} />
          <PartyPicker party={filters.participantsCount} setParty={(party) => {
            // setParty();
            dispatch(
              setSearchParticipants(party)
            )
          }} />
        </div>
        <div style={{ flex: 'none', padding: '10px 20px calc(20px + env(safe-area-inset-bottom))', borderTop: '1px solid var(--color-border)' }}>
          <div style={{ fontSize: 12.5, color: 'var(--color-text-subtle)', marginBottom: 8 }}>{filters.labeldDate} · {
            partySummary(filters.participantsCount)
            // 'children 5, infants 7'
          }</div>
          <Button variant="accent" size="lg" fullWidth leftIcon="search" onClick={submit}>{tTemplate("search_walks")}</Button>
        </div>
      </div>
    </div>
  );
}

export function SearchSheetWrap() {

  const search_activities = useAppSelector(state => state.booking.search_activities);
  const dispatch = useAppDispatch()

  const router = useRouter()


  return <>
    <SearchSheet open={search_activities.open} onClose={() => {
      dispatch(
        setSearchActivitiesOpen(false)
      )
    }} onSubmit={() => {
      console.log("Searching on submit....");

      router.push(`/experiences-search/?${new URLSearchParams({
        date: search_activities.filters.date === null ? "" : search_activities.filters.date,
        // participants: JSON.stringify(search_activities.filters.participantsCount),
        cadults: search_activities.filters.participantsCount.adults.toString(),
        cchildren: search_activities.filters.participantsCount.children.toString(),
        cinfants: search_activities.filters.participantsCount.infants.toString(),
        city: search_activities.filters.city
      }).toString()}`);

      dispatch(
        setSearchActivitiesOpen(false)
      )

    }} onTour={(searchItem: ISearchItem) => {

      if (searchItem.kind === "sight") {
        // here navigation to the tour
        router.push(`/tour/${searchItem.tourId}?${new URLSearchParams({
          date: search_activities.filters.date === null ? "" : search_activities.filters.date,
          participants: JSON.stringify(search_activities.filters.participantsCount),
        }).toString()}`);
      }

    }} />
  </>
}



export function BtnSearchExperiences() {

  const filters = useAppSelector(state => state.booking.search_activities.filters);
  const dispatch = useAppDispatch();

  const canon = filters.city || 'Florence';
  const activeCount = 699;


  return <>
    <div className="hidden lg:flex items-center gap-3 px-5 pt-4 md:px-8 xl:px-10">
      <button onClick={() => {
        // setRefine(true)
        dispatch(setSearchActivitiesOpen(true));
      }} className="flex h-12 w-full max-w-[640px] cursor-pointer items-center gap-3 rounded-pill border border-slate-300 bg-slate-50 px-4 text-left shadow-xs hover:border-slate-400">
        <Icon name="search" size={17} color="var(--wit-navy-600)" />
        <span className="min-w-0 flex-1 truncate text-[14px] font-bold text-navy-800">{canon}<span className="font-semibold text-slate-600"> · {filters.labeldDate || 'Any date'} · {participantsCount(filters.participantsCount)} guest{participantsCount(filters.participantsCount) !== 1 ? 's' : ''}{
        // activeCount ? ` · ${activeCount} filter${activeCount > 1 ? 's' : ''}` : ''
          }</span></span>
        <span className="flex-none text-[12.5px] font-bold text-navy-600 underline">Edit</span>
      </button>
    </div>
  </>
}

export function BtnSearchExperiencesWrap() {
  return <>
    <BtnSearchExperiences />
  </>
}



export function ResultsIntroAndSorting() {

  const filters = useAppSelector(state => state.booking.search_activities.filters);
  const sorting = useAppSelector(state => state.booking.search_activities.sorting);
  const dispatch = useAppDispatch();

  const canon = filters.city || 'Florence';
  const results = [1, 2, 3, 4];
  const filtering = false;
  const sort = 'rec';

  const sortLabel = "Recommended";
  const viaSight = false;
  const bestMatch = false;

  return <>
    {/* results intro */}
    <div style={{ padding: '16px 20px 6px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10 }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 21, fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--wit-navy-800)' }}>Walks in {canon}</div>
          <div style={{ fontSize: 13, color: 'var(--color-text-subtle)', marginTop: 2 }}>{results.length} {results.length === 1 ? 'walk' : 'walks'}{filtering ? ' match your filters' : ' · free cancellation'}</div>
        </div>
        
        
        
        {
          /*<button onClick={() => {
          // cycleSort
        }} aria-label={'Sort — now: ' + sortLabel + '. Tap to change'} style={{ flex: 'none', display: 'inline-flex', alignItems: 'center', gap: 5, padding: '7px 12px', borderRadius: 'var(--radius-pill)', border: sort !== 'rec' ? '1.5px solid var(--wit-navy-800)' : '1px solid var(--color-border-strong)', background: sort !== 'rec' ? 'var(--wit-navy-800)' : 'var(--color-surface)', color: sort !== 'rec' ? '#fff' : 'var(--wit-navy-800)', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap', marginBottom: 2 }}>
          <Icon name="chevron-down" size={13} color={sort !== 'rec' ? '#fff' : 'var(--wit-navy-600)'} />{sortLabel}
        </button>*/
        }
        <SortDropdown 
          sort={sorting} 
          onChange={(v:string) => {
            dispatch(setBookingSorting(v as EBookingSorting));
          }} />


      </div>
      {viaSight && !bestMatch && (
        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginTop: 10, padding: '9px 12px', background: 'var(--wit-yellow-50)', border: '1px solid var(--wit-yellow-200)', borderRadius: 'var(--radius-md)' }}>
          <Icon name="landmark" size={15} color="var(--wit-yellow-700)" style={{ flex: 'none', marginTop: 1 }} />
          <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--wit-navy-800)' }}>“{(filters.city || '').trim()}” is part of our {canon} walks — showing everything in {canon}.</span>
        </div>
      )}
    </div>
  </>
}

export function ResultsIntroAndSortingWrap() {
  return <>
    <ResultsIntroAndSorting />
  </>
}



export function AdditionalFilters() {

  const activeCount = 0;
  // const D = WIT_DATA;
  // const urlParams
  const searchParams = useSearchParams();
  const category = searchParams.get("category"); // string | null
  const [cat, setCat] = useState(category || "all");
  const updateUrlParamFor = updateUrlParam();

  const CATEGORIES = [
    { id: 'all', label: 'All walks', icon: 'compass' },
    { id: 'art', label: 'Art & museums', icon: 'image' },
    { id: 'history', label: 'History', icon: 'landmark' },
    // { id: 'food', label: 'Food & wine', icon: 'utensils' },
    { id: 'views', label: 'Views', icon: 'mountain' },
  ];

  const dispatch = useAppDispatch();

  return <>
    {/* one refine row: Filters button + category intent chips (right-edge fade = more to scroll) */}
    <div style={{ position: 'relative' }}>
      <div role="group" aria-label="Refine" style={{ display: 'flex', gap: 8, overflowX: 'auto', padding: '10px 20px 4px', scrollbarWidth: 'none' }}>
        <button aria-haspopup="dialog" onClick={() => {
          // window.WIT_TRACK && window.WIT_TRACK('filter_sheet_open'); setFilterSheet(true); 
          dispatch(setSearchAdditionalFiltersOpened(true));
        }} style={{ flex: 'none', display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 'var(--radius-pill)', border: activeCount ? '1.5px solid var(--wit-navy-800)' : '1px solid var(--color-border-strong)', background: activeCount ? 'var(--wit-navy-800)' : 'var(--color-surface)', color: activeCount ? '#fff' : 'var(--wit-navy-800)', fontSize: 13, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>
          <Icon name="filter" size={14} color={activeCount ? '#fff' : 'var(--wit-navy-600)'} />Filters{activeCount ? ` · ${activeCount}` : ''}
        </button>
        {
        // D.CATEGORIES.map(c => {
        CATEGORIES.map(c=>{
          const on = cat === c.id;
          return (
            <button key={c.id} aria-pressed={on} onClick={() => {
              setCat(c.id);
              updateUrlParamFor(
                [{paramName: 'category', paramValue: c.id}]
              );
            }} style={{ flex: 'none', display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 'var(--radius-pill)', border: on ? '1.5px solid var(--wit-yellow-600)' : '1px solid var(--color-border)', background: on ? 'var(--wit-yellow-50)' : 'var(--color-surface)', color: 'var(--wit-navy-800)', fontSize: 13, fontWeight: on ? 700 : 600, cursor: 'pointer', whiteSpace: 'nowrap' }}>
              <Icon name={c.icon} size={14} color={on ? 'var(--wit-yellow-700)' : 'var(--wit-navy-600)'} />{c.label}
            </button>
          );
        })}
      </div>
      <span aria-hidden="true" style={{ position: 'absolute', top: 0, right: 0, bottom: 4, width: 34, background: 'linear-gradient(90deg, transparent, var(--color-bg) 82%)', pointerEvents: 'none' }} />
    </div>
  </>
}

export function AdditionalFiltersWrap() {
  return <>
    <AdditionalFilters />
  </>
}



/* ---------- filters bottom sheet (booleans moved off the results header) ---------- */
function FilterSheet({
  open,
  active,
  count,
  onToggle,
  onClear,
  onClose,
}: {
  open: boolean;
  active: {
    [key: string]: boolean;
  };
  count: number;
  onToggle: (key: string) => void;
  onClear: () => void;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const loadedTours = useAppSelector((state) => state.booking.search_activities.filters_additional.tours);

  const FILTERS = [
    { id: "cancel", label: "Free cancellation", icon: "calendar" },
    { id: "top", label: "Top rated 4.8+", icon: "star" },
    { id: "skip", label: "Reserved entry", icon: "ticket" },
    { id: "small", label: "Small group", icon: "users" },
    { id: "vip", label: "VIP group", icon: "users" },
    { id: "private", label: "Private group", icon: "users" },
  ];

  const updateUrlParamFor = updateUrlParam();

  const filteredTours = FilteredToursByAdditionalFilters(
    active,
    loadedTours
  )

  /*const filteredTours = loadedTours.filter((tour: ITourThumbnail) => {
    
    if(active['top'] && tour.rating.score < 4.8) {
      return false;
    }
    if(active['cancel'] && tour.free_cancellation!==true) {
      return false;
    }
    if(active['skip'] && tour.reserved_entry!==true) {
      return false;
    }
    if(active['small'] && tour.small_group!==true) {
      return false;
    }
    if(active['vip'] && tour.vip_group!==true) {
      return false;
    }
    if(active['private'] && tour.private_group!==true) {
      return false;
    }
    return true;
    // return filterChecked;
  });*/

  return (
    <div
      aria-hidden={!open}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 82,
        pointerEvents: open ? "auto" : "none",
      }}
    >
      <div
        onClick={onClose}
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(10,37,71,.45)",
          opacity: open ? 1 : 0,
          transition: "opacity .3s",
          backdropFilter: open ? "blur(3px)" : "none",
        }}
      />

      <div
        className="wit-sheet"
        ref={panelRef}
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          background: "var(--color-surface)",
          borderRadius: "24px 24px 0 0",
          boxShadow: "var(--shadow-xl)",
          transform: open ? "translateY(0)" : "translateY(110%)",
          transition: "transform .34s cubic-bezier(.22,1,.36,1)",
        }}
      >
        <div style={{ padding: "12px 20px 4px" }}>
          <SheetGrip onClose={onClose} sheetRef={panelRef} />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <h3
              style={{
                fontSize: 20,
                fontWeight: 800,
                color: "var(--wit-navy-800)",
                margin: 0,
              }}
            >
              Filters
            </h3>
            <IconButton
              icon="x"
              label="Close"
              size="sm"
              variant="ghost"
              onClick={onClose}
            />
          </div>
        </div>

        <div
          style={{
            padding: "8px 20px 4px",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {FILTERS.map((f, i) => {
            const on = !!active[f.id];
            return (
              <div
                key={f.id}
                role="switch"
                aria-checked={on}
                tabIndex={0}
                onClick={() => onToggle(f.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onToggle(f.id);
                  }
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "14px 0",
                  borderTop: i ? "1px solid var(--color-border)" : "none",
                  cursor: "pointer",
                }}
              >
                <Icon name={f.icon} size={18} color="var(--wit-navy-600)" />
                <span
                  style={{
                    flex: 1,
                    fontSize: 15,
                    fontWeight: 700,
                    color: "var(--wit-navy-800)",
                  }}
                >
                  {f.label}
                </span>
                <span
                  style={{
                    width: 26,
                    height: 26,
                    flex: "none",
                    borderRadius: 8,
                    border: `2px solid ${
                      on ? "var(--wit-navy-600)" : "var(--color-border-strong)"
                    }`,
                    background: on ? "var(--wit-navy-600)" : "transparent",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {on && (
                    <Icon name="check" size={15} color="#fff" strokeWidth={3} />
                  )}
                </span>
              </div>
            );
          })}
        </div>

        <div
          style={{
            display: "flex",
            gap: 10,
            padding: "12px 20px calc(20px + env(safe-area-inset-bottom))",
            borderTop: "1px solid var(--color-border)",
          }}
        >
          <div style={{ flex: 1 }}>
            <Button variant="secondary" size="lg" fullWidth onClick={onClear}>
              Clear all
            </Button>
          </div>
          <div style={{ flex: 1.6 }}>
            <Button variant="primary" size="lg" fullWidth onClick={onClose}>
              {`Show ${filteredTours.length} walk${filteredTours.length !== 1 ? "s" : ""}`}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * 
 * @returns This will filter, filter the loaded tours
 */
export function FilterSheetWrap(
  {tours}
  :
  {tours:ITourThumbnail[] }
) {

  const dispatch = useAppDispatch()
  const filtersAdditional = useAppSelector((state) => state.booking.search_activities.filters_additional);

  const updateUrlParamFor = updateUrlParam(); 

  useEffect(()=>{
    dispatch(setLoadedToursForAdditionalFilters(tours));
  }, [tours]);

  return <FilterSheet 
    open={filtersAdditional.opened} 
    active={filtersAdditional.fitlers} 
    count={filtersAdditional.tours.length} onToggle={(v) => {
    console.log("On filters toggle:", v);
    dispatch(setSearchAdditionalFilters(v));
    // updateUrlParamFor([{paramName: v, paramValue: 'Y'}]);
  }} onClear={() => {

    dispatch(clearAdditionalFilters());

  }} onClose={() => {
    dispatch(setSearchAdditionalFiltersOpened(false));
  }} />
}