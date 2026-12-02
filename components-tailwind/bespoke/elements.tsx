"use client";

import { WIT_DATA } from "@/utils/template-demo-data";
import { useEffect, useRef, useState } from "react";
import { Icon, IconButton } from "../icons";
import { Button, Input } from "../shared";
import { FooterWrap } from "../footers/footer";
import { useRouter } from "@/translations-engine/routing";
import { ELeadType, ILeadBespoke } from "@/utils/interface-database";
import { getApiData } from "@/utils/api";

const CHIP = (on: any) => ({ flex: 'none', padding: '9px 15px', borderRadius: 'var(--radius-pill)', border: on ? '1.5px solid var(--wit-navy-600)' : '1px solid var(--color-border-strong)', background: on ? 'var(--wit-navy-50)' : 'var(--color-surface)', color: 'var(--wit-navy-800)', fontSize: 13.5, fontWeight: 700, cursor: 'pointer' });

function Module({ img, eyebrow, title, body, note }: {
  img: string;
  eyebrow: string;
  title: string;
  body: string;
  note?: string;

}) {
  return (
    <div style={{ marginTop: 26 }}>
      <img src={img} alt="" loading="lazy" style={{ width: '100%', height: 190, objectFit: 'cover', borderRadius: 'var(--radius-xl)' }} />
      <div style={{ padding: '14px 2px 0' }}>
        <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--wit-yellow-700)' }}>{eyebrow}</div>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 700, letterSpacing: '-0.01em', color: 'var(--wit-navy-800)', margin: '5px 0 7px', lineHeight: 1.2 }}>{title}</h2>
        <p style={{ fontSize: 14, lineHeight: 1.6, color: 'var(--color-text-muted)', margin: 0 }}>{body}</p>
        {note && <p style={{ fontSize: 12, lineHeight: 1.5, color: 'var(--color-text-subtle)', margin: '8px 0 0' }}>{note}</p>}
      </div>
    </div>
  );
}

function BespokeScreen({ onBack }: {
  onBack: () => void
}) {
  const D = WIT_DATA;
  const P = D.PHOTOS;
  const formRef = useRef(null);
  const [sent, setSent] = useState(false);
  const [who, setWho] = useState<any>(null);
  const [guests, setGuests] = useState("");
  const [where, setWhere] = useState({});
  const [arrange, setArrange] = useState({});
  const [dream, setDream] = useState('');
  const [budget, setBudget] = useState('');
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [phoneWhatsapp, setPhoneWhatsapp] = useState("");
  const [weShouldKnow, setWeShouldKnow] = useState("");
  const [when, setWhen] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);



  const toggleWhere = (w: string) =>
    setWhere((s: Record<string, any>) => ({
      ...s,
      [w]: !s[w]
    }));
  // const toggleWhere = (w: any) => setWhere(s => ({ ...s, [w]: !s[w] }));
  // const toggleArrange = (w: never) => setArrange(s => ({ ...s, [w]: !s[w] }));
  const toggleArrange = (w: string) => setArrange((s: Record<string, any>) => ({ ...s, [w]: !s[w] }));
  const goForm = () => {
    const el: any = formRef.current;
    const sc = el && el.closest('[data-scroll]');
    if (sc && el) sc.scrollTo({ top: el.offsetTop - 66, behavior: 'smooth' });
  };
  /* "Made for you" cards land straight on the inquiry, not the top of the page */
  useEffect(() => {
    // if (window.WIT_BESPOKE_INTENT) { window.WIT_BESPOKE_INTENT = false; const id = setTimeout(goForm, 380); return () => clearTimeout(id); } 
  }, []);
  const submit = async(e: any) => {
    e.preventDefault();
    setErrorMessage("")
    setLoading(true)
    /*e.preventDefault();
    window.WIT_TRACK && window.WIT_TRACK('bespoke_inquiry', { who, guests, budget, where: Object.keys(where).filter(k => where[k]).join(','), arrange: Object.keys(arrange).filter(k => arrange[k]).join(',') });
    setSent(true);*/
    console.log("is working.....");
    console.log("who", who);
    console.log("guests", guests);
    
    console.log("where", Object.keys(where).filter(k => where[k as keyof typeof where]));
    console.log("arrange", Object.keys(arrange).filter(k => arrange[k as keyof typeof arrange]));

    console.log("dream", dream);
    console.log("budget", budget);
    console.log("email", email);
    console.log("name", name);
    console.log("phoneWhatsapp", phoneWhatsapp);
    
    const lead: ILeadBespoke = {
      budget_range: budget,
      email: email,
      for_whom: who,
      guests_number: guests,
      imagining: dream,
      name: name,
      phone_whatsapp: phoneWhatsapp,
      we_arange: Object.keys(arrange).filter(k => arrange[k as keyof typeof arrange]),
      where: Object.keys(where).filter(k => where[k as keyof typeof where]),
      // we_should_know: Object.keys(where).filter(k => where[k as keyof typeof where]),
      we_should_know: weShouldKnow,
      when: when
    };

    console.log("lead:", lead);

    const result = await getApiData<{
      ok: boolean;
      message: string;
    }>("/booking-public/send-lead", "POST", {
      lead: lead,
      type: ELeadType.BESPOKE
    }, "not-authorize", "application/json");

    // console.log("result::::", result);

    if(result.ok){
      setSent(true);
    }
    else{
      setErrorMessage("Something went wrong while submitting your inquiry. Please try again.");
    }

    setLoading(false)

  };
  return (
    <div data-scroll="wide" style={{ height: '100%', overflowY: 'auto', overflowX: 'hidden', background: 'var(--color-bg)', scrollbarWidth: 'none' }}>
      <div className="wit-bleed lg:hidden" style={{ position: 'sticky', top: 0, zIndex: 40, display: 'flex', alignItems: 'center', gap: 10, padding: 'calc(env(safe-area-inset-top) + 10px) 14px 10px', background: 'rgba(255,255,255,.82)', backdropFilter: 'saturate(180%) blur(14px)', WebkitBackdropFilter: 'saturate(180%) blur(14px)', borderBottom: '1px solid var(--color-border)' }}>
        <IconButton icon="chevron-left" label="Back" variant="ghost" onClick={onBack} />
        <span style={{ fontSize: 16, fontWeight: 800, color: 'var(--wit-navy-800)' }}>Private &amp; Bespoke</span>
      </div>

      {/* hero — editorial, capability-first */}
      <section style={{ position: 'relative' }}>
        <img src={P.gSunsetPano} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(10,37,71,.38) 0%, rgba(10,37,71,.24) 40%, rgba(10,37,71,.72) 100%)' }} />
        <div style={{ position: 'relative', padding: '54px 22px 30px' }}>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: 'var(--wit-yellow-400)' }}>Private &amp; Bespoke</div>
          <h1 style={{ fontFamily: 'var(--font-serif)', color: '#fff', fontSize: 34, fontWeight: 700, letterSpacing: '-0.01em', lineHeight: 1.12, margin: '10px 0 0', textShadow: '0 2px 28px rgba(0,0,0,.35)' }}>Italy, made entirely yours.</h1>
          <p style={{ color: 'rgba(255,255,255,.93)', fontSize: 14.5, lineHeight: 1.6, margin: '12px 0 18px', maxWidth: 320, textShadow: '0 1px 12px rgba(0,0,0,.4)' }}>Private museum mornings, days through Tuscany, food and wine, celebrations — experiences across Italy, shaped entirely around you. Tell us what you imagine.</p>
          <Button variant="accent" size="lg" rightIcon="arrow-right" onClick={goForm}>Start planning</Button>
        </div>
      </section>

      <div style={{ padding: '0 20px' }}>
        <Module img={P.museum} eyebrow="Extraordinary access" title="Rooms most people never see"
          body="We can explore private openings, exclusive venue access and special arrangements on your behalf — a gallery before the doors open, an artisan workshop closed to the public, a terrace kept for special occasions."
          note="Subject to venue approval and availability — we confirm what’s possible before anything is promised." />
        <Module img={P.gWineVineyard} eyebrow="Beyond the city" title="Days through Tuscany and beyond"
          body="Wineries, hill towns, artisan studios, the coast — Florence, Tuscany, Rome, Venice and the places in between, planned as one unhurried day or several, around what you love." />
        <div style={{ marginTop: 22, background: 'var(--wit-gray-50)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: '14px 16px' }}>
          <div style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--wit-navy-800)' }}>Need something beyond the experience?</div>
          <p style={{ fontSize: 13, lineHeight: 1.55, color: 'var(--color-text-muted)', margin: '4px 0 0' }}>A stay, a table, a driver — tell us. Where appropriate, we can point you towards trusted local partners.</p>
        </div>
        <Module img={P.gFriendsSunset} eyebrow="Your occasion" title="Celebrations, families, companies"
          body="A proposal on a quiet terrace, three generations travelling together, a company offsite that doesn’t feel like one — specialist guides and private groups, planned around the people, not the itinerary." />

        {/* how it begins */}
        <div style={{ marginTop: 30, background: 'var(--wit-cream)', border: '1px solid var(--wit-yellow-200)', borderRadius: 'var(--radius-xl)', padding: '16px 16px 18px' }}>
          <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--wit-yellow-700)', marginBottom: 10 }}>How it begins</div>
          {[['Tell us what you imagine', 'Two minutes, in your own words — rough ideas are welcome.'], ['A local plans with you', 'A real person replies within one working day with ideas and honest advice.'], ['Walk it', 'We handle guides, tickets, access and timings. You just show up.']].map(([t, b], i) => (
            <div key={t} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginTop: i ? 12 : 0 }}>
              <span style={{ width: 30, height: 30, flex: 'none', borderRadius: '50%', background: 'var(--wit-navy-800)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 800 }}>{i + 1}</span>
              <div>
                <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--wit-navy-800)' }}>{t}</div>
                <div style={{ fontSize: 12.5, lineHeight: 1.5, color: 'var(--color-text-muted)', marginTop: 2 }}>{b}</div>
              </div>
            </div>
          ))}
        </div>

        {/* inquiry — short and conversational */}
        <section ref={formRef} style={{ margin: '28px 0 4px', background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-xl)', padding: '18px 16px', boxShadow: 'var(--shadow-sm)' }}>
          {sent ? (
            <div style={{ textAlign: 'center', padding: '16px 0' }}>
              <Icon name="check-circle" size={40} color="var(--wit-success)" strokeWidth={2.2} />
              <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--wit-navy-800)', marginTop: 10 }}>We’re already thinking about it</div>
              <p style={{ fontSize: 13.5, lineHeight: 1.55, color: 'var(--color-text-muted)', margin: '6px auto 0', maxWidth: 280 }}>A local planner replies within one working day — usually sooner. Keep an eye on your inbox (and WhatsApp, if you left a number).</p>
            </div>
          ) : (
            <form
              onSubmit={submit}

              style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--wit-navy-800)', margin: 0 }}>Tell us what you have in mind</h2>
                <p style={{ fontSize: 13, color: 'var(--color-text-muted)', margin: '4px 0 0' }}>Rough ideas are fine — this starts a conversation, not an order.</p>
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--wit-navy-800)', marginBottom: 6 }}>What are you imagining?</div>
                <textarea required rows={3} value={dream} onChange={e => {

                  setDream(e.target.value)

                }

                } placeholder="e.g. A day in Chianti for my parents’ anniversary — wine, a long lunch, nothing rushed" style={{ width: '100%', boxSizing: 'border-box', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border-strong)', background: 'var(--color-surface)', padding: '11px 12px', fontSize: 15, color: 'var(--wit-navy-800)', fontFamily: 'inherit', lineHeight: 1.5, resize: 'vertical' }} />
                {/* inspiration chips — editable openers; no product-mechanic naming */}
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-text-subtle)', margin: '10px 0 6px' }}>Need inspiration?</div>
                <div style={{ display: 'flex', gap: 8, overflowX: 'auto', scrollbarWidth: 'none' }}>
                  {[['Anniversary', 'It’s our anniversary — a day in Chianti with wine, a long lunch, nothing rushed.'], ['Art before the crowds', 'A private morning with the art before the doors open, then the artisan side of Florence.'], ['Tuscany day', 'A day through Tuscany — wineries, hill towns, a long lunch, nothing rushed.'], ['Food with friends', 'A food day for six friends — markets, workshops, one long table we’ll talk about for years.'], ['Three generations', 'Three generations travelling together — a gentle pace with something for the kids and the grandparents.'], ['Private Florence', 'Florence, privately — the icons without the crowds, at our own pace.']].map(([chip, text]) => (
                    <button type="button" key={chip} onClick={() => {
                      setDream(text);
                      // window.WIT_TRACK && window.WIT_TRACK('bespoke_starter', { chip }); 
                    }} style={{ flex: 'none', padding: '7px 12px', borderRadius: 'var(--radius-pill)', border: '1px dashed var(--wit-navy-200)', background: 'var(--wit-navy-50)', color: 'var(--wit-navy-700)', fontSize: 12.5, fontWeight: 700, cursor: 'pointer' }}>{chip}</button>
                  ))}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--color-text-subtle)', marginTop: 7 }}>Tap one, then make it yours.</div>
              </div>
              <Input label="When?" placeholder="Exact or rough — “early October” works" onChange={(e:any)=>{setWhen(e.target.value)}} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--wit-navy-800)', marginBottom: 6 }}>For whom?</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {['Couple', 'Family', 'Friends', 'Group', 'Company'].map((w: any) => <button type="button" key={w} onClick={() => setWho(w)} style={CHIP(who === w)}>{w}</button>)}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--wit-navy-800)', marginBottom: 6 }}>How many guests?</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {['2', '3–5', '6–10', '11–20', '20+'].map((g: any) => <button type="button" key={g} onClick={() => setGuests(g)} style={CHIP(guests === g)}>{g}</button>)}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--wit-navy-800)', marginBottom: 6 }}>Where?</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {['Florence', 'Tuscany', 'Rome', 'Venice', 'Amalfi Coast', 'Sicily', 'Somewhere else'].map(w => <button type="button" key={w} onClick={() => {
                    toggleWhere(w)
                  }}
                    style={CHIP(
                      // !!where[w]
                      !!(where as Record<string, any>)[w]
                      // w === ""
                    )}
                  >{w}</button>)}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--wit-navy-800)', marginBottom: 6 }}>What should we arrange?</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {['Private walks & guides', 'Tickets & special access', 'Food & wine', 'Celebration touches', 'A full day, planned'].map(w => <button type="button" key={w} onClick={() => {
                    toggleArrange(w)
                  }} style={CHIP(
                    // !!arrange[w]
                    !!(arrange as Record<string, any>)[w]
                    // w === ""
                  )}>{w}</button>)}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--color-text-subtle)', marginTop: 7 }}>Mix as you like — for anything beyond the experience, use the notes: where appropriate we’ll point you towards trusted local partners.</div>
              </div>
              <Input label="Anything we should know?" placeholder="Mobility, little ones, surprises to keep — optional" onChange={(e:any)=>{
                setWeShouldKnow(e.target.value);
              }} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--wit-navy-800)', marginBottom: 6 }}>Approximate budget <span style={{ fontWeight: 500, color: 'var(--color-text-subtle)' }}>— optional</span></div>
                <select value={budget} onChange={e => setBudget(e.target.value)} style={{ width: '100%', height: 48, borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border-strong)', background: 'var(--color-surface)', padding: '0 12px', fontSize: 15, color: budget ? 'var(--wit-navy-800)' : 'var(--color-text-subtle)', fontFamily: 'inherit' }}>
                  {[['', 'Choose a range — helps us plan honestly'], ['u25', 'Under €2,500'], ['2.5-5', '€2,500–5,000'], ['5-10', '€5,000–10,000'], ['10+', '€10,000+'], ['ns', 'Not sure yet']].map(([v, l]) => <option key={v || 'none'} value={v}>{l}</option>)}
                </select>
              </div>
              <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <Input label="Name" placeholder="Your name" required onChange={(e: any) => {
                  setName(e.target.value)
                }} />
                <Input label="Email" icon="mail" type="email" placeholder="you@email.com" required onChange={(e: any) => {
                  setEmail(e.target.value)
                }} />
                <Input label="Phone / WhatsApp" placeholder="Optional — fastest way to plan together" onChange={(e: any) => {
                  setPhoneWhatsapp(e.target.value)
                }} />
              </div>
              <Button variant="accent" loading={loading} size="lg" fullWidth rightIcon="arrow-right" type="submit" onClick={(e:any) => {
                // submit()

                // submit(e); //debugging only

              }}>Start planning</Button>

              {
                errorMessage && (
                  <p style={{ fontSize: 11.5, lineHeight: 1.5, color: 'var(--color-danger)', margin: 0, marginTop: 12 }}>{errorMessage}</p>
                )
              }

              <p style={{ fontSize: 11.5, lineHeight: 1.5, color: 'var(--color-text-subtle)', margin: 0 }}>Your details are used only to respond to your request. See our <a onClick={() => {
                // window.WIT_NAV && window.WIT_NAV('legal', { doc: 'privacy' })
              }} style={{ color: 'var(--wit-navy-600)', textDecoration: 'underline', cursor: 'pointer' }}>Privacy Policy</a>.</p>
            </form>
          )}
        </section>
      </div>
      {
        // window.WIT_Footer && <window.WIT_Footer pad={28} />
      }
      <FooterWrap />
    </div>
  );
}

export function BespokeScreenWrap() {

  const router = useRouter();

  return <>
    <BespokeScreen onBack={() => {
      router.back()
    }} />
  </>
}