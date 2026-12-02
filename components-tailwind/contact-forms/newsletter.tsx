"use client";

import { Fragment, useState } from "react";
import { Button, Eyebrow, Input, Reveal } from "../shared";
import { useTranslations } from "next-intl";
import { Icon } from "../icons";
import { getApiData } from "@/utils/api";
import { INewsletterEmail } from "@/utils/interface-database";

/* ---------- email capture (from Violetta's design — P0 in the consolidated brief) ---------- */
export function Newsletter() {

  const tTranslation = useTranslations("TemplateClaude");

  const [sent, setSent] = useState(false);
  const [email, setEmail] = useState('');

  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [theFormDisabed, setTheFormDisabed] = useState(false);

  const sendTheNewsLetter = async () => {
    setLoading(true);
    // setErrorMessage(null);
    // setSuccessMessage(null);
    const results = await getApiData<{
      ok: boolean,
      message: string,
      item: INewsletterEmail
    }>("/booking-public/subscribe-for-newsletters", "POST", {
      email
    }, "not-authorize", "application/json");

    console.log("results:", results);

    if (!results.ok) {
      setErrorMessage(results.message);

    } else {
      setErrorMessage(null);
      setSuccessMessage(results.message);
      setEmail("");
      setTheFormDisabed(true);

      setSent(true);
    }
    setLoading(false);
  }

  return (
    <section style={{
      padding:
        // DZ ? '18px 20px 0' : '24px 20px 0' 
        '24px 20px 0'
    }}>
      <div style={{
        background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-xl)',
        // padding: DZ ? '16px 18px' : '22px 20px',
        padding: '22px 20px',
        boxShadow: 'var(--shadow-xs)'
      }}>
        <Eyebrow>{tTranslation("be_first")}</Eyebrow>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 700, letterSpacing: '-0.01em', color: 'var(--wit-navy-800)', margin: '6px 0 4px' }}>{tTranslation("new_cities_land_here_first")}</h2>
        <p style={{ fontSize: 13.5, color: 'var(--color-text-muted)', margin: '0 0 14px', lineHeight: 1.5 }}>Rome and Venice are on the way — subscribers book first, with an early-bird offer. Plus the occasional Florence tip.</p>
        {sent ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 14px', background: 'var(--wit-success-bg)', borderRadius: 'var(--radius-md)', fontSize: 14, fontWeight: 700, color: 'var(--wit-navy-800)' }}>
            <Icon name="check-circle" size={17} color="var(--wit-success)" />You're in — see you in your inbox.
          </div>
        ) : (
          <Fragment>
            <div style={{ display: 'flex', gap: 8 }}>
              <div style={{ flex: 1 }}><Input icon="mail" placeholder="Your email address" value={email} onChange={(e: any) => setEmail(e.target.value)} /></div>
              <Button loading={loading} variant="accent" size="md" onClick={() => {
                //window.WIT_TRACK && window.WIT_TRACK('newsletter_join'); 
                // setSent(true);
                sendTheNewsLetter()
              }}>{tTranslation("join")}</Button>
            </div>
            {
              errorMessage !== "" && <p style={{ fontSize: 11.5, marginTop: 8 }} className="text-red-600">{errorMessage}</p>
            }
            <div style={{ fontSize: 11.5, color: 'var(--color-text-subtle)', marginTop: 8 }}>{tTranslation("one_short_email_a_month")}</div>
          </Fragment>
        )}
      </div>
    </section>
  );
}

export function NewsletterWrap() {
  return <>

    <Reveal>
      <Newsletter />
    </Reveal>

  </>
}