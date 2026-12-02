"use client";

import { Footer, FooterWrap } from "@/components-tailwind/footers/footer";
import { Icon, IconButton } from "@/components-tailwind/icons";
import { Band, Button, Eyebrow, Input, SectionHead } from "@/components-tailwind/shared";
import { getApiData } from "@/utils/api";
import { ELeadType, ILeadAdvisor } from "@/utils/interface-database";
import { WIT_DATA } from "@/utils/template-demo-data";
import { useRef, useState } from "react";

/* Indicative preferred rate used for the worked example — never promised as universal. */
const PREF_RATE = 12;
const STEPS = [
  { icon: 'user', t: 'Apply free', b: 'Tell us about your agency. We verify and send your advisor code within 2 business days.' },
  { icon: 'ticket', t: 'Book with your code', b: 'Book online or by email — your advisor rate applies automatically to every booking you tag.' },
  { icon: 'star', t: 'Keep your margin', b: 'You pay the advisor rate and bill your client the retail price — the difference is yours immediately.' },
];
const FAQ = [
  ['What rate do I get?', 'A personal advisor rate on eligible products, agreed at approval — indicatively 10–12% below retail on suitable walks, less where hard ticket costs require it, and custom/net pricing on bespoke arrangements.'],
  ['How do I earn?', 'You book at your advisor rate and bill your client the retail price — the margin is yours from day one. No commission ledgers, no payout thresholds, nothing owed later.'],
  ['What if my client cancels?', 'Cancel within the walk’s free window and the advisor rate you paid is refunded in full — what you refund your client is between you.'],
  ['Who owns the client relationship?', 'You do. Client contact details are used to run the booking and the experience itself — we don’t use them to market around you.'],
  ['Bringing 100+ walkers a year?', 'Ask us about deeper net rates and custom departures — we agree those terms directly with you.'],
];

function RateModule({ onBespoke }:{
    onBespoke: () => void;
}) {
  return (
    <div style={{ margin: '0 20px', background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: '16px 16px 14px', boxShadow: 'var(--shadow-xs)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ width: 38, height: 38, flex: 'none', borderRadius: 'var(--radius-md)', background: 'var(--wit-yellow-100)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="star" size={17} color="var(--wit-yellow-700)" strokeWidth={2.2} /></span>
        <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--wit-navy-800)' }}>Preferred Travel Advisor Rates</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginTop: 12 }}>
        {['Apply once — approved advisors get a personal code and preferred rate on eligible walks', 'Indicatively 10–12% on suitable products; lower where hard ticket costs require it', 'Private & bespoke arrangements priced on custom / net terms', 'You bill your client retail — the margin is yours immediately, nothing to wait for'].map(p => (
          <div key={p} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
            <Icon name="check-circle" size={15} color="var(--wit-success)" style={{ flex: 'none', marginTop: 2 }} />
            <span style={{ fontSize: 13, lineHeight: 1.5, color: 'var(--color-text-muted)' }}>{p}</span>
          </div>
        ))}
      </div>
      <div style={{ fontSize: 11.5, lineHeight: 1.5, color: 'var(--color-text-subtle)', marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--color-border)' }}>Rates are agreed per agency at approval; the exact calculation basis and tax treatment are confirmed at onboarding — we’d rather agree an honest number with you than print one universal promise.</div>
    </div>
  );
}

function Row({ k, v, strong }:{
  k: string;
  v: string;
  strong: boolean;
}) {
  return <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: 13 }}><span style={{ color: 'var(--color-text-muted)' }}>{k}</span><span style={{ fontWeight: strong ? 800 : 700, color: strong ? 'var(--wit-success-text)' : 'var(--wit-navy-800)', textAlign: 'right' }}>{v}</span></div>;
}

function AgentsScreen({ onBack, onLegal, onBespoke }:{
  onBack: () => void;
  onLegal: (type: 'partner' | 'privacy') => void;
  onBespoke: () => void;
}) {
  // const { Eyebrow, SectionHead, Band } = window.WIT_UI;
  // onst Footer = window.WIT_Footer;
  const D = WIT_DATA;
  const formRef = useRef(null);
  const [sent, setSent] = useState(false);
  // const walks = D.walksFor('Florence');
  const walks = D.CITY_CATALOG.Florence.featured;
  const ex = walks[0] || { shortTitle: 'Florence walk', price: 39 };
  const exQty = 4, exRate = PREF_RATE;
  const exTotal = Number(ex.price) * exQty, exComm = exTotal * exRate / 100;
  const goForm = () => { 
    const el:any = formRef.current; if (el) { const sc = el.closest('[data-scroll]'); if (sc) sc.scrollTo({ top: el.offsetTop - 70, behavior: 'smooth' }); 
  } };

  const [yourFullName, setYourFullName] = useState('');
  const [agencyName, setAgencyName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [country, setCountry] = useState('');
  const [website, setWebsite] = useState('');
  const [agencyCredential, setAgencyCredential] = useState('');
  const [volume, setVolume] = useState('0-24');
  const [specialisation, setSpecialisation] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const apply = async (e:any) => { 
    e.preventDefault(); 
    // window.WIT_TRACK && window.WIT_TRACK('agents_apply'); setSent(true); 

    setLoading(true);
    setErrorMessage('');

    const dataLead:ILeadAdvisor = {
      yourFullName,
      agencyName,
      workEmail,
      country,
      website,
      agencyCredential,
      volume,
      specialisation,
      termsAccepted
    }

    const result = await getApiData<{
      ok: boolean;
      message: string;
    }>("/booking-public/send-lead", "POST", {
      lead: dataLead,
      type: ELeadType.ADVISOR
    }, "not-authorize", "application/json");

    console.log("result::::", result);

    if(result.ok){
      setSent(true);
    }
    else{
      setErrorMessage("Something went wrong while submitting your inquiry. Please try again.");
    }

    setLoading(false);


  };
  const selStyle = { width: '100%', height: 48, borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', background: 'var(--color-surface)', padding: '0 12px', fontSize: 15, color: 'var(--wit-navy-800)', fontFamily: 'inherit' };
  return (
    <div data-scroll="wide" style={{ height: '100%', overflowY: 'auto', overflowX: 'hidden', background: 'var(--color-bg)', scrollbarWidth: 'none' }}>
      <div className="wit-bleed lg:hidden" style={{ position: 'sticky', top: 0, zIndex: 40, display: 'flex', alignItems: 'center', gap: 10, padding: 'calc(env(safe-area-inset-top) + 10px) 14px 10px', background: 'rgba(255,255,255,.82)', backdropFilter: 'saturate(180%) blur(14px)', WebkitBackdropFilter: 'saturate(180%) blur(14px)', borderBottom: '1px solid var(--color-border)' }}>
        <IconButton icon="chevron-left" label="Back" variant="ghost" onClick={onBack} />
        <span style={{ fontSize: 16, fontWeight: 800, color: 'var(--wit-navy-800)' }}>Travel advisors & agents</span>
      </div>

      {/* hero */}
      <section style={{ background: 'var(--wit-navy-800)', color: '#fff', padding: '26px 20px 24px' }}>
        <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--wit-yellow-400)' }}>For travel advisors & agencies</div>
        <h1 style={{ fontFamily: 'var(--font-serif)', color: '#fff', fontSize: 27, fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.15, margin: '8px 0 0' }}>Florence experiences your clients will talk about</h1>
        <p style={{ fontSize: 14, lineHeight: 1.6, color: 'rgba(255,255,255,.85)', margin: '10px 0 16px' }}>Partner with a local team for small-group, private and tailor-made experiences — preferred advisor rates you keep as margin, with a real local behind every booking.</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9, alignItems: 'flex-start' }}>
          <Button variant="accent" size="md" rightIcon="arrow-right" onClick={goForm}>Become a Walks in Town Partner</Button>
          <Button variant="secondary" size="md" onClick={() => { const el = document.getElementById('agent-tiers'); const sc = el && el.closest('[data-scroll]'); if (sc) sc.scrollTo({ top: el.offsetTop - 70, behavior: 'smooth' }); }}>How partner rates work</Button>
        </div>
        <div style={{ display: 'flex', gap: 14, marginTop: 18, fontSize: 12, color: 'rgba(255,255,255,.75)' }}>
          <span style={{ display: 'flex', gap: 5, alignItems: 'center' }}><Icon name="check-circle" size={13} color="var(--wit-yellow-400)" />No fees, no minimums</span>
          <span style={{ display: 'flex', gap: 5, alignItems: 'center' }}><Icon name="users" size={13} color="var(--wit-yellow-400)" />Public walks max 15 — comfortable</span>
        </div>
      </section>

      {/* preferred rates */}
      <section id="agent-tiers" style={{ paddingTop: 26 }}>
        <SectionHead eyebrow="Commercial terms" title="One honest rate, agreed with you" />
        <RateModule onBespoke={()=>{}} />
      </section>

      {/* live example */}
      <section style={{ padding: '26px 20px 0' }}>
        <div style={{ background: 'var(--wit-cream)', border: '1px solid var(--wit-yellow-200)', borderRadius: 'var(--radius-lg)', padding: '14px 16px' }}>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--wit-yellow-700)', marginBottom: 8 }}>What that looks like</div>
          <Row k={`${ex.shortTitle || ex.title} · ${exQty} guests — retail`} v={`€${exTotal.toFixed(2)}`} strong={false} />
          <Row k={`Your advisor rate (indicative −${exRate}%)`} v={`€${(exTotal - exComm).toFixed(2)}`} strong={false} />
          <div style={{ height: 6 }}></div>
          <Row k="Your potential margin" v={`€${exComm.toFixed(2)}`} strong={true} />
          <div style={{ fontSize: 11.5, color: 'var(--color-text-subtle)', marginTop: 8 }}>You bill your client the retail price; the difference is your margin. The {exRate}% here is indicative and applied to retail for clarity — your rate and its exact calculation basis are agreed at onboarding. Prices live from our catalogue.</div>
        </div>
      </section>

      {/* how it works */}
      <div style={{ marginTop: 26 }}>
      <Band tone="cream">
        <section style={{ padding: '24px 20px' }}>
          <Eyebrow>How it works</Eyebrow>
          <h2 style={{ fontSize: 21, fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--wit-navy-800)', margin: '6px 0 14px' }}>Three steps, no paperwork after the first</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {STEPS.map((s, i) => (
              <div key={s.t} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <span style={{ width: 38, height: 38, flex: 'none', borderRadius: '50%', background: 'var(--wit-navy-800)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 800 }}>{i + 1}</span>
                <div>
                  <div style={{ fontSize: 14.5, fontWeight: 800, color: 'var(--wit-navy-800)' }}>{s.t}</div>
                  <div style={{ fontSize: 13, lineHeight: 1.55, color: 'var(--color-text-muted)', marginTop: 2 }}>{s.b}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </Band>
      </div>

      {/* bespoke cross-link — the higher-value half of the trade channel */}
      <section style={{ padding: '26px 20px 0' }}>
        <div style={{ background: 'var(--wit-navy-800)', color: '#fff', borderRadius: 'var(--radius-xl)', padding: '18px 16px' }}>
          <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--wit-yellow-400)' }}>Beyond the published collection</div>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: 20, fontWeight: 700, lineHeight: 1.25, margin: '7px 0 6px' }}>Bespoke Italy for your clients</div>
          <p style={{ fontSize: 13, lineHeight: 1.55, color: 'rgba(255,255,255,.82)', margin: '0 0 12px' }}>Private and bespoke experiences across Italy — wineries, specialist guides, private openings and special venue access where approval allows. Quoted on custom / net terms.</p>
          <Button variant="accent" size="md" rightIcon="arrow-right" onClick={() => onBespoke && onBespoke()}>Explore Private &amp; Bespoke</Button>
        </div>
      </section>

      {/* application */}
      <section ref={formRef} style={{ padding: '28px 20px 0' }}>
        <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: '18px 16px', boxShadow: 'var(--shadow-sm)' }}>
          {sent ? (
            <div style={{ textAlign: 'center', padding: '14px 0' }}>
              <Icon name="check-circle" size={38} color="var(--wit-success)" strokeWidth={2.2} />
              <div style={{ fontSize: 17, fontWeight: 800, color: 'var(--wit-navy-800)', marginTop: 10 }}>Application received</div>
              <p style={{ fontSize: 13.5, lineHeight: 1.55, color: 'var(--color-text-muted)', margin: '6px auto 0', maxWidth: 280 }}>We verify every agency by hand — expect your advisor code within 2 business days at the email you gave.</p>
            </div>
          ) : (
            <form onSubmit={apply} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <h2 style={{ fontSize: 19, fontWeight: 800, color: 'var(--wit-navy-800)', margin: 0 }}>Become a Walks in Town Partner</h2>
                <p style={{ fontSize: 13, color: 'var(--color-text-muted)', margin: '4px 0 0' }}>Free, 2-minute form — verified by a human within 2 business days.</p>
              </div>
              <Input label="Your name" placeholder="First and last name" required onChange={(e:any)=>{
                setYourFullName(e.target.value)
              }} />
              <Input label="Agency name" placeholder="e.g. Wander Travel Co." required onChange={(e:any)=>{
                setAgencyName(e.target.value)
              }} />
              <Input label="Work email" icon="mail" type="email" placeholder="you@agency.com" required onChange={(e:any)=>{
                setWorkEmail(e.target.value)
              }} />
              <Input label="Country" placeholder="Where you’re based" required onChange={(e:any)=>{
                setCountry(e.target.value)
              }} />
              <Input label="Website" placeholder="agency.com — optional" onChange={(e:any)=>{
                setWebsite(e.target.value)
              }} />
              <Input label="Agency / professional credential" placeholder="IATA, CLIA, Virtuoso, host agency, VAT or other" required onChange={(e:any)=>{
                setAgencyCredential(e.target.value)
              }} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--wit-navy-800)', marginBottom: 6 }}>Expected volume</div>
                <select style={selStyle} defaultValue="0-24" onChange={(e:any)=>{
                  setVolume(e.target.value)
                }}>
                  <option value="0-24">Up to 24 walkers / year</option>
                  <option value="25-99">25–99 walkers / year</option>
                  <option value="100+">100+ walkers / year</option>
                </select>
              </div>
              <Input label="What do you specialise in?" placeholder="e.g. Families, honeymoons, groups — optional" onChange={(e:any)=>{
                // TODO: store in state if needed
                setSpecialisation(e.target.value)
              }} />
              <label style={{ display: 'flex', gap: 9, alignItems: 'flex-start', fontSize: 12.5, lineHeight: 1.5, color: 'var(--color-text-muted)', cursor: 'pointer' }}>
                <input type="checkbox" required style={{ width: 17, height: 17, marginTop: 1, accentColor: 'var(--wit-navy-600)', flex: 'none' }} onChange={(e:any)=>{
                  setTermsAccepted(e.target.checked)
                }} />
                <span>I agree to the <a onClick={(e) => { e.preventDefault(); onLegal && onLegal('partner'); }} style={{ color: 'var(--wit-navy-600)', textDecoration: 'underline', cursor: 'pointer' }}>Partner Terms</a> and <a onClick={(e) => { e.preventDefault(); onLegal && onLegal('privacy'); }} style={{ color: 'var(--wit-navy-600)', textDecoration: 'underline', cursor: 'pointer' }}>Privacy Policy</a>. Agency data is used for the partnership only.</span>
              </label>
              <Button variant="accent" size="lg" fullWidth rightIcon="arrow-right" loading={loading} disabled={!termsAccepted} type="submit">Send application</Button>
              {
                errorMessage && (
                  <div style={{ color: 'var(--color-danger)', fontSize: 13, marginTop: 8 }}>
                    {errorMessage}
                  </div>
                )
              }
            </form>
          )}
        </div>
      </section>

      {/* FAQ */}
      <section style={{ padding: '26px 20px 4px' }}>
        <Eyebrow>Good to know</Eyebrow>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 10 }}>
          {FAQ.map(([q, a]) => (
            <div key={q}>
              <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--wit-navy-800)' }}>{q}</div>
              <div style={{ fontSize: 13, lineHeight: 1.55, color: 'var(--color-text-muted)', marginTop: 3 }}>{a}</div>
            </div>
          ))}
        </div>
      </section>

      <FooterWrap  />
    </div>
  );
}


export function AdvisorsWrap(){
  return <>
  
    <AgentsScreen onBack={() => {}} onLegal={() => {}} onBespoke={() => {}} />
  
  </>
}