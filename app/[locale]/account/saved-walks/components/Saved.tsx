"use client";

import { Icon, IconButton } from "@/components-tailwind/icons";
import { Button, SwipeTourCard } from "@/components-tailwind/shared";
import { useRouter } from "@/translations-engine/routing";
import { ITourThumbnail } from "@/utils/interface-frontend";
import { WIT_DATA } from "@/utils/template-demo-data";
import { Fragment } from "react/jsx-runtime";

export function SavedScreen({ onBack, onTour, onExplore, tabbed, tours }: {
  onBack: () => void;
  onTour: (tour: ITourThumbnail) => void;
  onExplore: () => void;
  tabbed: boolean;
  tours: ITourThumbnail[]
}) {
  const D = WIT_DATA;
  // const { wish, toggle, count } = useWishlist();
  const { wish, 
    // toggle, 
    count } = {
    wish: {},
    // toggle: (t: ITourThumbnail) => { },
    count: 0
  };
  // const tours = Object.keys(wish).filter(id => wish[id]).map(id => D.ALL_TOURS[id]).filter(Boolean);
  // const tours = D.TOURS as any as ITourThumbnail[];
  /* Availability intelligence — from the cross-model review: saved walks show
     a live signal derived from the same slot engine the rest of the app uses
     (honest, per-slot scarcity — never a fake counter). */
  const signal = (t: any) => {
    const s = D.AVAILABILITY.soonestScarcity(t.id);
    if (s) return { label: `Only ${s.left} left ${s.when}`, tone: 'onImage' };
    if (t.originalPrice) return {
      label: `Price drop · was ${
        // D.CUR ? D.CUR.fmt(t.originalPrice, 0) : '€' + t.originalPrice
        `€500.00`
        }`, tone: 'success'
    };
    return t.badge;
  };
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--color-bg)' }}>
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 10, padding: 'calc(env(safe-area-inset-top) + 12px) 16px 12px', borderBottom: '1px solid var(--color-border)', background: 'var(--color-surface)' }}>
        {!tabbed && <IconButton icon="chevron-left" label="Back" size="sm" variant="surface" onClick={onBack} />}
        <span style={{ flex: 1, fontSize: 16, fontWeight: 800, color: 'var(--wit-navy-800)' }}>Saved walks</span>
        {count > 0 && <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--wit-navy-700)', background: 'var(--wit-yellow-50)', border: '1px solid var(--wit-yellow-200)', borderRadius: 'var(--radius-pill)', padding: '4px 10px' }}>{count} saved</span>}
      </div>
      <div data-scroll="column" style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', scrollbarWidth: 'none', paddingBottom: 28 }}>
        {tours.length === 0 ? (
          <Empty onExplore={onExplore} />
        ) : (
          <Fragment>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: '16px 20px 0' }}>
              {tours.map(t => (
                <SwipeTourCard
                  key={t.id}
                  // t={t}
                  t={t}
                  onOpen={() => {
                    // onTour(t)
                  }}
                  // wished={true}
                  // wished={t.wished}
                  // {...cardProps(t)} 
                  // badge={signal(t)} 
                  // badge={{}}
                  // wishlisted={!!wish[t.id]} 

                  /*onWishlist={() => {
                    // toggle(t)
                  }}*/
                  // onClick={() => onTour(t)} 
                  ctaLabel="View details"
                />
              ))}
            </div>
            <p style={{ fontSize: 12.5, color: 'var(--color-text-subtle)', padding: '14px 20px 0', margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Icon name="check-circle" size={14} color="var(--wit-success)" style={{ flex: 'none' }} /> We watch availability and prices on every saved walk — badges update as spots fill.
            </p>
          </Fragment>
        )}
      </div>
    </div>
  );
}

function Empty({ onExplore }: { onExplore: () => void }) {
  return (
    <div style={{ textAlign: 'center', padding: '56px 28px 8px' }}>
      <div style={{ width: 68, height: 68, borderRadius: '50%', background: 'var(--wit-cream)', border: '1px solid var(--wit-yellow-200)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
        <Icon name="heart" size={28} color="var(--wit-yellow-600)" />
      </div>
      <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--wit-navy-800)' }}>No saved walks yet</div>
      <p style={{ fontSize: 14, lineHeight: 1.55, color: 'var(--color-text-muted)', margin: '6px auto 18px', maxWidth: 260 }}>Tap the heart on any walk and it will wait for you here.</p>
      <Button variant="primary" size="md" rightIcon="arrow-right" onClick={onExplore}>Explore Florence walks</Button>
    </div>
  );
}

export function SavedScreenWrap(
  { tours }
    :
    {
      tours: ITourThumbnail[]
    }
) {

  const router = useRouter()

  return <>
    <div style={{ flex: 1, minHeight: 0, animation: 'wit-screen .28s cubic-bezier(.22,1,.36,1)' }}>
      <SavedScreen
        tours={tours}
        onBack={function (): void {
          // throw new Error("Function not implemented.");
          router.back();
        }}
        onTour={function (tour: ITourThumbnail): void {
          // throw new Error("Function not implemented.");
          console.log("SavedScreen:onTour::::");
          // router.push(`/tour/${tour.id}`)
        }}
        onExplore={function (): void {
          // throw new Error("Function not implemented.");
          console.log("SavedScreen:onExplore::::");
        }}
        tabbed={false}
      />
    </div>
  </>
}