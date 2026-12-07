"use client";

import { Button } from "@/components-tailwind/shared";
import { TDSection } from "../TourDetail";
import { Icon } from "@/components-tailwind/icons";
import { ITourThumbnail } from "@/utils/interface-frontend";
import { RefObject, useState } from "react";

export default function MeetingPart(
  {tour, sref}
  :
  {tour:ITourThumbnail, sref:RefObject<HTMLDivElement | null>}
) {

  const meeting = tour.meeting;
  // console.log("meeting::::", meeting);
  const [copied, setCopied] = useState(false);

  return (
    <TDSection title="Meeting & pickup" sref={sref}>
      <div style={{ display: 'flex', gap: 12 }}>
        <span
          style={{
            width: 36,
            height: 36,
            flex: 'none',
            borderRadius: '50%',
            background: 'var(--wit-yellow-500)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="map-pin" size={18} color="var(--wit-navy-800)" />
        </span>

        <div style={{ minWidth: 0, flex: 1 }}>
          <div
            style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '.06em',
              textTransform: 'uppercase',
              color: 'var(--color-text-subtle)',
            }}
          >
            Meeting point
          </div>

          <div
            style={{
              fontSize: 15,
              fontWeight: 700,
              color: 'var(--wit-navy-800)',
              margin: '2px 0',
            }}
          >
            {meeting.name}
          </div>

          <p
            style={{
              fontSize: 13.5,
              color: 'var(--color-text-muted)',
              margin: '0 0 8px',
            }}
          >
            {meeting.address}
          </p>

          <div
            style={{
              fontSize: 13,
              fontWeight: 600,
              color: 'var(--wit-navy-800)',
              margin: '0 0 12px',
              display: 'flex',
              gap: 7,
              alignItems: 'flex-start',
            }}
          >
            <Icon
              name="clock"
              size={15}
              color="var(--wit-yellow-600)"
              style={{ flex: 'none', marginTop: 1 }}
            />
            <span dangerouslySetInnerHTML={{
              __html: meeting.note
            }} />
          </div>

          {meeting.photo && (
            <img
              src={meeting.photo}
              alt={`Meeting point — ${meeting.name || ''}`}
              style={{
                width: '100%',
                maxWidth: 340,
                height: 130,
                borderRadius: 'var(--radius-md)',
                objectFit: 'cover',
                display: 'block',
                margin: '0 0 12px',
              }}
            />
          )}

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Button variant="secondary" size="sm" type="button" 
              rightIcon={copied ? "check" : ""}
            onClick={()=>{
              setCopied(true);
              navigator.clipboard.writeText(meeting.address);
            }}>
              Copy address
            </Button>
            <Button variant="secondary" size="sm" rightIcon="map-pin" type="button" onClick={()=>{
              if (!meeting.address) return;
              const query = encodeURIComponent(meeting.address);
              window.open(
                `https://www.openstreetmap.org/search?query=${query}`,
                "_blank",
                "noopener,noreferrer"
              );
            }}>
              Open in Maps
            </Button>
          </div>
        </div>
      </div>
    </TDSection>
  );
}