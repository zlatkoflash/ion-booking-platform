"use client";

import { useTranslations } from "next-intl";
import { Icon } from "../icons";
import { Badge, railProps, railStyle, SectionHead } from "../shared";
import { WIT_DATA } from "@/utils/template-demo-data";
import { useRouter } from "@/translations-engine/routing";
import { ICityThumbnail } from "@/utils/interface-frontend";



export function Cities({ onExplore, cities }: { onExplore: (city: string) => void, cities: ICityThumbnail[] }) {

  const tTemplate = useTranslations("TemplateClaude");

  // console.log("D.CITIES:", D.CITIES);


  return (
    <section style={{ paddingTop: 18 }}>
      <SectionHead title={tTemplate("pick_your_city")} />
      {/* Compact nav tiles — the whole tile is the tap target; walk count stays live from data */}
      <div className="wit-rail wit-rail-cities" style={railStyle} {...railProps('Destinations')}>
        {cities.map(c => (
          <button key={c.name} onClick={() => onExplore && onExplore(c.name)} className="wit-press" aria-label={c.name + ' — ' + (c.status === 'live' ? c.label : 'coming soon, join the waitlist')} style={{ scrollSnapAlign: 'start', flex: 'none', width: 144, height: 138, position: 'relative', borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: 'none', padding: 0, cursor: 'pointer', textAlign: 'left', boxShadow: 'var(--shadow-sm)', background: `linear-gradient(180deg, rgba(10,37,71,.04) 32%, rgba(10,37,71,.74) 100%), url(${c.image}) center/cover` }}>
            {c.status !== 'live' && <span style={{ position: 'absolute', top: 8, left: 8 }}><Badge tone="onImage" dot>{tTemplate("coming_soon")}</Badge></span>}
            <span style={{ position: 'absolute', left: 12, right: 9, bottom: 9, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 6 }}>
              <span style={{ minWidth: 0 }}>
                <span style={{ display: 'block', color: '#fff', fontSize: 16.5, fontWeight: 800, letterSpacing: '-0.015em', textShadow: '0 1px 8px rgba(0,0,0,.3)' }}>{c.name}</span>
                <span style={{ display: 'block', color: 'rgba(255,255,255,.88)', fontSize: 11.5, fontWeight: 600 }}>{c.status === 'live' ? c.label : 'Join the waitlist'}</span>
              </span>
              <span aria-hidden="true" style={{ width: 27, height: 27, flex: 'none', borderRadius: '50%', background: 'rgba(255,255,255,.94)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-xs)' }}>
                <Icon name="arrow-right" size={14} color="var(--wit-navy-700)" />
              </span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}


export function CitiesWrapper({ cities }: { cities: ICityThumbnail[] }) {

  const router = useRouter();

  return (
    <>
      <Cities onExplore={(city: string) => {
        router.push(`/experiences-search/?${new URLSearchParams({
          // date: search_activities.filters.date === null ? "" : search_activities.filters.date,
          // participants: JSON.stringify(search_activities.filters.participantsCount),
          city: city
        }).toString()}`)
      }} cities={cities} />
    </>
  );
}