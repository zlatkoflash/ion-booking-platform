"use client";

import { NeedHelpWrap } from "@/components-tailwind/booking/need-help";
import { Icon, IconButton } from "@/components-tailwind/icons";
import { setOpen, setReadyQuestionAnswered, setReadyQuestions } from "@/redux/chat-bot/chatBotSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { useRouter } from "@/translations-engine/routing";
import { getApiData } from "@/utils/api";
import { ITourThumbnail } from "@/utils/interface-frontend";
import { WIT_DATA } from "@/utils/template-demo-data";
import { setupHorizontalScroll } from "@/utils/template-utils";
import { useDraggableScroll } from "@/utils/useDraggableScroll";
import { CSSProperties, useEffect, useMemo, useRef, useState } from "react";

function HelpScreen({ onBack, tabbed }: {
  onBack: () => void;
  tabbed: boolean;
}) {
  // const NeedHelp = window.NeedHelp;
  // const CupolinoAsk = window.CupolinoAsk;
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--color-bg)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 'calc(env(safe-area-inset-top) + 12px) 16px 12px', borderBottom: '1px solid var(--color-border)', background: 'var(--color-surface)' }}>
        {!tabbed && <IconButton icon="chevron-left" label="Back" size="sm" variant="surface" onClick={onBack} />}
        <span style={{ fontSize: 16, fontWeight: 800, color: 'var(--wit-navy-800)' }}>Help & contact</span>
      </div>
      <div data-scroll="column" style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', scrollbarWidth: 'none', paddingBottom: 28 }}>
        {CupolinoAsk && <div style={{ padding: '16px 20px 0' }}>
          <CupolinoAsk />
        </div>}
        {
          /*<NeedHelp compact title="We're here for you" blurb="Booking, changes, the right walk for your group — talk to a real local, any way you like. Most messages answered in minutes." />*/
        }
        <NeedHelpWrap />
      </div>
    </div>
  );
}

export function HelpScreenWrap() {

  const router = useRouter();

  return <>
    <HelpScreen onBack={() => {
      router.back();
    }} tabbed={false} />
  </>
}


/* Compact entry row — used on Tour Detail and Help. */
export function CupolinoAsk({ tour, style }: {
  tour?: any;
  style?: CSSProperties;
}) {

  const chatBotIsOpen = useAppSelector((state) => state.chatBot.isOpen)
  const dispatch = useAppDispatch()

  return (
    <button onClick={() => {
      // window.WIT_CUPOLINO && window.WIT_CUPOLINO.open({ tour })
      console.log("!chatBotIsOpen", !chatBotIsOpen);
      dispatch(setOpen(true))
    }} style={{ display: 'flex', alignItems: 'center', gap: 11, width: '100%', padding: '12px 14px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--wit-navy-200)', background: 'var(--wit-navy-50)', cursor: 'pointer', textAlign: 'left', ...style }}>
      <span style={{ width: 36, height: 36, flex: 'none', borderRadius: '50%', background: 'var(--wit-yellow-500)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="map-pin" size={17} color="var(--wit-navy-800)" strokeWidth={2.4} /></span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: 'block', fontSize: 14, fontWeight: 800, color: 'var(--wit-navy-800)' }}>{tour ? 'Questions about this walk?' : 'Quick questions, instant answers'}</span>
        <span style={{ display: 'block', fontSize: 12, color: 'var(--color-text-muted)' }}>Ask Cupolino — instant answers from our walk data</span>
      </span>
      <Icon name="chevron-right" size={16} color="var(--wit-navy-400)" />
    </button>
  );
}



/* ---------- sheet ---------- */
function CupolinoSheet(
  { tour }
    :
    { tour?: ITourThumbnail | null }
) {
  const chatBot = useAppSelector((state) => state.chatBot);
  // const chatBotIsOpen = useAppSelector((state) => state.chatBot.isOpen);
  const dispatch = useAppDispatch();
  // const open = chatBot.isOpen;

  const [ctx, setCtx] = useState<any>({});
  const [msgs, setMsgs] = useState<{
    who: 'u' | 'c';
    text: string;
  }[]>([]);
  const [typing, setTyping] = useState(false);
  // const [asked, setAsked] = useState<any>({});
  const [draft, setDraft] = useState('');


  const listRef = useRef<HTMLDivElement>(null);
  // const chipQuestionsRef = useRef<HTMLDivElement>(null);

  const t = ctx.tour || null;
  const qa = useMemo(
    () => answers(t) as [string, () => string][],
    [t && t.id]
  );

  /*useEffect(() => {
    const cleanup = setupHorizontalScroll(chipQuestionsRef.current);
    return cleanup;
  }, []);*/


  const daysDraggingRef = useDraggableScroll<HTMLDivElement>();

  useEffect(() => {
    if (chatBot.isOpen) {
      // TODO: Initialize chat bot here
      const tour = (ctx && ctx.tour) || null;
      setCtx({ tour });
      setMsgs([
        {
          who: 'c',
          text: tour
            ? 'Ciao! I\u2019m Cupolino, your local concierge. You\u2019re looking at ' +
            (tour.shortTitle || tour.title) +
            ' - what can I clear up?'
            : 'Ciao! I\u2019m Cupolino, your local concierge. My answers come straight from our walk data - what can I help with?',
        },
      ]);
      // setAsked({});
      setTyping(false);
    }

    return () => {
      // TODO: Clean up chat bot here
      setMsgs([]);
    };
  }, [chatBot.isOpen]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs, typing]);

  /*const ask = (q: string, fn: () => string, display?: string) => {
    if (typing) return;
    setAsked((a: any) => ({ ...a, [q]: true }));
    setMsgs((m: any) => m.concat([{ who: 'u', text: display || q }]));
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMsgs((m: any) => m.concat([{ who: 'c', text: fn() }]));
    }, 650);
  };*/

  const askQuestion = async (q: string) => {
    setMsgs((m: any[]) => m.concat([{ who: 'u', text: q }]));
    setTyping(true);

    const historyPayload = msgs
      .filter((m) => m.text.trim().length > 0)
      .slice(-6)
      .map((m) => ({
        role: m.who === 'u' ? ('user' as const) : ('model' as const),
        text: m.text.trim(),
      }));

    const response = await getApiData<{
      ok: boolean;
      a: string;
    }>(`/booking-public/chat-bot`, "POST", {
      q: q,
      type: tour ? "for-tour" : "for-business",
      history: historyPayload,
      tour_db: tour ? tour.id_db : null
    }, "not-authorize", "application/json");

    console.log("Chat response::::", response);

    setTyping(false);
    setMsgs((m: any[]) => m.concat([{ who: 'c', text: response.a }]));
  }

  const notAsnweredReadyQuestions = chatBot.readyQuestions.filter(q => !q.answered);

  /* Typed questions - a keyword matcher over the SAME scripted answers (+ FAQ).
     No generation: unmatched questions hand off to WhatsApp, never guess. */
  /*const RULES: Array<[RegExp, string]> = [
    [/includ|cover|come.?with|drink|tasting|food/i, "What's included?"],
    [/ticket|entry|entrance|voucher|confirm|email/i, 'When do I get my tickets?'],
    [/meet|start|address|where do|find.*guide/i, 'Where do we meet?'],
    [
      /step|climb|stair|demanding|difficult|hard|fitness|access|wheelchair|stroller|how far|distance/i,
      'How demanding is it?',
    ],
    [/kid|child|famil|baby|infant|toddler/i, 'Which walks work with kids?'],
    [/rain|weather|storm|heat/i, 'What if it rains?'],
    [/licen|qualified|certified|official/i, 'Are your guides licensed?'],
    [
      /villa|accommodat|hotel|stay|apartment|sleep|palazzo|agriturism|bespoke|custom|tailor|driver|boat|transfer/i,
      'Private days & bespoke?',
    ],
    [/private|group size|how many|small group|crowd|people/i, 'Small group vs private?'],
    [/cancel|refund|resched|change.*date|money back/i, 'Can I cancel?'],
    [/first (visit|time)|recommend|which walk|best walk|suggest/i, 'Which walk for a first visit?'],
  ];
  */
  const sendTyped = () => {
    const s = draft.trim();
    if (!s || typing) return;
    setDraft('');

    // const D = WIT_DATA;
    // let hit: { q: string; fn: () => string } | null = null;

    /*for (const [re, q] of RULES) {
      if (!(re instanceof RegExp)) continue;
      if (!re.test(s)) continue;

      const inQa = qa.find(([qq]) => qq === q);
      if (inQa) {
        hit = { q, fn: inQa[1] };
        break;
      }

      const f = (D.FAQ || []).find((x: any) => re.test(x.q));
      if (f) {
        hit = { q: f.q, fn: () => f.a };
        break;
      }
    }*/

    /*if (hit) {
      ask(hit.q, hit.fn, s);
      return;
    }*/

    // setMsgs((m: any[]) => m.concat([{ who: 'u', text: s }]));
    /*setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMsgs((m: any[]) =>
        m.concat([
          {
            who: 'c',
            text: "That one's outside my script - I only answer from our walk data, so I'd rather hand you to a human than guess. The WhatsApp line below reaches a real local in minutes.",
          },
        ])
      );
    }, 650);*/
    askQuestion(s);
  };

  /*const questions = [
    {q:"Example Question 1", asked:false},
    {q:"Example Question 2", asked:false},
    {q:"Example Question 3", asked:false},
    {q:"Example Question 4", asked:false},
    {q:"Example Question 5", asked:false},
    {q:"Example Question 6", asked:false},
  ];
  // const chips = qa.filter(([q]) => !(asked as any)[q]);
  const chips = questions.filter((q) => !q.asked);*/
  useEffect(() => {
    dispatch(setReadyQuestions([
      { q: "What is included?", answered: false },
      { q: "Where do we meet?", answered: false },
      { q: "When do I get tickets?", answered: false },
      { q: "How demanding is the walk?", answered: false },
      { q: "Is this good for kids?", answered: false },
      { q: "What if it rains?", answered: false },
      { q: "Are your guides licensed?", answered: false },
      { q: "Small group or private?", answered: false },
      { q: "Can I cancel or reschedule?", answered: false },
      { q: "Is there a dress code?", answered: false },
      { q: "Are food or drinks included?", answered: false },
      { q: "Best walk for first-timers?", answered: false },
    ]));
  }, []);

  const bubble = (who: string) => ({
    maxWidth: '84%',
    padding: '10px 13px',
    borderRadius: who === 'u' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
    background: who === 'u' ? 'var(--wit-navy-600)' : 'var(--wit-gray-50)',
    color: who === 'u' ? '#fff' : 'var(--wit-navy-800)',
    fontSize: 13.5,
    lineHeight: 1.5,
    whiteSpace: 'pre-line' as const,
    alignSelf: who === 'u' ? 'flex-end' : 'flex-start',
    border: who === 'u' ? 'none' : '1px solid var(--color-border)',
  });

  return (
    <div
      aria-hidden={!chatBot.isOpen}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 120,
        pointerEvents: chatBot.isOpen ? 'auto' : 'none',
      }}
    >
      <div
        onClick={() => {
          dispatch(setOpen(false));
        }}
        style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(10,37,71,.45)',
          opacity: chatBot.isOpen ? 1 : 0,
          transition: 'opacity .3s',
          backdropFilter: chatBot.isOpen ? 'blur(3px)' : 'none',
        }}
      />

      <div
        className="wit-sheet"
        role="dialog"
        aria-label="Cupolino concierge"
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: '78%',
          display: 'flex',
          flexDirection: 'column',
          background: 'var(--color-surface)',
          borderRadius: '24px 24px 0 0',
          boxShadow: 'var(--shadow-xl)',
          transform: chatBot.isOpen ? 'translateY(0)' : 'translateY(110%)',
          visibility: chatBot.isOpen ? 'visible' : 'hidden',
          transition:
            'transform .34s cubic-bezier(.22,1,.36,1), visibility 0s ' +
            (chatBot.isOpen ? '0s' : '.34s'),
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 11,
            padding: '14px 16px',
            background: 'var(--wit-navy-800)',
            color: '#fff',
            flex: 'none',
          }}
        >
          <span
            style={{
              width: 38,
              height: 38,
              flex: 'none',
              borderRadius: '50%',
              background: 'var(--wit-yellow-500)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon
              name="map-pin"
              size={19}
              color="var(--wit-navy-800)"
              strokeWidth={2.4}
            />
          </span>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 15.5, fontWeight: 800 }}>Cupolino</div>
            <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,.72)' }}>
              Local concierge · answers from our walk data
            </div>
          </div>

          <IconButton
            icon="x"
            label="Close Cupolino"
            size="sm"
            variant="ghost"
            onClick={() => {
              dispatch(setOpen(false));
            }}
            style={{ color: '#fff' }}
          />
        </div>

        <div
          ref={listRef}
          aria-live="polite"
          style={{
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            scrollbarWidth: 'none',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            padding: '16px 16px 8px',
          }}
        >
          {msgs.map((m: any, i: any) => (
            <div key={i} style={bubble(m.who)}>
              {m.text}
            </div>
          ))}

          {typing && (
            <div
              style={{
                ...bubble('c'),
                display: 'flex',
                gap: 4,
                alignItems: 'center',
              }}
              aria-label="Cupolino is typing"
            >
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    background: 'var(--wit-gray-400)',
                    animation: `cupo-dot 1s ${i * 0.18}s infinite`,
                  }}
                />
              ))}
            </div>
          )}
        </div>

        <div style={{ flex: 'none', padding: '8px 16px 10px' }}>
          {
            // chips.length > 0 && (
            chatBot.readyQuestions.length > 0 && (
              <div
                ref={daysDraggingRef.ref}
                {...daysDraggingRef.events}
                className="chips-questions"
                style={{
                  display: 'flex',
                  gap: 8,
                  overflowX: 'auto',
                  scrollbarWidth: 'none',
                  paddingBottom: 8,
                }}
              >
                {
                  // chips.map(([q, fn]) => (
                  notAsnweredReadyQuestions.map((q, index) => (
                    <button
                      key={q.q}
                      data-chips="true"
                      onClick={() => {
                        // ask(q as string, fn as () => string);
                        // ask("hello", () => "f hello");
                        // q.asked = true;
                        console.log("q:::");
                        // setAsked(q.q);
                        dispatch(setReadyQuestionAnswered(q.q));
                        askQuestion(q.q);
                      }}
                      style={{
                        flex: 'none',
                        padding: '9px 14px',
                        borderRadius: 'var(--radius-pill)',
                        border: '1px solid var(--wit-navy-200)',
                        background: 'var(--wit-navy-50)',
                        color: 'var(--wit-navy-700)',
                        fontSize: 13,
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {q.q}
                    </button>
                  ))}
              </div>
            )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendTyped();
            }}
            style={{ display: 'flex', gap: 8, marginBottom: 8 }}
          >
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Or type your question..."
              aria-label="Type your question"
              style={{
                flex: 1,
                minWidth: 0,
                height: 42,
                padding: '0 14px',
                borderRadius: 'var(--radius-pill)',
                border: '1px solid var(--color-border-strong)',
                background: 'var(--wit-gray-50)',
                fontSize: 13.5,
                color: 'var(--wit-navy-800)',
                fontFamily: 'inherit',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />

            <button
              type="submit"
              aria-label="Send question"
              disabled={!draft.trim() || typing}
              style={{
                width: 42,
                height: 42,
                flex: 'none',
                borderRadius: '50%',
                border: 'none',
                background:
                  draft.trim() && !typing
                    ? 'var(--wit-navy-800)'
                    : 'var(--wit-gray-300, #cbd5e1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: draft.trim() && !typing ? 'pointer' : 'default',
                padding: 0,
              }}
            >
              <Icon name="arrow-right" size={17} color="#fff" />
            </button>
          </form>

          <a
            href="https://wa.me/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 9,
              padding: '11px 13px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
              background: 'var(--color-bg)',
              textDecoration: 'none',
            }}
          >
            <span
              style={{
                width: 30,
                height: 30,
                flex: 'none',
                borderRadius: '50%',
                background: '#25D366',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="message" size={15} color="#fff" />
            </span>

            <span style={{ flex: 1, minWidth: 0 }}>
              <span
                style={{
                  display: 'block',
                  fontSize: 13,
                  fontWeight: 800,
                  color: 'var(--wit-navy-800)',
                }}
              >
                Prefer a human? WhatsApp us
              </span>
              <span
                style={{
                  display: 'block',
                  fontSize: 11.5,
                  color: 'var(--color-text-subtle)',
                }}
              >
                Real locals, 7 days a week - replies in minutes
              </span>
            </span>

            <Icon name="chevron-right" size={16} color="var(--wit-gray-400)" />
          </a>

          <div style={{ height: 'env(safe-area-inset-bottom)' }} />
        </div>
      </div>

      <style>
        {
          '@keyframes cupo-dot{0%,60%,100%{opacity:.3;transform:none}30%{opacity:1;transform:translateY(-3px)}}'
        }
      </style>
    </div>
  );
}

export function CupolinoSheetWrap({ tour }: { tour?: ITourThumbnail | null }) {
  return <>
    <CupolinoSheet tour={tour || null} />
  </>
}




/* ---------- scripted brain ---------- */
function stepsLine(t: any) {
  const g = (t.goodToKnow || []).find((x: any) => /step|climb/i.test(x));
  return g || null;
}
function answers(t: any) {
  const D = WIT_DATA;
  const qa = [];
  if (t) {
    qa.push(['What\u2019s included?', () => 'For ' + (t.shortTitle || t.title) + ':\n' + (t.included || []).map((x: string) => '\u2713 ' + x).join('\n')]);
    qa.push(['When do I get my tickets?', () => t.ticketing === 'day-before'
      ? 'This walk uses timed, named venue tickets — we issue them the day before your walk, together with your guide\u2019s name and photo. Your booking itself is confirmed instantly.'
      : t.ticketing === 'guide'
        ? 'Your guide brings everything on the day — nothing to print or download. Your booking voucher is all you need at the meeting point.'
        : 'Instantly — mobile tickets land in your inbox seconds after booking. Your phone is all you need on the day.']);
    qa.push(['Where do we meet?', () => {
      const r0 = (t.route || [])[0];
      return r0 ? 'You meet at ' + r0.name + '. ' + r0.d + ' We send your guide\u2019s name and photo the day before — arrive 5 minutes early.' : 'The exact meeting point with a map link is on your ticket, and we send your guide\u2019s name and photo the day before.';
    }]);
    qa.push(['How demanding is it?', () => {
      const s = stepsLine(t);
      return s ? 'Honest answer: ' + s + ' The rest is an unhurried walking pace over ' + t.duration + ', with plenty of pauses.' : 'Gentle — ' + t.duration + ' at an unhurried local pace with plenty of pauses. Comfortable shoes are all you need; Florence is cobblestones.';
    }]);
  } else {
    qa.push(['Which walk for a first visit?', () => {
      const c = (D.TOURS || []).find(x => x.id === 'florence-classic') || D.TOURS[0];
      return 'Most first-timers start with ' + (c.shortTitle || c.title) + ' — ' + c.duration + ', from \u20ac' + c.price + '. ' + c.description;
    }]);
    qa.push(['Which walks work with kids?', () => (D.FAQ.find(f => /children/i.test(f.q)) || {}).a || 'Kids are welcome on every walk.']);
    qa.push(['What if it rains?', () => (D.FAQ.find(f => /rain/i.test(f.q)) || {}).a]);
    qa.push(['Are your guides licensed?', () => (D.FAQ.find(f => /licensed/i.test(f.q)) || {}).a]);
    qa.push(['Private days & bespoke?', () => 'Yes — beyond the published walks, our Private & Bespoke team designs whole private days: specialist guides, tickets and special access where venues allow, food and wine, celebrations — Florence, Tuscany and beyond. Need something beyond the experience, like a stay or a driver? Tell us — where appropriate we can point you towards trusted local partners. Start on the Private & Bespoke page and a local planner replies within one working day.']);
  }
  qa.push(['Small group vs private?', () => {
    const g = (D.ADDONS || []).find(a => a.id === 'guide');
    const po = t && (t.options || []).find((o: any) => o.id === 'private');
    /* per-product capacity first (Uffizi = 9), the ≤15 gate as fallback */
    const cap = (t && t.capacity) || (D.AVAILABILITY && D.AVAILABILITY.cap) || 15;
    return 'Small group means max ' + cap + ' walkers' + (t && t.capacity && t.capacity < 15 ? ' on this walk' : ', always') + ' — personal already. Private means just your group and your dedicated guide' + (po ? ' — pick “Private group” when you book: from \u20ac' + po.price + ', priced by party size' : (g ? ' (\u20ac' + g.price + ' per group — add it at checkout, confirmed instantly with your booking)' : '')) + '. For fully tailor-made days across Italy, ask about Private & Bespoke.';
  }]);
  qa.push(['Can I cancel?', () => 'Yes — free cancellation up to 24 hours before your walk is the standard, on every walk: cancel by then for a full, automatic refund. A few named-ticket venues close earlier — the walk page and checkout say so before you pay. Same-day walks are non-refundable once confirmed, and your exact deadline is always shown at checkout.']);
  return qa;
}