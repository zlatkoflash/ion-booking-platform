"use client"

import { WIT_DATA } from "@/utils/template-demo-data";
import { Icon, IconButton } from "../icons";
import { IBooking, ITourThumbnail } from "@/utils/interface-frontend";

/* Review chooser — our ratings are aggregated third-party ("independent"), so
   reviews are posted ON the platforms: Tripadvisor & Google accept reviews from
   direct bookings (GYG/Klook only take their own channel's). No rating gate —
   everyone gets the same doors, plus a private line to the team. */
export function ReviewSheet({
  b,
  tour,
  onClose,
  onDone,
}: {
  b: IBooking;
  tour: ITourThumbnail;
  onClose: () => void;
  onDone: (platformId: string) => void;
}) {
  const D = WIT_DATA;
  const plats = (D.PLATFORMS || []).filter(
    (p) => p.id === "tripadvisor" || p.id === "google"
  );

  console.log("ReviewSheet props:", { b, tour });

  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 90 }}>
      <div
        onClick={onClose}
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(10,25,47,.45)",
        }}
      ></div>
      <div
        className="wit-sheet"
        role="dialog"
        aria-label="Leave a review"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          background: "var(--color-surface)",
          borderRadius: "24px 24px 0 0",
          boxShadow: "var(--shadow-xl)",
          padding: "18px 16px calc(16px + env(safe-area-inset-bottom))",
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: 18,
                fontWeight: 800,
                color: "var(--wit-navy-800)",
              }}
            >
              How was your walk?
            </div>
            <div
              style={{
                fontSize: 12.5,
                color: "var(--color-text-muted)",
                marginTop: 3,
              }}
            >
              {tour.shortTitle || tour.title} · {b.date}
            </div>
          </div>
          <IconButton
            icon="x"
            label="Close"
            size="sm"
            variant="surface"
            onClick={onClose}
          />
        </div>
        <p
          style={{
            fontSize: 13,
            lineHeight: 1.55,
            color: "var(--color-text-muted)",
            margin: "10px 0 4px",
          }}
        >
          Our ratings are independent — they live on review platforms, not on
          our servers. Pick where to share yours:
        </p>
        {plats.map((p) => (
          <a
            key={p.id}
            href={p.url}
            target="_blank"
            rel="noopener"
            onClick={() => onDone(p.id)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "13px 14px",
              marginTop: 8,
              borderRadius: "var(--radius-md)",
              border: "1px solid var(--color-border)",
              background: "var(--color-bg)",
              textDecoration: "none",
            }}
          >
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                background: p.color,
                flex: "none",
              }}
            />
            <span
              style={{
                flex: 1,
                minWidth: 0,
                fontSize: 14.5,
                fontWeight: 800,
                color: "var(--wit-navy-800)",
              }}
            >
              Review on {p.name}
            </span>
            <span
              style={{
                flex: "none",
                fontSize: 11.5,
                color: "var(--color-text-subtle)",
              }}
            >
              ★ {p.score} · {p.count.toLocaleString()}
            </span>
            <Icon
              name="chevron-right"
              size={15}
              color="var(--wit-gray-400)"
              style={{ flex: "none" }}
            />
          </a>
        ))}
        <a
          href={
            "mailto:" +
            ((D.CONTACT || {}).email || "") +
            "?subject=" +
            encodeURIComponent("About my walk — " + (b.ref || ""))
          }
          style={{
            display: "block",
            textAlign: "center",
            marginTop: 14,
            fontSize: 13,
            fontWeight: 700,
            color: "var(--wit-navy-600)",
            textDecoration: "underline",
          }}
        >
          Rather tell us directly? Email the team
        </a>
        <p
          style={{
            fontSize: 11.5,
            lineHeight: 1.5,
            color: "var(--color-text-subtle)",
            textAlign: "center",
            margin: "10px 0 0",
          }}
        >
          Share the honest version — we never filter or reward reviews.
        </p>
      </div>
    </div>
  );
}