import { useState, useEffect, useId, useRef, useCallback } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { Erotinrivi } from './Erotin';
import { SomeKuvake, type SomePalvelu } from './SomeKuvake';

/**
 * [LV-FUNNEL 2026-08-21] Lomakesuppilon eventit Umamiin (contact_view/-start/
 * -blocked/-submit/-success/-error + data.kind). Paikallinen apuri — ei
 * jaettua importtia (vendoroitu sync on refresh-only). Ei saa koskaan rikkoa
 * lomaketta. Standardi: memory _procedural/lv_form_funnel_events.md.
 */
function track(event: string, data?: Record<string, unknown>) {
  try {
    (window as unknown as { umami?: { track: (e: string, d?: unknown) => void } }).umami?.track(event, data);
  } catch { /* ignore */ }
}

// Finnish flag colors, match CookieBanner
const BLUE = '#002F6C';
const WHITE = '#F8FAFC';
/**
 * 🔴 FILLED pink surfaces use PINK_FILL, not PINK.
 *
 * Measured 2026-08-02 (canvas-composited, not eyeballed): white on the brand
 * pink #EC4899 is 3.53:1. Every filled pill in this file carries text at
 * 9–14 px, i.e. NORMAL text by WCAG — the 3:1 large-text floor does not apply,
 * 4.5:1 does. So all of them failed, on all 27 sites, in the two components
 * CLAUDE.md requires to be byte-identical everywhere.
 *
 *   white on #EC4899 (brand pink) = 3.53:1  ✗
 *   white on #DB2777 (pink-600)   = 4.63:1  ✓
 *
 * Brand pink #EC4899 is still correct for hairlines, gradients, icons and
 * borders — non-text UI, where the floor is 3:1 and it clears it — but this
 * file has no such uses left, so the PINK constant itself was removed
 * (gifts compiles this file with noUnusedLocals and the build broke). Only
 * text-bearing FILLS move one step down the ramp, and their hover moves DOWN
 * again so contrast improves under the pointer instead of collapsing.
 */
const PINK_FILL = '#DB2777';
const PINK_FILL_HOVER = '#BE185D';

// ─── Contact form backend ─────────────────────────────────────────────────
// All network sites post the footer contact form to the hub project's
// `send-contact-email` edge function (CORS allows every ecosystem origin;
// emails route to sales@laplandvibes.com + a confirmation to the sender).
// The anon/publishable key is public by design. Hardcoded here so spoke sites
// that use a *different* Supabase project for their newsletter still reach the
// one project where send-contact-email is deployed.
const CONTACT_ENDPOINT = 'https://oogioaxmfnqcbvjbcodh.supabase.co/functions/v1/send-contact-email';
const CONTACT_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9vZ2lvYXhtZm5xY2J2amJjb2RoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ4NjMyNDIsImV4cCI6MjA5MDQzOTI0Mn0.eTfgsux0zV3_gPyFRUcE8M_-DuDpU2xE9gehQM9pz54';

// ─── Cloudflare Turnstile: ihmistarkistus yhteydenottolomakkeisiin ─────────
// Tekstisäännöt (send-contact-email/roskaposti.ts) eivät pysäytä roskapostittajaa, joka kirjoittaa jokaisen
// viestin eri sanoin. Turnstile erottaa koneen ihmisestä eikä katso tekstiä. Palvelimen puoli:
// laplandvibes/supabase/functions/send-contact-email/turnstile.ts (sama ryhmäjako, salaiset avaimet siellä).
//  - Skripti ladataan vasta kun lukija koskee lomakkeeseen (ensimmäinen kenttä tai lähetys), ei sivun latauksessa.
//  - Ilmaisversiossa 10 verkkotunnusta per tarkistus, joten tarkistuksia on kolme. Uusi sivusto: verkkotunnus
//    ryhmään, jossa on tilaa, JA saman tarkistuksen hostname-listaan Cloudflaren paneelissa. Portti
//    `gate:turnstile` kaataa sivuston, jonka verkkotunnus puuttuu täältä.
//  - Ei hiljaista epäonnistumista: jos tarkistus ei lataudu tai ei mene läpi, lomake kertoo sen ja näyttää
//    sähköpostiosoitteen (TurnstileFallback). Muuten mainosten estoa käyttävän asiakkaan viesti katoaisi.
export type TurnstileGroup = 'a' | 'b' | 'c';
export type TurnstileAction = 'contact' | 'partner' | 'tour';
const TURNSTILE_SITES: Record<TurnstileGroup, { sitekey: string; hosts: string[] }> = {
  a: {
    sitekey: '0x4AAAAAAGbDxqFLDIAIIppA',
    hosts: ['laplandvibes.com', 'lapland.blog', 'laplandactivities.fi', 'laplandbars.com', 'laplandcarrental.com',
      'laplandchristmas.com', 'laplanddeals.com', 'laplanddining.com', 'laplandfood.com', 'laplandgifts.com'],
  },
  b: {
    sitekey: '0x4AAAAAAGbDxximia_S_2fF',
    hosts: ['laplandhoteldeals.com', 'laplandhuskysafaris.com', 'laplandkids.com', 'laplandluxuryvillas.com',
      'laplandnature.com', 'laplandnightlife.com', 'laplandskiresorts.com', 'laplandsnowmobile.com',
      'laplandstays.com', 'laplandstore.fi'],
  },
  c: {
    sitekey: '0x4AAAAAAGbDyMqTaiYT85VV',
    hosts: ['laplandtours.online', 'laplandtransport.com', 'laplandvisit.com', 'laplandweddings.fi',
      'laplandwellness.com', 'laplandwork.com', 'stayinlapland.com', 'laplandflights.fi'],
  },
};
/** Cloudflaren julkinen testiavain (näkymätön, menee aina läpi): vain paikalliselle kehityspalvelimelle.
 *  Palvelin hylkää sen tokenin, joten se ei ohita tarkistusta tuotannossa. */
const TURNSTILE_TEST_SITEKEY = '1x00000000000000000000BB';
const TURNSTILE_SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__lvTurnstileReady';
export const CONTACT_FALLBACK_EMAIL = 'info@laplandvibes.com';

function turnstileTarget(hostname: string): { group: TurnstileGroup; sitekey: string } | null {
  const h = hostname.toLowerCase();
  if (h === 'localhost' || h === '127.0.0.1' || h === '[::1]') return { group: 'a', sitekey: TURNSTILE_TEST_SITEKEY };
  for (const g of Object.keys(TURNSTILE_SITES) as TurnstileGroup[]) {
    if (TURNSTILE_SITES[g].hosts.some((d) => h === d || h.endsWith('.' + d))) return { group: g, sitekey: TURNSTILE_SITES[g].sitekey };
  }
  return null; // esikatselu (pages.dev) tai uusi sivusto, jota ei ole lisätty: lomake ohjaa sähköpostiin
}

interface TurnstileApi {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string | undefined;
  reset: (id?: string) => void;
  remove: (id?: string) => void;
}
let turnstileLoading: Promise<TurnstileApi> | null = null;
/** Lataa api.js kerran. Hylkää heti, jos mainosten esto pysäyttää skriptin, tai 12 s jälkeen. */
function loadTurnstile(): Promise<TurnstileApi> {
  const w = window as unknown as { turnstile?: TurnstileApi; __lvTurnstileReady?: () => void };
  if (w.turnstile) return Promise.resolve(w.turnstile);
  if (turnstileLoading) return turnstileLoading;
  turnstileLoading = new Promise<TurnstileApi>((resolve, reject) => {
    const s = document.createElement('script');
    const fail = () => { window.clearTimeout(timer); turnstileLoading = null; s.remove(); reject(new Error('turnstile')); };
    const timer = window.setTimeout(fail, 12000);
    w.__lvTurnstileReady = () => { window.clearTimeout(timer); if (w.turnstile) resolve(w.turnstile); else fail(); };
    s.src = TURNSTILE_SCRIPT;
    s.async = true;
    s.onerror = fail;
    document.head.appendChild(s);
  });
  return turnstileLoading;
}

/**
 * Turnstile-tarkistus lomakkeelle. `start()` lomakkeen ensimmäiseen fokukseen, `getToken()` lähetykseen
 * (odottaa enintään 10 s), `spend()` jokaisen lähetysyrityksen jälkeen (token kelpaa kerran). `failed` = tarkistus
 * ei latautunut tai ei mennyt läpi: näytä TurnstileFallback. Lomakkeen juureen `<div ref={ref} />`: näkymätön
 * tarkistus ei piirrä siihen mitään, ja jos Cloudflare joskus pyytää ihmiseltä klikkauksen, ruutu näkyy siinä.
 * Käyttäjät: SharedFooterin ContactModal (`contact`), hubin /partners (`partner`), laplandtoursin räätälilomake (`tour`).
 */
export function useTurnstile(action: TurnstileAction) {
  const ref = useRef<HTMLDivElement | null>(null);
  const widget = useRef<string | null>(null);
  const token = useRef<string | null>(null);
  const waiting = useRef<Array<(t: string | null) => void>>([]);
  const started = useRef(false);
  const [failed, setFailed] = useState(false);

  const settle = useCallback((t: string | null) => {
    token.current = t;
    const w = waiting.current;
    waiting.current = [];
    w.forEach((f) => f(t));
  }, []);
  const fail = useCallback(() => { setFailed(true); settle(null); }, [settle]);

  const start = useCallback(() => {
    if (started.current || typeof window === 'undefined') return;
    started.current = true;
    const target = turnstileTarget(window.location.hostname);
    if (!target) { fail(); return; }
    loadTurnstile().then((ts) => {
      if (!ref.current) { started.current = false; return; }
      widget.current = ts.render(ref.current, {
        sitekey: target.sitekey,
        action,
        appearance: 'interaction-only',
        size: 'flexible',
        'refresh-expired': 'auto',
        'response-field': false,
        callback: (t: string) => settle(t),
        'error-callback': () => { fail(); return true; },
        'expired-callback': () => { token.current = null; },
        'timeout-callback': () => { token.current = null; },
      }) ?? null;
    }).catch(() => { started.current = false; fail(); });
  }, [action, fail, settle]);

  const getToken = useCallback((ms = 10000) => new Promise<{ token: string; group: TurnstileGroup } | null>((resolve) => {
    const target = typeof window === 'undefined' ? null : turnstileTarget(window.location.hostname);
    if (!target) { fail(); resolve(null); return; }
    // Ilmoitus poistuu vasta onnistuneessa yrityksessä, ei kesken lukemisen kun uusi token saapuu taustalla.
    const done = (t: string | null) => { if (t) setFailed(false); resolve(t ? { token: t, group: target.group } : null); };
    if (token.current) { done(token.current); return; }
    const timer = window.setTimeout(() => {
      waiting.current = waiting.current.filter((f) => f !== waiter);
      setFailed(true);
      done(null);
    }, ms);
    const waiter = (t: string | null) => { window.clearTimeout(timer); done(t); };
    waiting.current.push(waiter);
    start();
  }), [fail, start]);

  const spend = useCallback(() => {
    token.current = null;
    const ts = (window as unknown as { turnstile?: TurnstileApi }).turnstile;
    try { if (ts && widget.current) ts.reset(widget.current); } catch { /* ignore */ }
  }, []);

  useEffect(() => () => {
    const ts = (window as unknown as { turnstile?: TurnstileApi }).turnstile;
    try { if (ts && widget.current) ts.remove(widget.current); } catch { /* ignore */ }
  }, []);

  return { ref, start, getToken, spend, failed, setFailed };
}

/** Teksti, kun tarkistus ei mennyt läpi. Sähköpostilinkki täyttää aiheen ja viestin valmiiksi, jottei kirjoitettu teksti katoa. */
export const TURNSTILE_FALLBACK_COPY: Record<string, string> = {
  en: "We couldn't confirm that this message comes from a person. An ad blocker or strict privacy settings can block this check. You can email us instead:",
  fi: 'Emme pystyneet varmistamaan, että viestin lähettää ihminen. Mainostenestäjä tai tiukat tietosuoja-asetukset voivat estää tarkistuksen. Voit lähettää viestisi myös sähköpostilla:',
  de: 'Wir konnten nicht bestätigen, dass die Nachricht von einem Menschen stammt. Ein Werbeblocker oder strenge Datenschutzeinstellungen können diese Prüfung verhindern. Sie können uns auch per E-Mail schreiben:',
  ja: '送信者が人であることを確認できませんでした。広告ブロッカーや厳しいプライバシー設定によって確認が妨げられることがあります。メールでもお問い合わせいただけます：',
  es: 'No hemos podido confirmar que el mensaje lo envíe una persona. Un bloqueador de anuncios o una configuración de privacidad estricta pueden impedir esta comprobación. También puede escribirnos por correo electrónico:',
  'pt-BR': 'Não conseguimos confirmar que a mensagem foi enviada por uma pessoa. Um bloqueador de anúncios ou configurações de privacidade rígidas podem impedir essa verificação. Você também pode nos escrever por e-mail:',
  'zh-CN': '我们无法确认这条留言是否由真人发送。广告拦截插件或严格的隐私设置可能会阻止验证。您也可以发邮件给我们：',
  ko: '메시지를 사람이 보냈는지 확인하지 못했습니다. 광고 차단기나 엄격한 개인정보 보호 설정 때문에 확인이 차단될 수 있습니다. 이메일로도 문의하실 수 있습니다:',
  fr: 'Nous n’avons pas pu vérifier que ce message provient bien d’une personne. Un bloqueur de publicités ou des réglages de confidentialité stricts peuvent empêcher cette vérification. Vous pouvez aussi nous écrire par e-mail :',
  it: 'Non siamo riusciti a verificare che il messaggio provenga da una persona. Un ad blocker o impostazioni di privacy restrittive possono impedire questo controllo. Può scriverci anche via e-mail:',
  nl: 'We konden niet bevestigen dat het bericht van een persoon afkomstig is. Een adblocker of strenge privacy-instellingen kunnen deze controle blokkeren. U kunt ons ook mailen:',
  sv: 'Vi kunde inte bekräfta att meddelandet kommer från en människa. En annonsblockerare eller strikta integritetsinställningar kan stoppa kontrollen. Du kan också mejla oss:',
};

/** Lomakkeen ilmoitus tarkistuksen epäonnistumisesta. `tone`: vaalea lomake (alatunnisteen modaali) tai tumma
 *  (hubin /partners). Linkin klikkaus mitataan `{form}_mailto`-tapahtumana (Umami-attribuutti, ei JS:ää). */
export function TurnstileFallback({ lang, form, subject, body, tone = 'light' }: {
  lang: string; form: string; subject?: string; body?: string; tone?: 'light' | 'dark';
}) {
  const text = TURNSTILE_FALLBACK_COPY[lang] ?? TURNSTILE_FALLBACK_COPY.en;
  const q = [subject ? `subject=${encodeURIComponent(subject)}` : '', body ? `body=${encodeURIComponent(body.slice(0, 1500))}` : '']
    .filter(Boolean).join('&');
  const dark = tone === 'dark';
  return (
    <div role="alert" style={{
      margin: '0 0 12px', padding: '12px 14px', borderRadius: 8, fontSize: 14, lineHeight: 1.55,
      background: dark ? 'rgba(255,255,255,0.06)' : '#EEF2F7',
      borderLeft: `3px solid ${dark ? 'rgba(255,255,255,0.4)' : BLUE}`,
      color: dark ? '#F9FAFB' : '#1f2937',
    }}>
      {text}{' '}
      <a
        href={`mailto:${CONTACT_FALLBACK_EMAIL}${q ? `?${q}` : ''}`}
        data-umami-event={`${form}_mailto`}
        style={{ color: dark ? '#BAE6FD' : BLUE, fontWeight: 700, textDecoration: 'underline', textUnderlineOffset: 2, overflowWrap: 'anywhere' }}
      >{CONTACT_FALLBACK_EMAIL}</a>
    </div>
  );
}

type ContactKind = 'error' | 'partner' | 'press' | 'general';
interface ContactFormCopy {
  name: string; email: string; subject: string; message: string;
  send: string; sending: string; successTitle: string; successBody: string;
  errorMsg: string; close: string; required: string;
  subj: Record<ContactKind, string>;
}
const CONTACT_FORM_COPY: Record<string, ContactFormCopy> = {
  en: { name:'Your name', email:'Your email', subject:'Subject', message:'Message', send:'Send message', sending:'Sending…', successTitle:'Message sent!', successBody:"Thank you. Your message has reached us, and we will reply personally.", errorMsg:'Something went wrong. Please try again.', close:'Close', required:'Please fill in all fields with a valid email.', subj:{ error:'Error report', partner:'Partnership enquiry', press:'Press enquiry', general:'General enquiry' } },
  fi: { name:'Nimesi', email:'Sähköpostisi', subject:'Aihe', message:'Viesti', send:'Lähetä viesti', sending:'Lähetetään…', successTitle:'Viesti lähetetty!', successBody:"Kiitos! Viestisi on tullut perille. Vastaamme sinulle henkilökohtaisesti.", errorMsg:'Jokin meni pieleen. Yritä uudelleen.', close:'Sulje', required:'Täytä kaikki kentät ja anna kelvollinen sähköposti.', subj:{ error:'Virheilmoitus', partner:'Yhteistyötiedustelu', press:'Lehdistötiedustelu', general:'Yleinen tiedustelu' } },
  de: { name:'Ihr Name', email:'Ihre E-Mail', subject:'Betreff', message:'Nachricht', send:'Nachricht senden', sending:'Senden…', successTitle:'Nachricht gesendet!', successBody:"Vielen Dank. Ihre Nachricht ist angekommen. Wir antworten Ihnen persönlich.", errorMsg:'Etwas ist schiefgelaufen. Bitte erneut versuchen.', close:'Schließen', required:'Bitte füllen Sie alle Felder aus und geben Sie eine gültige E-Mail-Adresse an.', subj:{ error:'Fehlermeldung', partner:'Kooperationsanfrage', press:'Presseanfrage', general:'Allgemeine Anfrage' } },
  ja: { name:'お名前', email:'メールアドレス', subject:'件名', message:'メッセージ', send:'送信', sending:'送信中…', successTitle:'送信しました！', successBody:"メッセージを受け付けました。担当者から個別に返信いたします。", errorMsg:'問題が発生しました。もう一度お試しください。', close:'閉じる', required:'すべての項目と有効なメールアドレスをご入力ください。', subj:{ error:'エラー報告', partner:'提携のお問い合わせ', press:'プレスのお問い合わせ', general:'一般的なお問い合わせ' } },
  es: { name:'Su nombre', email:'Su correo', subject:'Asunto', message:'Mensaje', send:'Enviar mensaje', sending:'Enviando…', successTitle:'¡Mensaje enviado!', successBody:"Gracias. Hemos recibido su mensaje y le responderemos personalmente.", errorMsg:'Algo salió mal. Inténtelo de nuevo.', close:'Cerrar', required:'Complete todos los campos con un correo válido.', subj:{ error:'Aviso de error', partner:'Consulta de colaboración', press:'Consulta de prensa', general:'Consulta general' } },
  'pt-BR': { name:'Seu nome', email:'Seu e-mail', subject:'Assunto', message:'Mensagem', send:'Enviar mensagem', sending:'Enviando…', successTitle:'Mensagem enviada!', successBody:"Obrigado. Recebemos sua mensagem e responderemos pessoalmente.", errorMsg:'Algo deu errado. Tente novamente.', close:'Fechar', required:'Preencha todos os campos com um e-mail válido.', subj:{ error:'Relatar erro', partner:'Consulta de parceria', press:'Consulta de imprensa', general:'Consulta geral' } },
  'zh-CN': { name:'您的姓名', email:'您的邮箱', subject:'主题', message:'留言', send:'发送', sending:'发送中…', successTitle:'已发送！', successBody:"谢谢，您的留言已收到，我们会亲自回复。", errorMsg:'出错了，请重试。', close:'关闭', required:'请填写所有字段并提供有效邮箱。', subj:{ error:'错误报告', partner:'合作咨询', press:'媒体咨询', general:'一般咨询' } },
  ko: { name:'이름', email:'이메일', subject:'제목', message:'메시지', send:'보내기', sending:'전송 중…', successTitle:'전송되었습니다!', successBody:"메시지가 접수되었습니다. 담당자가 직접 답변드리겠습니다.", errorMsg:'문제가 발생했습니다. 다시 시도해 주세요.', close:'닫기', required:'모든 항목과 유효한 이메일을 입력해 주세요.', subj:{ error:'오류 신고', partner:'제휴 문의', press:'언론 문의', general:'일반 문의' } },
  fr: { name:'Votre nom', email:'Votre e-mail', subject:'Objet', message:'Message', send:'Envoyer', sending:'Envoi…', successTitle:'Message envoyé !', successBody:"Merci. Nous avons reçu votre message et vous répondrons personnellement.", errorMsg:'Une erreur est survenue. Réessayez.', close:'Fermer', required:'Veuillez remplir tous les champs avec un e-mail valide.', subj:{ error:'Signalement d\'erreur', partner:'Demande de partenariat', press:'Demande presse', general:'Demande générale' } },
  it: { name:'Il Suo nome', email:'La Sua email', subject:'Oggetto', message:'Messaggio', send:'Invia il messaggio', sending:'Invio…', successTitle:'Messaggio inviato!', successBody:"Grazie. Abbiamo ricevuto il Suo messaggio e Le risponderemo personalmente.", errorMsg:'Qualcosa è andato storto. Riprovi.', close:'Chiudi', required:'Compili tutti i campi con un\'email valida.', subj:{ error:'Segnalazione di errore', partner:'Richiesta di collaborazione', press:'Richiesta stampa', general:'Richiesta generale' } },
  nl: { name:'Uw naam', email:'Uw e-mail', subject:'Onderwerp', message:'Bericht', send:'Bericht versturen', sending:'Versturen…', successTitle:'Bericht verzonden!', successBody:"Bedankt. Uw bericht is ontvangen. We antwoorden u persoonlijk.", errorMsg:'Er ging iets mis. Probeer het opnieuw.', close:'Sluiten', required:'Vul alle velden in met een geldig e-mailadres.', subj:{ error:'Melding van een fout', partner:'Samenwerkingsverzoek', press:'Persaanvraag', general:'Algemene vraag' } },
  sv: { name:'Ditt namn', email:'Din e-post', subject:'Ämne', message:'Meddelande', send:'Skicka meddelande', sending:'Skickar…', successTitle:'Meddelandet skickat!', successBody:"Tack! Vi har fått ditt meddelande och svarar dig personligen.", errorMsg:'Något gick fel. Försök igen.', close:'Stäng', required:'Fyll i alla fält med en giltig e-postadress.', subj:{ error:'Felrapport', partner:'Samarbetsförfrågan', press:'Pressförfrågan', general:'Allmän förfrågan' } },
};

/**
 * Optional i18n dictionary. If a site provides a `dict` prop, those strings
 * replace the English defaults. Sites that don't pass dict keep the existing
 * English chrome (backwards compatible, every site keeps working).
 */
export interface FooterDict {
  networkBadge?: string;
  tagline?: string;
  getApp?: string;
  groups?: {
    stay?: string;
    eatDrink?: string;
    do?: string;
    explore?: string;
    essentials?: string;
  };
  travelGuideKicker?: string;
  pillars?: {
    northernLights?: string; huskySafaris?: string; skiResorts?: string;
    whereToStay?: string; thingsToDo?: string; natureParks?: string;
    destinations?: string; categories?: string; snowmobileTours?: string;
    hotels?: string; activities?: string; flights?: string; cars?: string;
    packages?: string; summer?: string; findJobs?: string; seasonalWork?: string;
    employers?: string; movingToFinland?: string; workingConditions?: string;
    livingInLapland?: string;
  };
  about?: {
    eyebrow?: string;
    body?: string;
    badge?: string;
  };
  spottedError?: { title?: string; body?: string; cta?: string };
  partner?: { title?: string; body?: string; cta?: string };
  press?: { title?: string; body?: string; cta?: string };
  affiliate?: string;
  copyright?: string;
  websiteBy?: string;
  legal?: { privacy?: string; cookie?: string; terms?: string; contact?: string };
  /**
   * Optional localized labels for the 27-spoke ecosystem grid. Keys correspond
   * to the site slug; values replace the English defaults like "Hotel Deals".
   * Any missing key falls back to the hardcoded English label so backwards
   * compatibility is preserved. Brand-name sites (where the URL == the brand)
   * still render their English brand. These labels describe the niche.
   */
  siteLabels?: {
    hotelDeals?: string;
    staysCabins?: string;
    whereToStay?: string;
    familyFriendly?: string;
    localFood?: string;
    fineDining?: string;
    barsPubs?: string;
    activities?: string;
    huskySafaris?: string;
    skiResorts?: string;
    snowmobileTours?: string;
    spaWellness?: string;
    nightlife?: string;
    natureParks?: string;
    travelGuide?: string;
    christmas?: string;
    giftsSouvenirs?: string;
    travelBlog?: string;
    dealsOffers?: string;
    transport?: string;
    carRental?: string;
    workInLapland?: string;
    luxuryVillas?: string;
    tours?: string;
    weddings?: string;
    store?: string;
    flights?: string;
  };
}

const DEFAULT_DICT: Required<FooterDict> & {
  groups: Required<NonNullable<FooterDict['groups']>>;
  about: Required<NonNullable<FooterDict['about']>>;
  spottedError: Required<NonNullable<FooterDict['spottedError']>>;
  partner: Required<NonNullable<FooterDict['partner']>>;
  press: Required<NonNullable<FooterDict['press']>>;
  legal: Required<NonNullable<FooterDict['legal']>>;
  siteLabels: Required<NonNullable<FooterDict['siteLabels']>>;
} = {
  networkBadge: 'Finnish Lapland Network',
  tagline: 'The definitive digital home for Finnish Lapland travel.',
  getApp: 'Get the app',
  groups: {
    stay: 'Stay',
    eatDrink: 'Eat & Drink',
    do: 'Do',
    explore: 'Explore',
    essentials: 'Essentials',
  },
  travelGuideKicker: 'Lapland Travel Guide',
  pillars: { northernLights: 'Northern Lights', huskySafaris: 'Husky Safaris', skiResorts: 'Ski Resorts', whereToStay: 'Where to Stay', thingsToDo: 'Things to Do', natureParks: 'Nature & Parks', destinations: 'Destinations', categories: 'Categories', snowmobileTours: 'Snowmobile Tours', hotels: 'Hotels', activities: 'Activities', flights: 'Flights', cars: 'Cars', packages: 'Packages', summer: 'Summer', findJobs: 'Find Jobs', seasonalWork: 'Seasonal Work', employers: 'Employers', movingToFinland: 'Moving to Finland', workingConditions: 'Working Conditions', livingInLapland: 'Living in Lapland' },
  about: {
    eyebrow: 'About LaplandVibes',
    body: 'The definitive guide to Finnish Lapland, from the northern lights to the midnight sun. Curated experiences, insider tips, and cited sources for planning your Arctic trip.',
    badge: 'Independently maintained · sources cited',
  },
  spottedError: {
    title: 'Spotted an Error?',
    body: "See something that needs fixing? Tell us and we'll correct it immediately.",
    cta: 'Report an Error →',
  },
  partner: {
    title: 'Partner With Us',
    body: 'Advertise or collaborate across 25+ Lapland sites.',
    cta: 'Get in Touch →',
  },
  press: {
    title: 'Press & Media',
    body: 'Editorial partnerships and press kits.',
    cta: 'Press Enquiries →',
  },
  affiliate:
    'This site contains affiliate links. If you book through these links, LaplandVibes may receive a commission at no extra cost to you.',
  copyright: '© {{year}} #LaplandVibes, part of the #LaplandVibes Network',
  websiteBy: 'Website by Yrityspaketit.fi',
  legal: {
    privacy: 'Privacy Policy',
    cookie: 'Cookie Policy',
    terms: 'Terms of Use',
    contact: 'Contact',
  },
  siteLabels: {
    hotelDeals: 'Hand-picked hotel deals',
    staysCabins: 'Stays & Cabins',
    whereToStay: 'Glass igloos, cabins, lodges',
    familyFriendly: 'Family resorts + Santa visits',
    localFood: 'Sámi cuisine + foraging',
    fineDining: 'Fine Dining',
    barsPubs: 'Bars & Pubs',
    activities: 'Tours & activities',
    huskySafaris: 'Husky safaris, operators compared',
    skiResorts: 'Ski resorts compared',
    snowmobileTours: 'Snowmobile safaris & rentals',
    spaWellness: 'Saunas, spas, aurora wellness',
    nightlife: 'Nightlife',
    natureParks: 'Nature & Parks',
    travelGuide: 'Travel Guide',
    christmas: 'Christmas in Lapland, Santa Claus Village and auroras',
    giftsSouvenirs: 'Gifts & Souvenirs',
    travelBlog: 'Travel Blog',
    dealsOffers: 'Deals & Offers',
    transport: 'Transport',
    carRental: 'Car Rental',
    workInLapland: 'Work in Lapland',
    luxuryVillas: 'Private villas & luxury lodges',
    tours: 'Guided tours & day trips',
    weddings: 'Arctic weddings & elopements',
    store: 'Lapland shops',
    flights: 'Flights to Lapland',
  },
};

// ─── Built-in 11-lang siteLabels, auto-applied based on URL prefix ───────────
// This means every spoke site that imports SharedFooter gets localized niche
// labels for the 27-spoke ecosystem grid for free on /kr /fr /it /nl etc.
// Sites that pass their own `dict.siteLabels` override these.
type SiteLabelsKey =
  | 'hotelDeals' | 'staysCabins' | 'whereToStay' | 'familyFriendly'
  | 'localFood' | 'fineDining' | 'barsPubs' | 'activities'
  | 'huskySafaris' | 'skiResorts' | 'snowmobileTours' | 'spaWellness'
  | 'nightlife' | 'natureParks' | 'travelGuide' | 'christmas'
  | 'giftsSouvenirs' | 'travelBlog' | 'dealsOffers' | 'transport'
  | 'carRental' | 'workInLapland';

const BUILT_IN_SITE_LABELS: Record<string, Record<SiteLabelsKey, string>> = {
  en: { hotelDeals:'Hotel Deals',staysCabins:'Stays & Cabins',whereToStay:'Where to Stay',familyFriendly:'Family Friendly',localFood:'Local Food',fineDining:'Fine Dining',barsPubs:'Bars & Pubs',activities:'Activities',huskySafaris:'Husky Safaris',skiResorts:'Ski Resorts',snowmobileTours:'Snowmobile Tours',spaWellness:'Spa & Wellness',nightlife:'Nightlife',natureParks:'Nature & Parks',travelGuide:'Travel Guide',christmas:'Christmas in Lapland',giftsSouvenirs:'Gifts & Souvenirs',travelBlog:'Travel Blog',dealsOffers:'Deals & Offers',transport:'Transport',carRental:'Car Rental',workInLapland:'Work in Lapland' },
  fi: { hotelDeals:'Hotellitarjoukset',staysCabins:'Majoitukset ja mökit',whereToStay:'Missä yöpyä',familyFriendly:'Perheille',localFood:'Paikallinen ruoka',fineDining:'Hienot ravintolat',barsPubs:'Baarit ja pubit',activities:'Aktiviteetit',huskySafaris:'Huskysafarit',skiResorts:'Hiihtokeskukset',snowmobileTours:'Moottorikelkkasafarit',spaWellness:'Spa ja hyvinvointi',nightlife:'Yöelämä',natureParks:'Luonto ja kansallispuistot',travelGuide:'Matkaopas',christmas:'Joulu Lapissa',giftsSouvenirs:'Lahjat ja matkamuistot',travelBlog:'Matkablogi',dealsOffers:'Tarjoukset',transport:'Liikenne',carRental:'Autovuokraus',workInLapland:'Töihin Lappiin' },
  de: { hotelDeals:'Hotelangebote',staysCabins:'Unterkünfte & Hütten',whereToStay:'Wo übernachten',familyFriendly:'Familienfreundlich',localFood:'Lokale Küche',fineDining:'Gehobene Küche',barsPubs:'Bars & Pubs',activities:'Aktivitäten',huskySafaris:'Huskysafaris',skiResorts:'Skigebiete',snowmobileTours:'Schneemobil-Touren',spaWellness:'Spa & Wellness',nightlife:'Nachtleben',natureParks:'Natur & Parks',travelGuide:'Reiseführer',christmas:'Weihnachten in Lappland',giftsSouvenirs:'Geschenke & Souvenirs',travelBlog:'Reiseblog',dealsOffers:'Angebote',transport:'Transport',carRental:'Mietwagen',workInLapland:'Arbeiten in Lappland' },
  ja: { hotelDeals:'ホテルのお得な情報',staysCabins:'宿泊施設とコテージ',whereToStay:'宿泊場所',familyFriendly:'家族向け',localFood:'地元の料理',fineDining:'ファインダイニング',barsPubs:'バーとパブ',activities:'アクティビティ',huskySafaris:'ハスキーサファリ',skiResorts:'スキーリゾート',snowmobileTours:'スノーモービルツアー',spaWellness:'スパとウェルネス',nightlife:'ナイトライフ',natureParks:'自然と国立公園',travelGuide:'旅行ガイド',christmas:'ラップランドのクリスマス',giftsSouvenirs:'ギフトとお土産',travelBlog:'旅行ブログ',dealsOffers:'お得な情報',transport:'交通',carRental:'レンタカー',workInLapland:'ラップランドで働く' },
  es: { hotelDeals:'Ofertas de hoteles',staysCabins:'Alojamientos y cabañas',whereToStay:'Dónde alojarse',familyFriendly:'En familia',localFood:'Cocina local',fineDining:'Alta cocina',barsPubs:'Bares y pubs',activities:'Actividades',huskySafaris:'Safaris con huskies',skiResorts:'Estaciones de esquí',snowmobileTours:'Tours en motonieve',spaWellness:'Spa y bienestar',nightlife:'Vida nocturna',natureParks:'Naturaleza y parques',travelGuide:'Guía de viaje',christmas:'Navidad en Laponia',giftsSouvenirs:'Regalos y recuerdos',travelBlog:'Blog de viajes',dealsOffers:'Ofertas',transport:'Transporte',carRental:'Alquiler de coches',workInLapland:'Trabajar en Laponia' },
  'pt-BR': { hotelDeals:'Ofertas de hotéis',staysCabins:'Hospedagens e cabanas',whereToStay:'Onde ficar',familyFriendly:'Para famílias',localFood:'Cozinha local',fineDining:'Alta gastronomia',barsPubs:'Bares e pubs',activities:'Atividades',huskySafaris:'Safáris com huskies',skiResorts:'Estações de esqui',snowmobileTours:'Passeios de moto de neve',spaWellness:'Spa e bem-estar',nightlife:'Vida noturna',natureParks:'Natureza e parques',travelGuide:'Guia de viagem',christmas:'Natal na Lapônia',giftsSouvenirs:'Presentes e lembranças',travelBlog:'Blog de viagem',dealsOffers:'Ofertas',transport:'Transporte',carRental:'Aluguel de carros',workInLapland:'Trabalhar na Lapônia' },
  'zh-CN': { hotelDeals:'酒店优惠',staysCabins:'住宿与小屋',whereToStay:'住宿选择',familyFriendly:'亲子游',localFood:'当地美食',fineDining:'精致餐饮',barsPubs:'酒吧',activities:'活动',huskySafaris:'哈士奇雪橇之旅',skiResorts:'滑雪胜地',snowmobileTours:'雪地摩托之旅',spaWellness:'水疗与养生',nightlife:'夜生活',natureParks:'自然与国家公园',travelGuide:'旅行指南',christmas:'拉普兰圣诞',giftsSouvenirs:'礼物与纪念品',travelBlog:'旅行博客',dealsOffers:'优惠',transport:'交通',carRental:'汽车租赁',workInLapland:'在拉普兰工作' },
  ko: { hotelDeals:'호텔 특가',staysCabins:'숙소와 캐빈',whereToStay:'숙소 찾기',familyFriendly:'가족 여행',localFood:'현지 음식',fineDining:'파인 다이닝',barsPubs:'바와 펍',activities:'액티비티',huskySafaris:'허스키 사파리',skiResorts:'스키 리조트',snowmobileTours:'스노모빌 투어',spaWellness:'스파와 웰니스',nightlife:'나이트라이프',natureParks:'자연과 국립공원',travelGuide:'여행 가이드',christmas:'라플란드의 크리스마스',giftsSouvenirs:'선물과 기념품',travelBlog:'여행 블로그',dealsOffers:'특가와 프로모션',transport:'교통',carRental:'렌터카',workInLapland:'라플란드에서 일하기' },
  fr: { hotelDeals:'Offres hôtelières',staysCabins:'Séjours et chalets',whereToStay:'Où loger',familyFriendly:'En famille',localFood:'Cuisine locale',fineDining:'Gastronomie',barsPubs:'Bars et pubs',activities:'Activités',huskySafaris:'Safaris en traîneau à chiens',skiResorts:'Stations de ski',snowmobileTours:'Sorties en motoneige',spaWellness:'Spa et bien-être',nightlife:'Vie nocturne',natureParks:'Nature et parcs',travelGuide:'Guide de voyage',christmas:'Noël en Laponie',giftsSouvenirs:'Cadeaux et souvenirs',travelBlog:'Blog de voyage',dealsOffers:'Offres et promotions',transport:'Transport',carRental:'Location de voiture',workInLapland:'Travailler en Laponie' },
  it: { hotelDeals:'Offerte hotel',staysCabins:'Alloggi e chalet',whereToStay:'Dove dormire',familyFriendly:'In famiglia',localFood:'Cucina locale',fineDining:'Alta cucina',barsPubs:'Bar e pub',activities:'Attività',huskySafaris:'Safari con gli husky',skiResorts:'Stazioni sciistiche',snowmobileTours:'Tour in motoslitta',spaWellness:'Spa e benessere',nightlife:'Vita notturna',natureParks:'Natura e parchi',travelGuide:'Guida di viaggio',christmas:'Natale in Lapponia',giftsSouvenirs:'Regali e souvenir',travelBlog:'Blog di viaggio',dealsOffers:'Offerte e promozioni',transport:'Trasporti',carRental:'Autonoleggio',workInLapland:'Lavorare in Lapponia' },
  nl: { hotelDeals:'Hoteldeals',staysCabins:'Verblijven en huisjes',whereToStay:'Waar overnachten',familyFriendly:'Gezinsvriendelijk',localFood:'Lokale keuken',fineDining:'Fine dining',barsPubs:'Bars en pubs',activities:'Activiteiten',huskySafaris:'Huskysafari\'s',skiResorts:'Skigebieden',snowmobileTours:'Sneeuwscootertochten',spaWellness:'Spa en wellness',nightlife:'Nachtleven',natureParks:'Natuur en parken',travelGuide:'Reisgids',christmas:'Kerstmis in Lapland',giftsSouvenirs:'Cadeaus en souvenirs',travelBlog:'Reisblog',dealsOffers:'Deals en aanbiedingen',transport:'Vervoer',carRental:'Autoverhuur',workInLapland:'Werken in Lapland' },
  sv: { hotelDeals:'Hotellerbjudanden',staysCabins:'Boende & stugor',whereToStay:'Var du kan bo',familyFriendly:'Familjevänligt',localFood:'Lokal mat',fineDining:'Gourmetmat',barsPubs:'Barer & pubar',activities:'Aktiviteter',huskySafaris:'Huskysafari',skiResorts:'Skidorter',snowmobileTours:'Snöskotersafari',spaWellness:'Spa & wellness',nightlife:'Nattliv',natureParks:'Natur & parker',travelGuide:'Reseguide',christmas:'Jul i Lappland',giftsSouvenirs:'Presenter & souvenirer',travelBlog:'Reseblogg',dealsOffers:'Erbjudanden & rabatter',transport:'Transport',carRental:'Hyrbil',workInLapland:'Jobba i Lappland' },
};

// ─── 4 ecosystem sites added to the footer grid (kept in a separate map so the
// typed BUILT_IN_SITE_LABELS above stays valid without touching all 11 lines) ──
type ExtLabelsKey = 'luxuryVillas' | 'tours' | 'weddings' | 'store' | 'flights';
const EXT_SITE_LABELS: Record<string, Record<ExtLabelsKey, string>> = {
  en: { luxuryVillas:'Private villas', tours:'Guided tours', weddings:'Arctic weddings', store:'Lapland shops', flights:'Flights to Lapland' },
  fi: { luxuryVillas:'Yksityishuvilat', tours:'Opastetut retket', weddings:'Arktiset häät', store:'Lapin putiikit', flights:'Lennot Lappiin' },
  de: { luxuryVillas:'Private Villen', tours:'Geführte Touren', weddings:'Arktische Hochzeiten', store:'Lappland-Boutiquen', flights:'Flüge nach Lappland' },
  ja: { luxuryVillas:'プライベートヴィラ', tours:'ガイドツアー', weddings:'北極圏ウェディング', store:'ラップランドのお店', flights:'ラップランドへの航空券' },
  es: { luxuryVillas:'Villas privadas', tours:'Tours guiados', weddings:'Bodas árticas', store:'Tiendas de Laponia', flights:'Vuelos a Laponia' },
  'pt-BR': { luxuryVillas:'Villas privativas', tours:'Tours guiados', weddings:'Casamentos no Ártico', store:'Lojas da Lapônia', flights:'Voos para a Lapônia' },
  'zh-CN': { luxuryVillas:'私人别墅', tours:'导览游', weddings:'北极婚礼', store:'拉普兰精品店', flights:'飞往拉普兰的航班' },
  ko: { luxuryVillas:'프라이빗 빌라', tours:'가이드 투어', weddings:'북극 웨딩', store:'라플란드 상점', flights:'라플란드행 항공편' },
  fr: { luxuryVillas:'Villas privées', tours:'Visites guidées', weddings:'Mariages arctiques', store:'Boutiques de Laponie', flights:'Vols vers la Laponie' },
  it: { luxuryVillas:'Ville private', tours:'Tour guidati', weddings:'Matrimoni artici', store:'Botteghe della Lapponia', flights:'Voli per la Lapponia' },
  nl: { luxuryVillas:"Privévilla's", tours:'Begeleide tours', weddings:'Arctische bruiloften', store:'Lapland-winkels', flights:'Vluchten naar Lapland' },
  sv: { luxuryVillas:'Privata villor', tours:'Guidade turer', weddings:'Arktiska bröllop', store:'Lapplandsbutiker', flights:'Flyg till Lappland' },
};

/** Detect lang from URL path prefix. Returns 'en' if none matches. */
function detectLangFromURL(): keyof typeof BUILT_IN_SITE_LABELS {
  if (typeof window === 'undefined') return 'en';
  const seg = window.location.pathname.split('/')[1]?.toLowerCase() ?? '';
  // Accept both ISO codes and short codes used across the network
  const map: Record<string, keyof typeof BUILT_IN_SITE_LABELS> = {
    fi: 'fi', de: 'de', ja: 'ja', es: 'es',
    br: 'pt-BR', 'pt-br': 'pt-BR', pt: 'pt-BR',
    cn: 'zh-CN', 'zh-cn': 'zh-CN', zh: 'zh-CN',
    kr: 'ko', ko: 'ko',
    fr: 'fr', it: 'it', nl: 'nl',
    sv: 'sv',
    en: 'en',
  };
  return map[seg] ?? 'en';
}

/**
 * Canonical URL path prefix per detected lang, used so same-site internal
 * links (legal pages) stay inside the visitor's locale. EN lives at the root,
 * so its prefix is ''. Keys mirror what detectLangFromURL() returns.
 */
const LOCALE_PATH_PREFIX: Record<string, string> = {
  en: '', fi: '/fi', de: '/de', ja: '/ja', es: '/es',
  'pt-BR': '/br', 'zh-CN': '/cn', ko: '/kr',
  fr: '/fr', it: '/it', nl: '/nl', sv: '/sv',
};

// ─── LOCALE-HREF ALKU (scripts/rollout_kielietuliite.mjs lukee tämän lohkon) ────────────────────
/** Polun ensimmäisenä segmenttinä esiintyvät kielietuliitteet. */
const LOCALE_SEGMENTS = new Set(
  Object.values(LOCALE_PATH_PREFIX).filter(Boolean).map((p) => p.slice(1)),
);

/**
 * Verkoston omat verkkotunnukset — sama joukko josta buildSiteGroups rakentaa
 * ekosysteemiruudukon, plus hubi. Jokainen tarjoaa kaikki 12 kieltä samoilla
 * etuliitteillä: mitattu 25.9.2026, 308/308 lokaalietusivua vastasi 200,
 * oikealla `<html lang>`illa ja omalla kanonisellaan.
 *
 * 🔴 `app.laplandvibes.com` EI ole listalla, vaikka sillä on 12 kieltä rekisterissä.
 * Samassa mittauksessa sen `/fi/ /de/ …` vastasivat 200 — mutta sisältönä oli
 * SPA-varareitin ENGLANNINKIELINEN etusivu (`lang="en"`, kanoninen `/`). Sovellukseen
 * ei siis ole kielipolkuja, ja linkin lokalisointi olisi vienyt lukijan osoitteeseen
 * joka ei ole olemassa sivuna. Sama koskee kumppanien ja yrityspaketit.fi:n osoitteita.
 */
const NETWORK_HOSTS = new Set([
  'laplandvibes.com', 'laplandstays.com', 'laplandluxuryvillas.com',
  'stayinlapland.com', 'laplandkids.com', 'laplandfood.com', 'laplanddining.com',
  'laplandbars.com', 'laplandactivities.fi', 'laplandhuskysafaris.com',
  'laplandskiresorts.com', 'laplandsnowmobile.com', 'laplandwellness.com', 'laplandnightlife.com',
  'laplandnature.com', 'laplandvisit.com', 'laplandchristmas.com', 'laplandweddings.fi',
  'laplandgifts.com', 'laplandstore.fi', 'lapland.blog', 'laplanddeals.com',
  'laplandtransport.com', 'laplandcarrental.com', 'laplandflights.fi', 'laplandwork.com',
]);

/** Polun etuliite on jo jonkin kielen — älä koske. */
function hasLocaleSegment(pathname: string): boolean {
  return LOCALE_SEGMENTS.has((pathname.split('/')[1] ?? '').toLowerCase());
}

/** `/jobs/` + `/ja` → `/ja/jobs/`, `/` + `/ja` → `/ja/`. Kysely ja ankkuri säilyvät. */
function prefixPath(pathAndRest: string, prefix: string): string {
  const osat = pathAndRest.match(/^([^?#]*)([?#].*)?$/);
  const polku = osat?.[1] || '/';
  const loppu = osat?.[2] ?? '';
  if (hasLocaleSegment(polku)) return pathAndRest;
  return `${prefix}${polku === '/' ? '/' : polku}${loppu}`;
}

/**
 * Pitää alatunnisteen linkin LUKIJAN KIELESSÄ.
 *
 * 🔴🔴 Mitattu 25.9.2026 renderöidystä DOMista, 28 sivustoa × 12 kieltä × 2 sivua:
 * tämän alatunnisteen linkeistä **2 022** vei lokaalisivulta englantiin ja lisäksi
 * **17 545** ekosysteemiruudukon sisarsivustolinkkiä laskeutui englanninkieliselle
 * etusivulle. Esimerkki vikailmoituksesta: `laplandwork.com/ja/privacy/` → pilleri
 * "求人を探す" → `/jobs/`. Linkin MUOTO oli moitteeton (kauttaviiva paikallaan,
 * Cloudflare 200), joten `gate:kauttaviivat` oli vihreä koko ajan — vika oli kielessä.
 *
 * Idempotentti: valmiiksi etuliitteellinen polku palautuu tavulleen ennallaan, joten
 * ne 20 sivustoa jotka jo antavat lokalisoidut `pillarLinks`it eivät muutu lainkaan.
 * Oletuskielellä (en, etuliite '') funktio on identiteetti.
 */
function localeHref(href: string | undefined, prefix: string): string {
  const s = String(href ?? '');
  if (!prefix || !s || s.startsWith('#')) return s;
  if (/^[a-z][a-z0-9+.-]*:/i.test(s) && !/^https?:\/\//i.test(s)) return s; // mailto:, tel:, …
  if (/^https?:\/\//i.test(s)) {
    let u: URL;
    try { u = new URL(s); } catch { return s; }
    if (!NETWORK_HOSTS.has(u.hostname.replace(/^www\./, ''))) return s;
    if (hasLocaleSegment(u.pathname)) return s;
    u.pathname = `${prefix}${u.pathname === '/' ? '/' : u.pathname}`;
    return u.toString();
  }
  if (!s.startsWith('/')) return s; // suhteellinen polku: kohde riippuu sivusta, ei koskettu
  return prefixPath(s, prefix);
}
// ─── LOCALE-HREF LOPPU ─────────────────────────────────────────────────────────────────────────

// ─── Built-in 11-lang FULL footer dicts ────────────────────────────────────
// Localized defaults for groups / kicker / about / partner / press / affiliate /
// legal so every spoke site gets a native footer on /fi /de /ja /es /br /cn /
// kr /fr /it /nl without each site shipping its own footer dict.
// Sites can still override per-key via the `dict` prop.
const BUILT_IN_FULL_DICT: Record<string, Partial<typeof DEFAULT_DICT>> = {
  en: {}, // EN already covered by DEFAULT_DICT
  fi: {
    copyright: '{{year}} #LaplandVibes, osa #LaplandVibes-verkostoa',
    tagline: 'Suomen Lapin matkaopas, revontulista keskiyön aurinkoon.',
    getApp: 'Lataa sovellus',
    networkBadge: 'Suomen Lapin verkosto',
    websiteBy: 'Sivuston toteutus: Yrityspaketit.fi',
    groups: { stay: 'Majoitus', eatDrink: 'Syö ja juo', do: 'Tekemistä', explore: 'Tutustu', essentials: 'Käytännön asiat' },
    travelGuideKicker: 'Lapin matkaopas',
    pillars: { northernLights: 'Revontulet', huskySafaris: 'Huskysafarit', skiResorts: 'Hiihtokeskukset', whereToStay: 'Majoitus', thingsToDo: 'Tekemistä', natureParks: 'Luonto & puistot', destinations: 'Kohteet', categories: 'Kategoriat', snowmobileTours: 'Moottorikelkkasafarit', hotels: 'Hotellit', activities: 'Aktiviteetit', flights: 'Lennot', cars: 'Autot', packages: 'Matkapaketit', summer: 'Kesä', findJobs: 'Etsi töitä', seasonalWork: 'Sesonkityö', employers: 'Työnantajat', movingToFinland: 'Muutto Suomeen', workingConditions: 'Työehdot', livingInLapland: 'Elämä Lapissa' },
    about: { eyebrow: 'Tietoa LaplandVibes-verkostosta', body: 'Suomen Lapin matkaopas, revontulista keskiyön aurinkoon. Käsin valittuja kohteita, paikallista tietoa ja avoimet lähteet Lapin-matkasi suunnitteluun.', badge: 'Itsenäisesti ylläpidetty · lähteet näkyvillä' },
    spottedError: { title: 'Huomasitko virheen?', body: 'Näetkö jotain, joka pitäisi korjata? Kerro meille, korjaamme heti.', cta: 'Ilmoita virheestä →' },
    partner: { title: 'Tee yhteistyötä kanssamme', body: 'Mainosta tai tee yhteistyötä yli 25 Lappi-sivuston verkostossa.', cta: 'Ota yhteyttä →' },
    press: { title: 'Lehdistö & media', body: 'Toimitukselliset yhteistyöt ja mediapaketit.', cta: 'Lehdistökyselyt →' },
    affiliate: 'Tämä sivusto sisältää kumppanilinkkejä. Jos varaat niiden kautta, LaplandVibes voi saada palkkion, eikä sinulle tule lisäkuluja.',
    legal: { privacy: 'Tietosuojaseloste', cookie: 'Evästekäytäntö', terms: 'Käyttöehdot', contact: 'Yhteystiedot' },
  },
  de: {
    copyright: '{{year}} #LaplandVibes, Teil des #LaplandVibes-Netzwerks',
    tagline: 'Der Reiseführer für Finnisch-Lappland, von den Polarlichtern bis zur Mitternachtssonne.',
    getApp: 'App holen',
    networkBadge: 'Netzwerk Finnisch-Lappland',
    websiteBy: 'Website von Yrityspaketit.fi',
    groups: { stay: 'Unterkunft', eatDrink: 'Essen & Trinken', do: 'Aktivitäten', explore: 'Entdecken', essentials: 'Praktisches' },
    travelGuideKicker: 'Lappland-Reiseführer',
    pillars: { northernLights: 'Nordlichter', huskySafaris: 'Husky-Safaris', skiResorts: 'Skigebiete', whereToStay: 'Unterkünfte', thingsToDo: 'Aktivitäten', natureParks: 'Natur & Parks', destinations: 'Reiseziele', categories: 'Kategorien', snowmobileTours: 'Schneemobiltouren', hotels: 'Hotels', activities: 'Aktivitäten', flights: 'Flüge', cars: 'Mietwagen', packages: 'Reisepakete', summer: 'Sommer', findJobs: 'Stellen finden', seasonalWork: 'Saisonarbeit', employers: 'Arbeitgeber', movingToFinland: 'Umzug nach Finnland', workingConditions: 'Arbeitsbedingungen', livingInLapland: 'Leben in Lappland' },
    about: { eyebrow: 'Über LaplandVibes', body: 'Der Reiseführer für Finnisch-Lappland, von den Polarlichtern bis zur Mitternachtssonne. Handverlesene Erlebnisse, lokales Wissen und Quellen für Ihre Arktis-Reise.', badge: 'Unabhängig betrieben · Quellen sichtbar' },
    spottedError: { title: 'Einen Fehler entdeckt?', body: 'Muss etwas korrigiert werden? Schreiben Sie uns, wir korrigieren es sofort.', cta: 'Fehler melden →' },
    partner: { title: 'Mit uns kooperieren', body: 'Werben oder kooperieren Sie in einem Netzwerk mit über 25 Lappland-Websites.', cta: 'Kontakt aufnehmen →' },
    press: { title: 'Presse & Medien', body: 'Redaktionelle Kooperationen und Pressekits.', cta: 'Presseanfragen →' },
    affiliate: 'Diese Website enthält Partner-Links. Wenn Sie über diese Links buchen, kann LaplandVibes eine Provision ohne Mehrkosten für Sie erhalten.',
    legal: { privacy: 'Datenschutz', cookie: 'Cookie-Richtlinie', terms: 'Nutzungsbedingungen', contact: 'Kontakt' },
  },
  ja: {
    copyright: '{{year}} #LaplandVibes、#LaplandVibes ネットワークの一員',
    tagline: 'フィンランド・ラップランドの旅行ガイド。オーロラから白夜まで。',
    getApp: 'アプリを入手',
    networkBadge: 'フィンランド・ラップランド・ネットワーク',
    websiteBy: 'サイト制作：Yrityspaketit.fi',
    groups: { stay: '宿泊', eatDrink: '食事 & ドリンク', do: '遊ぶ', explore: '探検', essentials: '基本情報' },
    travelGuideKicker: 'ラップランド旅行ガイド',
    pillars: { northernLights: 'オーロラ', huskySafaris: 'ハスキーサファリ', skiResorts: 'スキー場', whereToStay: '宿泊', thingsToDo: 'アクティビティ', natureParks: '自然と公園', destinations: '目的地', categories: 'カテゴリー', snowmobileTours: 'スノーモービルツアー', hotels: 'ホテル', activities: 'アクティビティ', flights: 'フライト', cars: 'レンタカー', packages: 'パッケージ', summer: '夏', findJobs: '求人を探す', seasonalWork: '季節雇用', employers: '雇用主向け', movingToFinland: 'フィンランドへの移住', workingConditions: '労働条件', livingInLapland: 'ラップランドでの暮らし' },
    about: { eyebrow: 'LaplandVibesについて', body: 'オーロラから白夜まで、フィンランド・ラップランドの旅行ガイド。厳選した体験と現地の知恵、出典を明記した情報で、北極圏の旅の計画を支えます。', badge: '独立運営 · 出典明記' },
    spottedError: { title: '間違いを見つけましたか？', body: '修正が必要な箇所がありましたら教えてください。すぐに修正します。', cta: '報告する →' },
    partner: { title: '提携のご相談', body: '25以上のラップランドサイトで広告・コラボレーション。', cta: 'お問い合わせ →' },
    press: { title: 'プレス・メディア', body: '編集パートナーシップとプレスキット。', cta: 'プレスお問い合わせ →' },
    affiliate: 'このサイトにはアフィリエイトリンクが含まれます。これらのリンクを通じて予約された場合、お客様の追加負担なしで、LaplandVibesに手数料が支払われることがあります。',
    legal: { privacy: 'プライバシーポリシー', cookie: 'クッキーポリシー', terms: '利用規約', contact: 'お問い合わせ' },
  },
  es: {
    copyright: '{{year}} #LaplandVibes, parte de la red #LaplandVibes',
    tagline: 'La guía de viajes de la Laponia finlandesa, desde las auroras boreales hasta el sol de medianoche.',
    getApp: 'Descargar la app',
    networkBadge: 'Red de la Laponia finlandesa',
    websiteBy: 'Sitio web creado por Yrityspaketit.fi',
    groups: { stay: 'Alojarse', eatDrink: 'Comer y beber', do: 'Hacer', explore: 'Explorar', essentials: 'Imprescindibles' },
    travelGuideKicker: 'Guía de viaje de Laponia',
    pillars: { northernLights: 'Auroras boreales', huskySafaris: 'Safaris con huskies', skiResorts: 'Estaciones de esquí', whereToStay: 'Alojamiento', thingsToDo: 'Qué hacer', natureParks: 'Naturaleza y parques', destinations: 'Destinos', categories: 'Categorías', snowmobileTours: 'Tours en moto de nieve', hotels: 'Hoteles', activities: 'Actividades', flights: 'Vuelos', cars: 'Coches', packages: 'Paquetes', summer: 'Verano', findJobs: 'Buscar empleo', seasonalWork: 'Trabajo de temporada', employers: 'Empleadores', movingToFinland: 'Mudarse a Finlandia', workingConditions: 'Condiciones laborales', livingInLapland: 'Vivir en Laponia' },
    about: { eyebrow: 'Sobre LaplandVibes', body: 'La guía de viajes de la Laponia finlandesa, desde las auroras boreales hasta el sol de medianoche. Experiencias seleccionadas, consejos locales y fuentes citadas para planear su aventura ártica.', badge: 'Mantenido de forma independiente · fuentes citadas' },
    spottedError: { title: '¿Ha visto un error?', body: '¿Algo que arreglar? Díganoslo y lo corregiremos enseguida.', cta: 'Avisar de un error →' },
    partner: { title: 'Colabore con nosotros', body: 'Publicidad o colaboración en más de 25 sitios sobre Laponia.', cta: 'Contactar →' },
    press: { title: 'Prensa y medios', body: 'Colaboraciones editoriales y kits de prensa.', cta: 'Consultas de prensa →' },
    affiliate: 'Este sitio contiene enlaces de afiliación. Si reserva a través de estos enlaces, LaplandVibes puede recibir una comisión sin coste adicional para usted.',
    legal: { privacy: 'Política de privacidad', cookie: 'Política de cookies', terms: 'Condiciones de uso', contact: 'Contacto' },
  },
  'pt-BR': {
    copyright: '{{year}} #LaplandVibes, parte da rede #LaplandVibes',
    tagline: 'O guia da Lapônia finlandesa, das auroras boreais ao sol da meia-noite.',
    getApp: 'Baixar o app',
    networkBadge: 'Rede da Lapônia finlandesa',
    websiteBy: 'Site criado por Yrityspaketit.fi',
    groups: { stay: 'Onde ficar', eatDrink: 'Comer e beber', do: 'O que fazer', explore: 'Explorar', essentials: 'Essenciais' },
    travelGuideKicker: 'Guia de viagem da Lapônia',
    pillars: { northernLights: 'Auroras boreais', huskySafaris: 'Safáris de husky', skiResorts: 'Estações de esqui', whereToStay: 'Onde ficar', thingsToDo: 'O que fazer', natureParks: 'Natureza e parques', destinations: 'Destinos', categories: 'Categorias', snowmobileTours: 'Passeios de moto de neve', hotels: 'Hotéis', activities: 'Atividades', flights: 'Voos', cars: 'Carros', packages: 'Pacotes', summer: 'Verão', findJobs: 'Buscar vagas', seasonalWork: 'Trabalho sazonal', employers: 'Empregadores', movingToFinland: 'Mudar-se para a Finlândia', workingConditions: 'Condições de trabalho', livingInLapland: 'Viver na Lapônia' },
    about: { eyebrow: 'Sobre o LaplandVibes', body: 'O guia da Lapônia finlandesa, das auroras boreais ao sol da meia-noite. Experiências selecionadas, dicas locais e fontes citadas para planejar sua viagem ao Ártico.', badge: 'Mantido de forma independente · fontes à vista' },
    spottedError: { title: 'Encontrou um erro?', body: 'Viu algo que precisa de correção? Avise e corrigimos imediatamente.', cta: 'Relatar um erro →' },
    partner: { title: 'Faça parceria conosco', body: 'Anuncie ou colabore em mais de 25 sites da Lapônia.', cta: 'Entre em contato →' },
    press: { title: 'Imprensa e mídia', body: 'Parcerias editoriais e kits de imprensa.', cta: 'Consultas de imprensa →' },
    affiliate: 'Este site contém links de afiliados. Se você fizer uma reserva por meio destes links, o LaplandVibes pode receber comissão sem custo adicional para você.',
    legal: { privacy: 'Política de privacidade', cookie: 'Política de cookies', terms: 'Termos de serviço', contact: 'Contato' },
  },
  'zh-CN': {
    copyright: '{{year}} #LaplandVibes，#LaplandVibes 网络成员',
    tagline: '芬兰拉普兰旅游指南，从北极光到午夜太阳。',
    getApp: '获取应用',
    networkBadge: '芬兰拉普兰站点网络',
    websiteBy: '网站制作：Yrityspaketit.fi',
    groups: { stay: '住宿', eatDrink: '美食与饮品', do: '游玩', explore: '探索', essentials: '实用信息' },
    travelGuideKicker: '拉普兰旅游指南',
    pillars: { northernLights: '北极光', huskySafaris: '哈士奇雪橇', skiResorts: '滑雪场', whereToStay: '住宿', thingsToDo: '玩乐', natureParks: '自然与公园', destinations: '目的地', categories: '分类', snowmobileTours: '雪地摩托之旅', hotels: '酒店', activities: '活动', flights: '航班', cars: '租车', packages: '套餐', summer: '夏季', findJobs: '查找工作', seasonalWork: '季节性工作', employers: '雇主', movingToFinland: '移居芬兰', workingConditions: '工作条件', livingInLapland: '拉普兰生活' },
    about: { eyebrow: '关于 LaplandVibes', body: '芬兰拉普兰旅游指南，从北极光到午夜太阳。精选体验、本地信息与注明来源的内容，助您规划北极之旅。', badge: '独立运营 · 来源公开' },
    spottedError: { title: '发现错误了吗？', body: '有需要修正的地方吗？告诉我们，我们会立即更正。', cta: '报告错误 →' },
    partner: { title: '与我们合作', body: '在 25+ 个拉普兰网站上投放广告或开展合作。', cta: '联系我们 →' },
    press: { title: '媒体与新闻', body: '编辑合作与媒体资源包。', cta: '媒体咨询 →' },
    affiliate: '本网站包含联盟链接。如果您通过这些链接预订，LaplandVibes 可获得佣金，您无需支付额外费用。',
    legal: { privacy: '隐私政策', cookie: 'Cookie 政策', terms: '使用条款', contact: '联系方式' },
  },
  ko: {
    copyright: '{{year}} #LaplandVibes, #LaplandVibes 네트워크의 일부',
    tagline: '핀란드 라플란드 여행 가이드, 오로라부터 백야까지.',
    getApp: '앱 받기',
    networkBadge: '핀란드 라플란드 네트워크',
    websiteBy: '웹사이트 제작: Yrityspaketit.fi',
    groups: { stay: '숙박', eatDrink: '음식과 음료', do: '체험', explore: '탐험', essentials: '필수 정보' },
    travelGuideKicker: '라플란드 여행 가이드',
    pillars: { northernLights: '오로라', huskySafaris: '허스키 사파리', skiResorts: '스키장', whereToStay: '숙소', thingsToDo: '즐길 거리', natureParks: '자연과 공원', destinations: '목적지', categories: '카테고리', snowmobileTours: '스노모빌 투어', hotels: '호텔', activities: '액티비티', flights: '항공', cars: '렌터카', packages: '패키지', summer: '여름', findJobs: '일자리 찾기', seasonalWork: '시즌 일자리', employers: '고용주', movingToFinland: '핀란드 이주', workingConditions: '근로 조건', livingInLapland: '라플란드 생활' },
    about: { eyebrow: 'LaplandVibes 소개', body: '오로라부터 백야까지, 핀란드 라플란드 여행 가이드. 엄선한 경험과 현지의 조언, 출처를 밝힌 정보로 북극 여행 계획을 돕습니다.', badge: '독립 운영 · 출처 명시' },
    spottedError: { title: '오류를 발견하셨나요?', body: '수정이 필요한 부분이 있나요? 알려주시면 즉시 수정하겠습니다.', cta: '오류 신고 →' },
    partner: { title: '저희와 협력하세요', body: '25개 이상의 라플란드 사이트에서 광고 또는 협업.', cta: '문의하기 →' },
    press: { title: '언론·미디어', body: '편집 제휴 및 보도 자료.', cta: '언론 문의 →' },
    affiliate: '이 사이트에는 제휴 링크가 포함되어 있습니다. 이러한 링크를 통해 예약하시면 귀하에게 추가 비용이 발생하지 않으며, LaplandVibes가 수수료를 받습니다.',
    legal: { privacy: '개인정보 처리방침', cookie: '쿠키 정책', terms: '이용 약관', contact: '연락처' },
  },
  fr: {
    copyright: '{{year}} #LaplandVibes, partie du réseau #LaplandVibes',
    tagline: 'Le guide de voyage de la Laponie finlandaise, des aurores boréales au soleil de minuit.',
    getApp: "Obtenir l'app",
    networkBadge: 'Réseau Laponie finlandaise',
    websiteBy: 'Site réalisé par Yrityspaketit.fi',
    groups: { stay: 'Se loger', eatDrink: 'Manger et boire', do: 'Que faire', explore: 'Explorer', essentials: 'Essentiels' },
    travelGuideKicker: 'Guide de voyage Laponie',
    pillars: { northernLights: 'Aurores boréales', huskySafaris: 'Safaris en traîneau à chiens', skiResorts: 'Stations de ski', whereToStay: 'Hébergement', thingsToDo: 'Activités', natureParks: 'Nature et parcs', destinations: 'Destinations', categories: 'Catégories', snowmobileTours: 'Excursions en motoneige', hotels: 'Hôtels', activities: 'Activités', flights: 'Vols', cars: 'Location de voitures', packages: 'Forfaits', summer: 'Été', findJobs: 'Trouver un emploi', seasonalWork: 'Travail saisonnier', employers: 'Employeurs', movingToFinland: 'S\'installer en Finlande', workingConditions: 'Conditions de travail', livingInLapland: 'Vivre en Laponie' },
    about: { eyebrow: 'À propos de LaplandVibes', body: 'Le guide de voyage de la Laponie finlandaise, des aurores boréales au soleil de minuit. Expériences sélectionnées, conseils locaux et sources ouvertes pour préparer votre voyage en Arctique.', badge: 'Géré indépendamment · sources citées' },
    spottedError: { title: 'Repéré une erreur ?', body: 'Quelque chose à corriger ? Dites-le-nous et nous corrigeons immédiatement.', cta: 'Signaler une erreur →' },
    partner: { title: 'Devenir partenaire', body: 'Publicité ou collaboration sur plus de 25 sites consacrés à la Laponie.', cta: 'Nous contacter →' },
    press: { title: 'Presse & médias', body: 'Partenariats éditoriaux et kits de presse.', cta: 'Demandes presse →' },
    affiliate: 'Ce site contient des liens d\'affiliation. Si vous réservez via ces liens, LaplandVibes peut recevoir une commission sans coût supplémentaire pour vous.',
    legal: { privacy: 'Politique de confidentialité', cookie: 'Politique des cookies', terms: 'Conditions d\'utilisation', contact: 'Contact' },
  },
  it: {
    copyright: '{{year}} #LaplandVibes, parte della rete #LaplandVibes',
    tagline: 'La guida di viaggio della Lapponia finlandese, dalle aurore boreali al sole di mezzanotte.',
    getApp: "Scarica l'app",
    networkBadge: 'Rete della Lapponia finlandese',
    websiteBy: 'Sito realizzato da Yrityspaketit.fi',
    groups: { stay: 'Dormire', eatDrink: 'Mangiare e bere', do: 'Cosa fare', explore: 'Esplorare', essentials: 'Informazioni utili' },
    travelGuideKicker: 'Guida di viaggio Lapponia',
    pillars: { northernLights: 'Aurora boreale', huskySafaris: 'Safari con husky', skiResorts: 'Stazioni sciistiche', whereToStay: 'Alloggi', thingsToDo: 'Cose da fare', natureParks: 'Natura e parchi', destinations: 'Destinazioni', categories: 'Categorie', snowmobileTours: 'Tour in motoslitta', hotels: 'Hotel', activities: 'Attività', flights: 'Voli', cars: 'Autonoleggio', packages: 'Pacchetti', summer: 'Estate', findJobs: 'Trova lavoro', seasonalWork: 'Lavoro stagionale', employers: 'Datori di lavoro', movingToFinland: 'Trasferirsi in Finlandia', workingConditions: 'Condizioni di lavoro', livingInLapland: 'Vivere in Lapponia' },
    about: { eyebrow: 'Informazioni su LaplandVibes', body: 'La guida alla Lapponia finlandese, dalle aurore boreali al sole di mezzanotte. Esperienze selezionate, consigli locali e fonti citate per pianificare il Suo viaggio nell\'Artico.', badge: 'Gestita in modo indipendente · fonti citate' },
    spottedError: { title: 'Notato un errore?', body: 'C\'è qualcosa da correggere? Ce lo dica e correggeremo subito.', cta: 'Segnali un errore →' },
    partner: { title: 'Collabori con noi', body: 'Pubblicità o collaborazione su oltre 25 siti dedicati alla Lapponia.', cta: 'Ci contatti →' },
    press: { title: 'Stampa e media', body: 'Collaborazioni editoriali e kit stampa.', cta: 'Richieste stampa →' },
    affiliate: 'Questo sito contiene link di affiliazione. Se Lei prenota tramite questi link, LaplandVibes può ricevere una commissione senza alcun costo aggiuntivo per Lei.',
    legal: { privacy: 'Informativa sulla privacy', cookie: 'Informativa sui cookie', terms: 'Termini di servizio', contact: 'Contatti' },
  },
  nl: {
    copyright: '{{year}} #LaplandVibes, onderdeel van het #LaplandVibes-netwerk',
    tagline: 'De reisgids voor Fins Lapland, van het noorderlicht tot de middernachtzon.',
    getApp: 'Download de app',
    networkBadge: 'Netwerk Fins Lapland',
    websiteBy: 'Website door Yrityspaketit.fi',
    groups: { stay: 'Overnachten', eatDrink: 'Eten en drinken', do: 'Doen', explore: 'Verkennen', essentials: 'Praktisch' },
    travelGuideKicker: 'Lapland-reisgids',
    pillars: { northernLights: 'Noorderlicht', huskySafaris: "Huskysafari's", skiResorts: 'Skigebieden', whereToStay: 'Overnachten', thingsToDo: 'Activiteiten', natureParks: 'Natuur en parken', destinations: 'Bestemmingen', categories: 'Categorieën', snowmobileTours: 'Sneeuwscootertochten', hotels: 'Hotels', activities: 'Activiteiten', flights: 'Vluchten', cars: 'Autoverhuur', packages: 'Pakketten', summer: 'Zomer', findJobs: 'Vacatures', seasonalWork: 'Seizoenswerk', employers: 'Werkgevers', movingToFinland: 'Verhuizen naar Finland', workingConditions: 'Arbeidsvoorwaarden', livingInLapland: 'Wonen in Lapland' },
    about: { eyebrow: 'Over LaplandVibes', body: 'De reisgids voor Fins Lapland, van het noorderlicht tot de middernachtzon. Geselecteerde ervaringen, lokale tips en duidelijke bronnen om uw arctische reis te plannen.', badge: 'Onafhankelijk beheerd · bronnen zichtbaar' },
    spottedError: { title: 'Een fout gezien?', body: 'Iets dat aangepast moet worden? Laat het ons weten en we corrigeren het meteen.', cta: 'Fout melden →' },
    partner: { title: 'Word partner', body: 'Adverteer of werk samen op meer dan 25 Lapland-sites.', cta: 'Neem contact op →' },
    press: { title: 'Pers & media', body: 'Redactionele partnerschappen en perskits.', cta: 'Persaanvragen →' },
    affiliate: 'Deze site bevat affiliatelinks. Als u via deze links boekt, kan LaplandVibes een commissie ontvangen zonder extra kosten voor u.',
    legal: { privacy: 'Privacybeleid', cookie: 'Cookiebeleid', terms: 'Gebruiksvoorwaarden', contact: 'Contact' },
  },
  sv: {
    copyright: '{{year}} #LaplandVibes, en del av #LaplandVibes-nätverket',
    tagline: 'Reseguiden till finska Lappland, från norrsken till midnattssol.',
    getApp: 'Hämta appen',
    networkBadge: 'Nätverket för finska Lappland',
    websiteBy: 'Webbplats av Yrityspaketit.fi',
    groups: { stay: 'Boende', eatDrink: 'Mat & dryck', do: 'Göra', explore: 'Utforska', essentials: 'Praktiskt' },
    travelGuideKicker: 'Lapplands reseguide',
    pillars: { northernLights: 'Norrsken', huskySafaris: 'Huskysafarier', skiResorts: 'Skidorter', whereToStay: 'Boende', thingsToDo: 'Att göra', natureParks: 'Natur och parker', destinations: 'Resmål', categories: 'Kategorier', snowmobileTours: 'Snöskotersafarier', hotels: 'Hotell', activities: 'Aktiviteter', flights: 'Flyg', cars: 'Bilar', packages: 'Paket', summer: 'Sommar', findJobs: 'Hitta jobb', seasonalWork: 'Säsongsarbete', employers: 'Arbetsgivare', movingToFinland: 'Flytta till Finland', workingConditions: 'Arbetsvillkor', livingInLapland: 'Bo i Lappland' },
    about: { eyebrow: 'Om LaplandVibes', body: 'Reseguiden till finska Lappland, från norrsken till midnattssol. Handplockade upplevelser, lokal kunskap och tydliga källor för att planera din arktiska resa.', badge: 'Oberoende drivet · källor redovisade' },
    spottedError: { title: 'Hittade du ett fel?', body: 'Ser du något som behöver rättas till? Berätta för oss, så korrigerar vi det direkt.', cta: 'Rapportera ett fel →' },
    partner: { title: 'Bli partner med oss', body: 'Annonsera eller samarbeta med oss på fler än 25 Lapplandssajter.', cta: 'Kontakta oss →' },
    press: { title: 'Press & media', body: 'Redaktionella samarbeten och pressmaterial.', cta: 'Presskontakt →' },
    affiliate: 'Denna webbplats innehåller affiliatelänkar. Om du bokar via dessa länkar kan LaplandVibes få en provision utan extra kostnad för dig.',
    legal: { privacy: 'Integritetspolicy', cookie: 'Cookiepolicy', terms: 'Användarvillkor', contact: 'Kontakt' },
  },
};

function mergeDict(d?: FooterDict): typeof DEFAULT_DICT {
  // Always seed siteLabels from URL-detected lang so /kr /fr /it /nl etc.
  // get localized niche labels even when the spoke site passes no dict.
  const urlLang = detectLangFromURL();
  const autoLabels = {
    ...(BUILT_IN_SITE_LABELS[urlLang] ?? BUILT_IN_SITE_LABELS.en),
    ...(EXT_SITE_LABELS[urlLang] ?? EXT_SITE_LABELS.en),
  };
  const langDefaults = BUILT_IN_FULL_DICT[urlLang] ?? {};
  if (!d) {
    return {
      ...DEFAULT_DICT,
      ...langDefaults,
      groups: { ...DEFAULT_DICT.groups, ...langDefaults.groups },
      about: { ...DEFAULT_DICT.about, ...langDefaults.about },
      spottedError: { ...DEFAULT_DICT.spottedError, ...langDefaults.spottedError },
      partner: { ...DEFAULT_DICT.partner, ...langDefaults.partner },
      press: { ...DEFAULT_DICT.press, ...langDefaults.press },
      legal: { ...DEFAULT_DICT.legal, ...langDefaults.legal },
      pillars: { ...DEFAULT_DICT.pillars, ...langDefaults.pillars },
      siteLabels: { ...DEFAULT_DICT.siteLabels, ...autoLabels },
    } as typeof DEFAULT_DICT;
  }
  return {
    networkBadge: d.networkBadge ?? langDefaults.networkBadge ?? DEFAULT_DICT.networkBadge,
    tagline: d.tagline ?? langDefaults.tagline ?? DEFAULT_DICT.tagline,
    getApp: d.getApp ?? langDefaults.getApp ?? DEFAULT_DICT.getApp,
    groups: {
      stay: d.groups?.stay ?? langDefaults.groups?.stay ?? DEFAULT_DICT.groups.stay,
      eatDrink: d.groups?.eatDrink ?? langDefaults.groups?.eatDrink ?? DEFAULT_DICT.groups.eatDrink,
      do: d.groups?.do ?? langDefaults.groups?.do ?? DEFAULT_DICT.groups.do,
      explore: d.groups?.explore ?? langDefaults.groups?.explore ?? DEFAULT_DICT.groups.explore,
      essentials: d.groups?.essentials ?? langDefaults.groups?.essentials ?? DEFAULT_DICT.groups.essentials,
    },
    travelGuideKicker: d.travelGuideKicker ?? langDefaults.travelGuideKicker ?? DEFAULT_DICT.travelGuideKicker,
    pillars: { ...DEFAULT_DICT.pillars, ...langDefaults.pillars, ...d.pillars },
    about: {
      eyebrow: d.about?.eyebrow ?? langDefaults.about?.eyebrow ?? DEFAULT_DICT.about.eyebrow,
      body: d.about?.body ?? langDefaults.about?.body ?? DEFAULT_DICT.about.body,
      badge: d.about?.badge ?? langDefaults.about?.badge ?? DEFAULT_DICT.about.badge,
    },
    spottedError: {
      title: d.spottedError?.title ?? langDefaults.spottedError?.title ?? DEFAULT_DICT.spottedError.title,
      body: d.spottedError?.body ?? langDefaults.spottedError?.body ?? DEFAULT_DICT.spottedError.body,
      cta: d.spottedError?.cta ?? langDefaults.spottedError?.cta ?? DEFAULT_DICT.spottedError.cta,
    },
    partner: {
      title: d.partner?.title ?? langDefaults.partner?.title ?? DEFAULT_DICT.partner.title,
      body: d.partner?.body ?? langDefaults.partner?.body ?? DEFAULT_DICT.partner.body,
      cta: d.partner?.cta ?? langDefaults.partner?.cta ?? DEFAULT_DICT.partner.cta,
    },
    press: {
      title: d.press?.title ?? langDefaults.press?.title ?? DEFAULT_DICT.press.title,
      body: d.press?.body ?? langDefaults.press?.body ?? DEFAULT_DICT.press.body,
      cta: d.press?.cta ?? langDefaults.press?.cta ?? DEFAULT_DICT.press.cta,
    },
    affiliate: d.affiliate ?? langDefaults.affiliate ?? DEFAULT_DICT.affiliate,
    copyright: d.copyright ?? langDefaults.copyright ?? DEFAULT_DICT.copyright,
    websiteBy: d.websiteBy ?? langDefaults.websiteBy ?? DEFAULT_DICT.websiteBy,
    legal: {
      privacy: d.legal?.privacy ?? langDefaults.legal?.privacy ?? DEFAULT_DICT.legal.privacy,
      cookie: d.legal?.cookie ?? langDefaults.legal?.cookie ?? DEFAULT_DICT.legal.cookie,
      terms: d.legal?.terms ?? langDefaults.legal?.terms ?? DEFAULT_DICT.legal.terms,
      contact: d.legal?.contact ?? langDefaults.legal?.contact ?? DEFAULT_DICT.legal.contact,
    },
    siteLabels: {
      hotelDeals: d.siteLabels?.hotelDeals ?? autoLabels.hotelDeals,
      staysCabins: d.siteLabels?.staysCabins ?? autoLabels.staysCabins,
      whereToStay: d.siteLabels?.whereToStay ?? autoLabels.whereToStay,
      familyFriendly: d.siteLabels?.familyFriendly ?? autoLabels.familyFriendly,
      localFood: d.siteLabels?.localFood ?? autoLabels.localFood,
      fineDining: d.siteLabels?.fineDining ?? autoLabels.fineDining,
      barsPubs: d.siteLabels?.barsPubs ?? autoLabels.barsPubs,
      activities: d.siteLabels?.activities ?? autoLabels.activities,
      huskySafaris: d.siteLabels?.huskySafaris ?? autoLabels.huskySafaris,
      skiResorts: d.siteLabels?.skiResorts ?? autoLabels.skiResorts,
      snowmobileTours: d.siteLabels?.snowmobileTours ?? autoLabels.snowmobileTours,
      spaWellness: d.siteLabels?.spaWellness ?? autoLabels.spaWellness,
      nightlife: d.siteLabels?.nightlife ?? autoLabels.nightlife,
      natureParks: d.siteLabels?.natureParks ?? autoLabels.natureParks,
      travelGuide: d.siteLabels?.travelGuide ?? autoLabels.travelGuide,
      christmas: d.siteLabels?.christmas ?? autoLabels.christmas,
      giftsSouvenirs: d.siteLabels?.giftsSouvenirs ?? autoLabels.giftsSouvenirs,
      travelBlog: d.siteLabels?.travelBlog ?? autoLabels.travelBlog,
      dealsOffers: d.siteLabels?.dealsOffers ?? autoLabels.dealsOffers,
      transport: d.siteLabels?.transport ?? autoLabels.transport,
      carRental: d.siteLabels?.carRental ?? autoLabels.carRental,
      workInLapland: d.siteLabels?.workInLapland ?? autoLabels.workInLapland,
      luxuryVillas: d.siteLabels?.luxuryVillas ?? autoLabels.luxuryVillas,
      tours: d.siteLabels?.tours ?? autoLabels.tours,
      weddings: d.siteLabels?.weddings ?? autoLabels.weddings,
      store: d.siteLabels?.store ?? autoLabels.store,
      flights: d.siteLabels?.flights ?? autoLabels.flights,
    },
  };
}

// Default pillar links point to the hub's TOPIC GUIDE pages on laplandvibes.com,
// NOT to the ecosystem spoke domains. The 27-spoke grid below already links every
// spoke site once; if these pills also pointed at the spoke domains (as they used
// to) every spoke would appear twice in the footer, bad for internal linking/SEO.
// Pointing them at hub guide pages keeps the "Lapland Travel Guide" row distinct
// from the network grid. All six routes exist on laplandvibes.com (verified
// 2026-06-01: /northern-lights /husky-safaris /ski-resorts /accommodation
// /things-to-do /nature). The hub itself overrides this via the `pillarLinks`
// prop with locale-aware hub-local routes.
const defaultPillarLinks: { name: string; href: string; key?: keyof typeof DEFAULT_DICT.pillars }[] = [
  { key: 'northernLights', name: 'Northern Lights', href: 'https://laplandvibes.com/northern-lights' },
  { key: 'huskySafaris', name: 'Husky Safaris', href: 'https://laplandvibes.com/husky-safaris' },
  { key: 'skiResorts', name: 'Ski Resorts', href: 'https://laplandvibes.com/ski-resorts' },
  { key: 'whereToStay', name: 'Where to Stay', href: 'https://laplandvibes.com/accommodation' },
  { key: 'thingsToDo', name: 'Things to Do', href: 'https://laplandvibes.com/things-to-do' },
  { key: 'natureParks', name: 'Nature & Parks', href: 'https://laplandvibes.com/nature' },
];

function buildSiteGroups(d: typeof DEFAULT_DICT) {
  const s = d.siteLabels;
  return [
    {
      title: d.groups.stay,
      links: [
        { name: s.staysCabins, url: 'https://laplandstays.com' },
        { name: s.luxuryVillas, url: 'https://laplandluxuryvillas.com' },
        { name: s.whereToStay, url: 'https://stayinlapland.com' },
        { name: s.familyFriendly, url: 'https://laplandkids.com' },
      ],
    },
    {
      title: d.groups.eatDrink,
      links: [
        { name: s.localFood, url: 'https://laplandfood.com' },
        { name: s.fineDining, url: 'https://laplanddining.com' },
        { name: s.barsPubs, url: 'https://laplandbars.com' },
        { name: s.nightlife, url: 'https://laplandnightlife.com' },
      ],
    },
    {
      title: d.groups.do,
      links: [
        { name: s.activities, url: 'https://laplandactivities.fi' },
        { name: s.huskySafaris, url: 'https://laplandhuskysafaris.com' },
        { name: s.skiResorts, url: 'https://laplandskiresorts.com' },
        { name: s.snowmobileTours, url: 'https://laplandsnowmobile.com' },
        { name: s.spaWellness, url: 'https://laplandwellness.com' },
      ],
    },
    {
      title: d.groups.explore,
      links: [
        { name: s.natureParks, url: 'https://laplandnature.com' },
        { name: s.travelGuide, url: 'https://laplandvisit.com' },
        { name: s.christmas, url: 'https://laplandchristmas.com' },
        { name: s.weddings, url: 'https://laplandweddings.fi' },
        { name: s.giftsSouvenirs, url: 'https://laplandgifts.com' },
        { name: s.store, url: 'https://laplandstore.fi' },
        { name: s.travelBlog, url: 'https://lapland.blog' },
      ],
    },
    {
      title: d.groups.essentials,
      links: [
        { name: s.dealsOffers, url: 'https://laplanddeals.com' },
        { name: s.transport, url: 'https://laplandtransport.com' },
        { name: s.carRental, url: 'https://laplandcarrental.com' },
        { name: s.flights, url: 'https://laplandflights.fi' },
        { name: s.workInLapland, url: 'https://laplandwork.com' },
      ],
    },
  ];
}

// Somen kuvakkeet palvelujen omissa väreissä (sääntö 69, Vesa 19.12.2026). Kuvat ovat yhteisessä osassa SomeKuvake.tsx.
const socials: { label: string; href: string; palvelu: SomePalvelu }[] = [
  { label: 'YouTube', href: 'https://youtube.com/@laplandvibes', palvelu: 'youtube' },
  { label: 'Facebook', href: 'https://facebook.com/laplandvibes', palvelu: 'facebook' },
  { label: 'Instagram', href: 'https://instagram.com/laplandvibesofficial', palvelu: 'instagram' },
  { label: 'TikTok', href: 'https://tiktok.com/@laplandvibes', palvelu: 'tiktok' },
  { label: 'Pinterest', href: 'https://pinterest.com/laplandvibes', palvelu: 'pinterest' },
  { label: 'X / Twitter', href: 'https://x.com/laplandvibes', palvelu: 'x' },
];

// ─── Alaosa (Vesa 18.12.2026, hyväksytty malli: "tykkään tosi paljon! footer on ihan best") ─────────
// Lumihankireuna, sininen osa, viisi palstaa, yksi pinkki nappi ja kolme korttia hahmojen kuvilla. Puhelimella listat aukeavat
// napauttamalla, mutta linkit ovat aina HTML:ssä. Sivuston juuressa pitää olla lv-footer-iso.webp, lv-footer-kaamos.webp,
// lv-footer-tuisku.webp ja lv-footer-utu.webp. Leveyden ja reunan saa asettaa sivustolla: --lvf-max ja --lvf-reuna.
/** Hahmojen repliikit hengen mukaan käännettyinä. Nimet (Kaamos, Tuisku, Utu) ovat samat kaikilla kielillä. */
export const HAHMOT: Record<string, { error: string; partner: string; press: string }> = {
  en: { error: "Tell Kaamos. One quiet prowl and it’s fixed.", partner: "Tuisku is already in harness. Where shall we take your business?", press: "Utu digs out the photos and facts for you." },
  fi: { error: "Kerro Kaamokselle. Hän hiipii paikalle ja korjaa sen.", partner: "Tuisku on jo valjaissa. Mihin viedään sinun yrityksesi?", press: "Utu kaivaa sinulle kuvat ja faktat valmiiksi." },
  de: { error: "Sagen Sie es Kaamos. Auf leisen Pfoten ist der Fehler schnell behoben.", partner: "Tuisku steht schon im Geschirr. Wohin soll die Reise mit Ihrem Unternehmen gehen?", press: "Utu gräbt Bilder und Fakten für Sie aus." },
  ja: { error: "Kaamosに教えてください。そっと忍び寄って直します。", partner: "Tuiskuはもうハーネスをつけて待っています。御社をどこへお連れしましょうか。", press: "Utuが写真と資料を掘り出してご用意します。" },
  es: { error: "Cuénteselo a Kaamos, que llega sin hacer ruido y lo corrige.", partner: "Tuisku ya lleva puesto el arnés. ¿Adónde llevamos su empresa?", press: "Utu le desentierra las fotos y los datos." },
  "pt-BR": { error: "Conte para Kaamos, que chega de mansinho e corrige.", partner: "Tuisku já está com o arreio. Para onde levamos a sua empresa?", press: "Utu desenterra as fotos e os dados para você." },
  "zh-CN": { error: "告诉 Kaamos，它会悄悄溜过来把错误改好。", partner: "Tuisku 已经套好挽具，要把您的企业带到哪里？", press: "Utu 会替您找出图片和资料。" },
  ko: { error: "Kaamos에게 알려 주세요. 살금살금 다가가 바로 고쳐 놓겠습니다.", partner: "Tuisku는 벌써 하네스를 찼습니다. 귀사를 어디로 모실까요?", press: "Utu가 사진과 자료를 미리 찾아 드립니다." },
  fr: { error: "Dites-le à Kaamos, qui arrive à pas de velours et corrige tout.", partner: "Tuisku a déjà mis son harnais. Où emmenons-nous votre entreprise ?", press: "Utu vous déniche les photos et les informations." },
  it: { error: "Lo dica a Kaamos, che arriva in punta di zampe e lo corregge.", partner: "Tuisku ha già l’imbracatura. Dove portiamo la Sua azienda?", press: "Utu scava nella neve e Le trova foto e dati." },
  nl: { error: "Vertel het aan Kaamos. Op stille poten is het zo verholpen.", partner: "Tuisku staat al ingespannen. Waar brengen we uw bedrijf naartoe?", press: "Utu graaft de foto’s en feiten alvast voor u op." },
  sv: { error: "Säg till Kaamos, som smyger fram på tysta tassar och rättar det.", partner: "Tuisku står redan i selen. Vart ska vi ta ditt företag?", press: "Utu gräver fram bilder och fakta åt dig." },
};

const LVF_TYYLI = `
@font-face{font-family:"Schibsted Grotesk";font-weight:400 900;font-display:swap;src:url(/fonts/SchibstedGrotesk-latin.woff2) format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:"Schibsted Grotesk";font-weight:400 900;font-display:swap;src:url(/fonts/SchibstedGrotesk-latin-ext.woff2) format("woff2");unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1E00-1E9F,U+1EF2-1EFF,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF}
:where(.lvf){--lvf-reuna:16px;--lvf-max:var(--ev-max,1472px);font-family:"Schibsted Grotesk",system-ui,-apple-system,"Segoe UI",sans-serif}
@media (min-width:640px){:where(.lvf){--lvf-reuna:32px}}
.lvf{position:relative}
.lvf *,.lvf *::before,.lvf *::after{box-sizing:border-box}
/* Nollaukset vain alaosan omiin osiin: yhteydenottoikkuna (ContactModal) on saman <footer>in sisällä ja pitää omat tyylinsä. */
:is(.lvf-sini,.lvf-val){color:#0F172A;font-size:16px;line-height:1.45;text-align:left}
:is(.lvf-sini,.lvf-val) :is(a,button){color:inherit;text-decoration:none;-webkit-tap-highlight-color:transparent}
:is(.lvf-sini,.lvf-val) :is(ul,p,h2,h3){margin:0;padding:0;list-style:none}
:is(.lvf-sini,.lvf-val) button{font:inherit;letter-spacing:inherit;border:0;background:none;padding:0;cursor:pointer;text-align:left}
.lvf-w{width:min(100% - 2 * var(--lvf-reuna,18px),var(--lvf-max,1192px));margin-inline:auto}
.lvf-sini{position:relative;background:#002F6C;color:#fff}
.lvf-hanki{position:absolute;left:0;bottom:calc(100% - 3px);width:100%;height:clamp(30px,4.4vw,64px);display:block;pointer-events:none}
.lvf-sini :is(a,button):focus-visible{outline:3px solid #fff;outline-offset:3px;border-radius:6px}
.lvf-val :is(a,button):focus-visible{outline:3px solid #DB2777;outline-offset:3px;border-radius:6px}
.lvf-yla{padding-top:14px;padding-bottom:20px}
.lvf:lang(ja){line-break:strict;word-break:auto-phrase}
@media (min-width:768px) and (max-width:799.98px){.lvf:lang(ja){word-break:normal}}
.lvf:lang(ko){word-break:keep-all;overflow-wrap:break-word}
.lvf-logo{display:block;width:300px;max-width:100%;height:auto}
.lvf-esittely{margin-top:14px!important;max-width:34ch;font-size:17px;line-height:1.45;color:#E3ECF8;text-wrap:pretty}
.lvf .lvf-app{display:inline-flex;align-items:center;justify-content:center;min-height:50px;margin-top:18px;padding:8px 24px;border-radius:999px;background:#DB2777;color:#fff;font-weight:700;transition:background .15s}
.lvf .lvf-app:hover{background:#BE185D}
.lvf .lvf-app:focus-visible{border-radius:999px}
.lvf-some{display:flex;flex-wrap:wrap;gap:clamp(4px,2vw,8px);margin-top:22px}
.lvf .lvf-some a{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;transition:transform .15s}
.lvf .lvf-some a:hover{transform:translateY(-2px)}
.lvf .lvf-some a:focus-visible{border-radius:50%}
.lvf-palstat{margin-top:22px}
.lvf-palsta{border-top:1px solid rgb(255 255 255 / .25)}
.lvf-palsta h3{font:inherit;overflow-wrap:break-word;hyphens:none;font-size:18px;font-weight:800;line-height:1.3;color:#fff;letter-spacing:0;text-transform:none}
.lvf-iso{display:none}
.lvf .lvf-avaa{display:flex;justify-content:space-between;align-items:center;gap:16px;width:100%;min-height:52px;font-weight:800}
.lvf-avaa i{position:relative;flex:none;width:16px;height:16px}
.lvf-avaa i::before,.lvf-avaa i::after{content:"";position:absolute;left:0;top:7px;width:16px;height:2px;border-radius:2px;background:#fff;transition:transform .2s}
.lvf-avaa i::after{transform:rotate(90deg)}
.lvf-avaa[aria-expanded=true] i::after{transform:rotate(0)}
.lvf-palsta ul{padding-bottom:10px!important}
.lvf-palsta a{display:flex;align-items:center;min-height:44px;font-size:16px;line-height:1.35;color:#E3ECF8}
.lvf-palsta a:hover{color:#fff;text-decoration:underline;text-underline-offset:4px}
@media (max-width:767.98px){.lvf-palsta ul[data-auki=false]{display:none}}
@media (max-width:767.98px){.lvf-merkki{display:grid;justify-items:center;text-align:center}.lvf-esittely{text-wrap:balance}.lvf-some{justify-content:center}}
.lvf-val{background:#fff}
.lvf-ala{padding-top:36px;padding-bottom:26px}
.lvf-kortit{display:grid;gap:10px}
.lvf .lvf-kortti{display:flex;align-items:center;gap:16px;width:100%;min-height:88px;padding:12px 18px 12px 12px;border:1px solid #C3D2E4;border-radius:18px;background:#F3F7FC;transition:transform .15s,border-color .15s}
.lvf .lvf-kortti:hover{transform:translateY(-2px);border-color:#002F6C}
.lvf .lvf-kortti:focus-visible{border-radius:18px}
.lvf-kortti img{flex:none;width:62px;height:62px;border-radius:14px}
.lvf-kortti b{display:block;font-size:18px;font-weight:800;line-height:1.35;color:#002F6C;text-decoration:underline;text-decoration-color:#DB2777;text-decoration-thickness:2px;text-underline-offset:4px}
.lvf-kortti span span{display:block;margin-top:3px;font-size:16px;line-height:1.4;color:#334155;text-wrap:pretty}
.lvf-krediitit{margin-top:16px;border-top:1px solid #D5E0EE}
.lvf-krediitit summary{display:flex;align-items:center;gap:8px;min-height:48px;cursor:pointer;list-style:none;font-size:16px;font-weight:700;color:#002F6C}
.lvf-krediitit summary::-webkit-details-marker{display:none}
.lvf-krediitit summary svg{width:16px;height:16px;transition:transform .2s}
.lvf-krediitit details[open] summary svg{transform:rotate(180deg)}
.lvf-krediitit ul{display:grid;gap:4px 32px;padding:0 0 16px!important;font-size:14px;line-height:1.5;color:#334155}
@media (min-width:768px){.lvf-krediitit ul{grid-template-columns:repeat(2,minmax(0,1fr))}}
.lvf-krediitit li{break-inside:avoid;overflow-wrap:anywhere}
.lvf .lvf-krediitit a{color:#002F6C;text-decoration:underline;text-decoration-color:#9DB4D2;text-underline-offset:3px}
.lvf-laki{display:grid;grid-template-columns:repeat(2,minmax(min-content,1fr));grid-template-rows:repeat(var(--lvf-rivit),44px);grid-auto-flow:column;gap:0 16px;margin-top:20px!important;padding:6px 0!important;border-block:1px solid #D5E0EE}
.lvf-laki li{display:flex;min-width:0}
.lvf .lvf-laki :is(a,button){display:flex;align-items:center;width:100%;min-height:44px;word-break:keep-all;font-size:16px;line-height:1.2;color:#002F6C}
.lvf .lvf-laki :is(a,button):hover{text-decoration:underline;text-decoration-color:#DB2777;text-underline-offset:4px}
.lvf-pieni{display:grid;gap:8px;margin-top:16px;font-size:15px;line-height:1.5;color:#475569}
.lvf-pieni p{text-wrap:pretty}
.lvf-pieni a{text-decoration:underline;text-decoration-color:#9DB4D2;text-underline-offset:3px}
.lvf-tekija{display:flex;flex-wrap:wrap;align-items:center;gap:0 18px}
.lvf-tekija a{display:inline-flex;align-items:center;min-height:44px}
@media (min-width:768px){
.lvf-yla{padding-top:30px;padding-bottom:40px}
.lvf-merkki{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 32px;align-items:center}
.lvf .lvf-app{grid-column:2;grid-row:1;justify-self:end;margin-top:0}
.lvf-some{grid-column:2;grid-row:2;margin-top:16px}
.lvf-palstat{display:grid;grid-template-columns:repeat(5,minmax(min-content,max-content));justify-content:space-between;gap:26px 20px;margin-top:34px}
.lvf-palsta{border-top:0}
.lvf-iso{display:block}
.lvf .lvf-avaa{display:none}
.lvf-palsta h3{margin-bottom:8px}
.lvf-palsta ul{padding-bottom:0!important}
.lvf-palsta a{font-size:15px;overflow-wrap:break-word}
.lvf-palsta--opas{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 24px;padding-top:20px;border-top:1px solid rgb(255 255 255 / .25)}
.lvf-palsta--opas h3{margin:0;font-size:16px}
.lvf-palsta--opas ul{display:flex;flex-wrap:wrap;gap:0 24px}
.lvf-kortit{grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.lvf .lvf-kortti{align-items:flex-start;height:100%}
.lvf-laki{display:flex;flex-wrap:wrap;gap:0 22px;padding:0!important;margin-top:18px!important;border:0}
.lvf .lvf-laki :is(a,button){width:auto}
.lvf-pieni{grid-template-columns:minmax(0,1fr) auto;gap:8px 32px;align-items:baseline;margin-top:6px}
.lvf-pieni>:not(.lvf-tekija):not(.lvf-ilmoitus){max-width:100ch}
.lvf-pieni>.lvf-koko{grid-column:1/-1}
}
/* Tabletilla kortti on kapea: kuva ja otsikko vierekkäin, repliikki koko leveydellä niiden alla. */
@media (min-width:768px) and (max-width:1023.98px){
.lvf .lvf-kortti{display:grid;grid-template-columns:56px minmax(0,1fr);gap:10px 12px;align-items:center;align-content:start;padding:14px}
.lvf-kortti>span{display:contents}
.lvf-kortti img{width:56px;height:56px}
.lvf-kortti span span{grid-column:1/-1;margin-top:0}
}
@media (min-width:1024px){
.lvf .lvf-some a{width:38px;height:38px}
.lvf-palsta a{display:inline-block;min-height:0;padding:5px 0;font-size:16px}
.lvf .lvf-kortti{align-items:center;gap:16px}
.lvf-kortti img{width:76px;height:76px}
.lvf .lvf-laki :is(a,button){min-height:36px}
.lvf-tekija a{min-height:0}
}
@media (min-width:1280px){
.lvf-yla{display:grid;grid-template-columns:270px minmax(0,1fr);gap:56px;padding-top:34px;padding-bottom:44px}
.lvf-merkki{display:block}
.lvf .lvf-app{margin-top:18px}
.lvf-some{margin-top:22px}
.lvf-palstat{margin-top:0}
}
@media (min-width:768px) and (max-width:1279.98px){.lvf-pieni{grid-template-columns:minmax(0,1fr)}}
@media (prefers-reduced-motion:reduce){.lvf *,.lvf *::before,.lvf *::after{transition:none!important}}
`;

interface SharedFooterProps {
  pillarLinks?: { name: string; href: string; key?: keyof typeof DEFAULT_DICT.pillars }[];
  onPillarClick?: (name: string) => void;
  /**
   * Per-site editorial note. Renders above the affiliate-disclosure line in the
   * bottom strip. Use for "Independently maintained · last reviewed YYYY · we
   * earn affiliate commission on some bookings, but it never shapes
   * recommendations." style closures that previously sat in hero copy.
   */
  editorialNote?: string;
  /**
   * Extra links rendered alongside Privacy / Cookie / Terms in the bottom
   * legal strip. Internal RR7 routes only, pass `{ to, label }`. Use for
   * /editorial-policy, /sitemap, /press, etc.
   */
  extraLegalLinks?: { to: string; label: string }[];
  /**
   * Per-site slugs for the three canonical legal pages. Defaults are the
   * network standard and 26/27 sites need nothing here.
   *
   * 🔴 laplandskiresorts serves its privacy policy at `/privacy-policy` — its
   * canonical, sitemap and hreflang set have carried that slug since launch and
   * `/privacy` has never existed there. The hardcoded `/privacy` link therefore
   * pointed at a real 404 in the footer of every page on that site (found by
   * e2e/check-links.mjs 2026-08-22). The same split already exists in
   * shared/NewsletterPopup (`privacyHref`), which is why this is a prop and not
   * a per-site fork of the Footer.
   *
   * Pass the slug WITHOUT locale prefix and WITHOUT trailing slash; the Footer
   * adds both, so the link stays canonical and Cloudflare never answers 308.
   */
  legalPaths?: { privacy?: string; cookie?: string; terms?: string };
  /**
   * Destination for the "Website by …" credit link. Defaults to yrityspaketit.fi;
   * pass e.g. "https://www.zatap.fi" on sites whose `websiteBy` label names Zatap,
   * so the label and the link target match.
   */
  websiteByHref?: string;
  /** Sivun omat kuvien tekijätiedot alaosan sisällä avattavana rivinä (laplandactivities 20.12.2026, hubi 23.12.2026, sääntö 121). */
  photoCredits?: ReactNode;
  /**
   * Optional i18n strings. If omitted, English defaults are used. Sites with
   * a t() context build this from useTranslation('common') and pass it in.
   */
  dict?: FooterDict;
}

// In-page contact form modal. Replaces the old mailto: links (which opened the
// OS "choose an app" dialog). Posts to the hub send-contact-email edge function.
/**
 * Kesken jäänyt viesti säilyy (25.12.2026). Ikkuna sulkeutuu ohi painamalla, Escillä ja ruksista, ja ennen kirjoitettu
 * teksti katosi samalla. Nyt se odottaa samassa aiheessa, kun ikkuna avataan uudelleen, myös toisella sivulla.
 * Vain muistissa, ei evästettä eikä selaimen tallennustilaa: sivun lataus tai välilehden sulkeminen tyhjentää sen, ja
 * lähetetty viesti poistaa luonnoksensa. `subject` on null, kun lukija ei ole muuttanut valmista aihetta.
 */
const contactDrafts: Partial<Record<ContactKind, { name: string; email: string; subject: string | null; message: string }>> = {};

function ContactModal({ kind, title, c, lang, onClose }: { kind: ContactKind; title: string; c: ContactFormCopy; lang: string; onClose: () => void }) {
  const [name, setName] = useState(contactDrafts[kind]?.name ?? '');
  const [email, setEmail] = useState(contactDrafts[kind]?.email ?? '');
  const [subject, setSubject] = useState(contactDrafts[kind]?.subject ?? c.subj[kind]);
  const [message, setMessage] = useState(contactDrafts[kind]?.message ?? '');
  const [website, setWebsite] = useState(''); // honeypot, humans leave blank
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [err, setErr] = useState('');
  // Turnstile: skripti latautuu ensimmäisestä kenttäfokuksesta (trackStart), ei modaalin avauksesta.
  const verify = useTurnstile('contact');
  // [LV-FUNNEL] view = modaali auki (mount), start = 1. kenttäfokus.
  const funnelData = { kind };
  const startTracked = useRef(false);
  useEffect(() => { track('contact_view', { kind }); }, [kind]);
  const ownSubject = subject === c.subj[kind] ? null : subject;
  useEffect(() => {
    if (status === 'success' || !(name || email || message || ownSubject)) delete contactDrafts[kind];
    else contactDrafts[kind] = { name, email, subject: ownSubject, message };
  }, [kind, name, email, ownSubject, message, status]);
  const trackStart = () => {
    verify.start();
    if (startTracked.current) return;
    startTracked.current = true;
    track('contact_start', funnelData);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const canSend = name.trim() && emailValid && subject.trim() && message.trim();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSend) {
      setErr(c.required); setStatus('error');
      track('contact_blocked', {
        ...funnelData,
        reason: !name.trim() ? 'name' : !emailValid ? 'email' : !subject.trim() ? 'subject' : 'message',
      });
      return;
    }
    setStatus('sending'); setErr('');
    // Turnstile ennen submit-tapahtumaa: ilman tokenia pyyntö ei lähde, joten se on blocked, ei submit.
    const ts = await verify.getToken();
    if (!ts) {
      setStatus('idle');
      track('contact_blocked', { ...funnelData, reason: 'verify' });
      return;
    }
    track('contact_submit', funnelData);
    const host = typeof window !== 'undefined' ? window.location.hostname : '';
    try {
      const res = await fetch(CONTACT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${CONTACT_ANON_KEY}` },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: `${message.trim()}\n\n, sent from ${host}`,
          // [LV 2026-08-22] Lukijan kieli => send-contact-email lahettaa
          // automaattivastauksen samalla kielella. Ilman kenttaa funktio
          // palaa entiseen FI+EN-muotoon, joten kentan puuttuminen ei riko.
          lang,
          website, // honeypot
          turnstileToken: ts.token,
          turnstileGroup: ts.group,
        }),
      });
      verify.spend();
      if (res.status === 403 && (await res.json().catch(() => null))?.code === 'TURNSTILE') {
        verify.setFailed(true); setStatus('idle');
        track('contact_error', { ...funnelData, reason: 'verify' });
        return;
      }
      if (!res.ok) throw new Error(String(res.status));
      setStatus('success');
      track('contact_success', funnelData);
    } catch {
      verify.spend();
      setErr(c.errorMsg); setStatus('error');
      track('contact_error', funnelData);
    }
  }

  const inputStyle: React.CSSProperties = { width: '100%', padding: '10px 12px', borderRadius: 8, border: '1.5px solid rgba(0,47,108,0.25)', fontSize: 16 /* alle 16 px saa iPhonen zoomaamaan sivun */, color: '#1f2937', background: '#fff', outline: 'none' };
  const labelStyle: React.CSSProperties = { fontSize: 12, fontWeight: 600, color: BLUE, marginBottom: 4, display: 'block' };

  return (
    <div
      role="dialog" aria-modal="true" aria-label={title}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(15,23,42,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, backdropFilter: 'blur(2px)' }}
    >
      <div style={{ background: WHITE, borderRadius: 16, width: '100%', maxWidth: 460, maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.35)', position: 'relative' }}>
        <div style={{ height: 4, width: '100%', background: 'linear-gradient(90deg, #EC4899, #f472b6)' }} />
        <button
          onClick={onClose} aria-label={c.close}
          /* 44x44 hit area (WCAG 2.5.5). top/right pulled 12→6 so the 20px glyph
             stays at the exact same optical spot as the old 32px button. */
          style={{ position: 'absolute', top: 6, right: 6, width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', border: 'none', cursor: 'pointer', color: BLUE, padding: 0, lineHeight: 0 }}
        >
          <X className="w-5 h-5" />
        </button>
        <div style={{ padding: '24px 24px 28px' }}>
          {status === 'success' ? (
            <div style={{ textAlign: 'center', padding: '16px 0' }}>
              <p className="font-heading" style={{ fontSize: 24, color: BLUE, marginBottom: 10, letterSpacing: '0.02em' }}>{c.successTitle}</p>
              <p style={{ fontSize: 15, color: '#374151', lineHeight: 1.6, marginBottom: 22 }}>{c.successBody}</p>
              <button onClick={onClose} style={{ background: PINK_FILL, color: '#fff', border: 'none', borderRadius: 999, padding: '11px 26px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>{c.close}</button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              <p className="font-heading" style={{ fontSize: 22, color: BLUE, marginBottom: 18, letterSpacing: '0.02em', paddingRight: 24 }}>{title}</p>
              <div style={{ marginBottom: 12 }}>
                <label style={labelStyle} htmlFor="cf-name">{c.name}</label>
                <input id="cf-name" type="text" value={name} onFocus={trackStart} onChange={(e) => setName(e.target.value)} style={inputStyle} autoComplete="name" required />
              </div>
              <div style={{ marginBottom: 12 }}>
                <label style={labelStyle} htmlFor="cf-email">{c.email}</label>
                <input id="cf-email" type="email" value={email} onFocus={trackStart} onChange={(e) => setEmail(e.target.value)} style={inputStyle} autoComplete="email" required />
              </div>
              <div style={{ marginBottom: 12 }}>
                <label style={labelStyle} htmlFor="cf-subject">{c.subject}</label>
                <input id="cf-subject" type="text" value={subject} onFocus={trackStart} onChange={(e) => setSubject(e.target.value)} style={inputStyle} required />
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle} htmlFor="cf-message">{c.message}</label>
                <textarea id="cf-message" value={message} onFocus={trackStart} onChange={(e) => setMessage(e.target.value)} rows={4} style={{ ...inputStyle, resize: 'vertical', minHeight: 96 }} required />
              </div>
              {/* honeypot, visually hidden, off-screen, not announced */}
              <input
                type="text" value={website} onChange={(e) => setWebsite(e.target.value)}
                name="website" tabIndex={-1} autoComplete="off" aria-hidden="true"
                style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }}
              />
              <div ref={verify.ref} />
              {verify.failed && <TurnstileFallback lang={lang} form="contact" subject={subject.trim()} body={message.trim()} />}
              {status === 'error' && <p role="alert" style={{ color: '#B91C1C', fontSize: 15, lineHeight: 1.45, marginBottom: 12 }}>{err}</p>}
              <button
                type="submit" disabled={status === 'sending'}
                style={{ width: '100%', background: status === 'sending' ? PINK_FILL_HOVER : PINK_FILL, color: '#fff', border: 'none', borderRadius: 999, padding: '13px', fontSize: 14, fontWeight: 700, cursor: status === 'sending' ? 'wait' : 'pointer', minHeight: 48 }}
              >
                {status === 'sending' ? c.sending : c.send}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Lakitekstin päivitysilmoitus. Tietosuojaselosteen kohta 12 lupaa, että olennaisista muutoksista
 * ilmoitetaan etusivulla vähintään 14 päivää; alatunniste on jokaisen sivuston etusivulla. Rivi
 * piirretään vain ilmoitusjakson ajan (päättyy Suomen aikaa) ja poistuu sen jälkeen itsestään.
 * Uusi päivitys: vaihda date, until ja teksti, älä lisää toista riviä.
 */
const POLICY_NOTICE = { date: '2026-12-01T12:00:00Z', until: Date.parse('2026-12-16T00:00:00+02:00') };
const POLICY_NOTICE_LOCALE: Record<string, string> = {
  en: 'en-GB', fi: 'fi-FI', de: 'de-DE', ja: 'ja-JP', es: 'es-ES', 'pt-BR': 'pt-BR', 'zh-CN': 'zh-CN',
  ko: 'ko-KR', fr: 'fr-FR', it: 'it-IT', nl: 'nl-NL', sv: 'sv-SE',
};
const POLICY_NOTICE_TEXT: Record<string, string> = {
  en: 'Updated {{date}}. Our contact forms now use Cloudflare Turnstile to check that messages come from a person.',
  fi: 'Päivitetty {{date}}. Yhteydenottolomakkeemme tarkistavat nyt Cloudflare Turnstilella, että viestin lähettää ihminen.',
  de: 'Aktualisiert am {{date}}. Unsere Kontaktformulare prüfen jetzt mit Cloudflare Turnstile, ob eine Nachricht von einem Menschen stammt.',
  ja: '{{date}}に更新しました。お問い合わせフォームで、送信者が人であることを Cloudflare Turnstile で確認するようになりました。',
  es: 'Actualizado el {{date}}. Nuestros formularios de contacto usan ahora Cloudflare Turnstile para comprobar que cada mensaje lo envía una persona.',
  'pt-BR': 'Atualizado em {{date}}. Nossos formulários de contato agora verificam com o Cloudflare Turnstile se a mensagem é enviada por uma pessoa.',
  'zh-CN': '{{date}}更新。我们的联系表单现在会通过 Cloudflare Turnstile 确认留言由真人发送。',
  ko: '{{date}} 업데이트. 이제 문의 양식에서는 메시지를 사람이 보내는지 Cloudflare Turnstile로 확인합니다.',
  fr: 'Mis à jour le {{date}}. Nos formulaires de contact vérifient désormais, grâce à Cloudflare Turnstile, que les messages proviennent bien d’une personne.',
  it: 'Aggiornato il {{date}}. I nostri moduli di contatto ora verificano con Cloudflare Turnstile che il messaggio provenga da una persona.',
  nl: 'Bijgewerkt op {{date}}: onze contactformulieren controleren nu met Cloudflare Turnstile of een bericht door een persoon wordt verstuurd.',
  sv: 'Uppdaterad {{date}}. Våra kontaktformulär kontrollerar nu med Cloudflare Turnstile att meddelandet skickas av en människa.',
};
/** Kuun ensimmäinen päivä järjestysluvuksi, kuten kielen oikeinkirjoitus vaatii (Intl.DateTimeFormat ei tee sitä). */
const POLICY_NOTICE_FIRST: Record<string, string> = { fr: '1er', it: '1º', 'pt-BR': '1º' };
function policyNoticeText(lang: string): string | null {
  if (Date.now() >= POLICY_NOTICE.until) return null;
  const tmpl = POLICY_NOTICE_TEXT[lang] ?? POLICY_NOTICE_TEXT.en;
  let date = POLICY_NOTICE.date.slice(0, 10);
  try {
    date = new Intl.DateTimeFormat(POLICY_NOTICE_LOCALE[lang] ?? 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Helsinki' }).format(new Date(POLICY_NOTICE.date));
    const first = POLICY_NOTICE_FIRST[lang];
    if (first) date = date.replace(/^1(?=\s)/, first);
  } catch { /* Intl puuttuu: ISO-päivä */ }
  return tmpl.replace('{{date}}', date);
}

export default function SharedFooter({ pillarLinks = defaultPillarLinks, onPillarClick, editorialNote, extraLegalLinks = [], legalPaths, dict, websiteByHref = 'https://yrityspaketit.fi', photoCredits }: SharedFooterProps) {
  const d = mergeDict(dict);
  // Palstat: verkoston sivustot ja sivuston omat oppaat (pillarLinks). Revontuliopas on Tekemistä-palstan kärjessä kuten mallissa,
  // muut oppaat omana ryhmänään palstojen alla, joten yksikään linkki ei jäänyt pois pinkkien nappien mukana (18.12.2026).
  const oppaat = pillarLinks.map((l) => ({ name: l.key ? (d.pillars[l.key] ?? l.name) : l.name, url: l.href, opas: true }));
  const revontulet = oppaat.find((l) => /\/northern-lights\/?$/.test(l.url));
  const palstat: { title: string; links: { name: string; url: string; opas?: boolean }[]; opas?: boolean }[] = [
    ...buildSiteGroups(d).map((g) => (revontulet && g.title === d.groups.do ? { ...g, links: [revontulet, ...g.links] } : g)),
    { title: d.travelGuideKicker, links: oppaat.filter((l) => l !== revontulet), opas: true },
  ].filter((p) => p.links.length > 0);
  const [auki, setAuki] = useState<Record<number, boolean>>({});
  const perusId = useId();
  const [contactKind, setContactKind] = useState<ContactKind | null>(null);
  const lang = detectLangFromURL();
  const contactCopy = CONTACT_FORM_COPY[lang] ?? CONTACT_FORM_COPY.en;
  // Same locale detection the labels use, keeps legal links inside /fi /de /ja
  // /es /br /cn /kr /fr /it /nl instead of dropping the visitor back to EN.
  const localePrefix = LOCALE_PATH_PREFIX[lang] ?? '';
  const policyNotice = policyNoticeText(lang);
  const contactTitle: Record<ContactKind, string> = { error: d.spottedError.title, partner: d.partner.title, press: d.press.title, general: d.legal.contact };

  // ─── [LV-W-PARAM 2026-08-13] Sivustotagi affiliate-klikkeihin ──────────────
  //
  // Mitattu 13.8.2026: klikkilokissa 857 / 2 353 oikeaa klikkiä (36 %, bot=0,
  // 90 vrk) on sivustolla `unknown`, koska Worker päättelee lähtösivuston
  // Referer-otsakkeesta eikä sitä aina ole. Kato ei jää omaan lokiin: sama
  // `originatingDomain` (worker.js:268) syöttää myös ulos lähtevän
  // kumppanitagin, joten ne klikit raportoituvat Adtractionille muodossa
  // `epi=unknown_<sid>` — eikä niiden kauppoja voi kohdistaa millekään
  // sivustolle jälkikäteen. Pahimmat: activities 54 %, cars 55 %.
  //
  // Worker on tukenut `&w=<domain>`-parametria alusta asti (worker.js:268 ja
  // :734) ja se OHITTAA Refererin, mutta sitä ei ollut otettu käyttöön
  // yhdessäkään klikkilähteessä — 0/28 mitattuna koko monorepossa.
  //
  // Miksi tämä on täällä eikä URL-rakentajissa: rakentajia on 19 (9×
  // buildAffiliateUrl, 7× withReferral, weddingsin omat, shared/gyg/picks.ts)
  // ja lisäksi 164 inline-literaalia 99 tiedostossa. Yksi capture-vaiheen
  // kuuntelija kattaa ne kaikki JA tulevat CTA:t, joita kukaan ei muista
  // merkitä. Footer renderöityy joka sivulla 28 sivustolla.
  //
  // 🔴 Miksi tämä on Footerin SISÄLLÄ eikä omassa moduulissaan: seitsemän
  //    sivustoa vendoroi `src/shared/Footer.tsx`:n, ja
  //    scripts/propagate-shared-chrome.mjs kopioi vain tiedostot itsensä, ei
  //    niiden importteja. Uusi `import` tässä tiedostossa rikkoisi ne seitsemän
  //    buildia ERR_MODULE_NOT_FOUNDiin — sama miina joka purettiin 13.8.
  //    commitissa ec270be. Älä siis nosta tätä omaksi tiedostokseen ilman että
  //    lisäät sen samalla propagate-skriptin COMPONENTS-listaan.
  //
  // Mutaatio tehdään capture-vaiheessa ennen navigointia; selain lukee hrefin
  // vasta default-actionissa, joten muutos ehtii mukaan. `mousedown` kattaa
  // myös keskiklikin ja oikean napin "avaa uuteen välilehteen" (se edeltää
  // contextmenua), `click` kattaa näppäimistöaktivoinnin joka ei laukaise
  // mousedownia. Idempotentti: jos `w` on jo, ei kosketa.
  useEffect(() => {
    const WORKER_HOST = 'go.laplandvibes.com';
    const tag = (ev: Event) => {
      const el = ev.target as Element | null;
      const a = el && typeof el.closest === 'function' ? el.closest('a[href]') : null;
      if (!(a instanceof HTMLAnchorElement)) return;
      let u: URL;
      try { u = new URL(a.href, window.location.href); } catch { return; }
      if (u.hostname !== WORKER_HOST || u.searchParams.has('w')) return;
      u.searchParams.set('w', window.location.hostname.replace(/^www\./, ''));
      a.href = u.toString();
    };
    document.addEventListener('mousedown', tag, true);
    document.addEventListener('click', tag, true);
    return () => {
      document.removeEventListener('mousedown', tag, true);
      document.removeEventListener('click', tag, true);
    };
  }, []);

  // ─── [LV-PARTNER-EVENTS 2026-10-18] Mainosnäytöt, klikit ja nopeus ─────────
  //
  // Vesa 18.10.: "SEURANTA ON KAIKEN A JA O" ja "MAINOSPAIKAT PITÄÄ OLLA 100% …
  // JA KUINKA NOPEASTI". Ennen tätä mainoksesta näkyi vain /go/-klikki, ja
  // kumppaniartikkelien suorat follow-linkit eivät näkyneet omassa datassa lainkaan.
  //
  // Jokaisesta seurattavasta linkistä lähetetään Workerille (POST /_ev):
  //   view  = ≥ 50 % linkistä näkyvissä yhtäjaksoisesti ≥ 1 s (IAB-näkyvyys)
  //   click = klikkaus tai keskiklikki, enintään kerran per linkki per sivulataus
  //   tp = ms sivun latauksesta · tv = ms ensinäytöstä klikkiin · vis = ms näkyvissä
  // Seurattavat: go.laplandvibes.com/go/<avain> sekä ulkoiset linkit verkoston
  // ulkopuolelle (isännässä ei "lapland"). WORKER päättää mikä on kumppani ja
  // hylkää muut, joten uusi kumppani ei vaadi tämän tiedoston muutosta.
  // Ei evästeitä, ei tallennusta laitteelle, ei IP:tä. Lähetys sendBeaconilla
  // klikillä ja kun sivu piiloutuu — ei jatkuvaa liikennettä.
  // 🔴 Pysyy Footerin SISÄLLÄ samasta syystä kuin w-kuuntelija yllä.
  // 🔴 Mittaus ei saa koskaan rikkoa sivua: kaikki try/catchissa, ei poikkeuksia ulos.
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    if (!('IntersectionObserver' in window) || !('MutationObserver' in window)) return;
    const ENDPOINT = 'https://go.laplandvibes.com/_ev';
    const WORKER_HOST = 'go.laplandvibes.com';
    const site = window.location.hostname.replace(/^www\./, '');
    const pv = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    type Slot = {
      k?: string; h?: string; pl: string; pt: string;
      first: number | null; since: number | null; vis: number; timer: number | null; clicked: boolean;
    };
    const slots = new Map<HTMLAnchorElement, Slot>();
    const now = () => performance.now();

    const describe = (a: HTMLAnchorElement): { k?: string; h?: string; pl: string } | null => {
      let u: URL;
      try { u = new URL(a.href, window.location.href); } catch { return null; }
      if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
      const host = u.hostname.replace(/^www\./, '');
      if (host === WORKER_HOST) {
        const seg = u.pathname.split('/').filter(Boolean);
        if (seg[0] !== 'go' || !seg[1]) return null;
        return { k: seg[1], pl: u.searchParams.get('sid') || a.dataset.lvSlot || '' };
      }
      if (host === site || host.includes('lapland')) return null;
      return { h: host, pl: a.dataset.lvSlot || u.searchParams.get('utm_content') || '' };
    };

    // Mainos- ja /go/-paikat ensin, sitten muut ulkoiset linkit; 50 tapahtumaa per
    // lähetys. Mitattu 18.10. hubin etusivulla: kuvalähdelinkit (Wikimedia ym.)
    // täyttivät yhden 60 tapahtuman lähetyksen, ja mainosnäyttöjä olisi pudonnut pois.
    const send = (events: Record<string, unknown>[]) => {
      if (!events.length) return;
      try {
        const url = ENDPOINT + '?pv=' + pv + '&w=' + encodeURIComponent(site);
        const ordered = events.slice().sort((a, b) => (a.k ? 0 : 1) - (b.k ? 0 : 1));
        for (let i = 0; i < ordered.length; i += 50) {
          const body = JSON.stringify(ordered.slice(i, i + 50));
          if (typeof navigator.sendBeacon === 'function' && navigator.sendBeacon(url, body)) continue;
          void fetch(url, { method: 'POST', body, keepalive: true, mode: 'no-cors' }).catch(() => {});
        }
      } catch { /* mittaus ei saa rikkoa sivua */ }
    };

    let lastFlush = -Infinity;
    const flush = () => {
      const t = now();
      if (t - lastFlush < 500) return; // visibilitychange + pagehide tulevat usein peräkkäin
      lastFlush = t;
      const events: Record<string, unknown>[] = [];
      slots.forEach((s) => {
        if (s.first === null) return;
        const vis = s.vis + (s.since !== null ? t - s.since : 0);
        events.push({ e: 'view', k: s.k, h: s.h, pl: s.pl, pt: s.pt, tp: Math.round(s.first), vis: Math.round(vis) });
      });
      send(events);
    };

    const io = new IntersectionObserver((entries) => {
      const t = now();
      for (const en of entries) {
        const s = slots.get(en.target as HTMLAnchorElement);
        if (!s) continue;
        const visible = en.isIntersecting && en.intersectionRatio >= 0.5 && document.visibilityState === 'visible';
        if (visible && s.since === null) {
          s.since = t;
          if (s.first === null && s.timer === null) {
            const start = t;
            s.timer = window.setTimeout(() => {
              s.timer = null;
              if (s.first === null && s.since === start) s.first = start;
            }, 1000);
          }
        } else if (!visible && s.since !== null) {
          s.vis += t - s.since;
          s.since = null;
          if (s.timer !== null) { window.clearTimeout(s.timer); s.timer = null; }
        }
      }
    }, { threshold: [0, 0.5, 1] });

    const track = (a: HTMLAnchorElement) => {
      if (slots.has(a)) return;
      const d = describe(a);
      if (!d) return;
      slots.set(a, { ...d, pt: window.location.pathname, first: null, since: null, vis: 0, timer: null, clicked: false });
      io.observe(a);
    };
    const scan = () => {
      try { document.querySelectorAll('a[href]').forEach((el) => track(el as HTMLAnchorElement)); } catch { /* */ }
    };
    scan();
    let pending = false;
    const mo = new MutationObserver(() => {
      if (pending) return;
      pending = true;
      window.setTimeout(() => { pending = false; scan(); }, 300);
    });
    mo.observe(document.body, { childList: true, subtree: true });

    const onClick = (ev: MouseEvent) => {
      if (ev.type === 'auxclick' && ev.button !== 1) return;
      const el = ev.target as Element | null;
      const a = el && typeof el.closest === 'function' ? (el.closest('a[href]') as HTMLAnchorElement | null) : null;
      if (!a) return;
      track(a);
      const s = slots.get(a);
      if (!s || s.clicked) return;
      s.clicked = true;
      const t = now();
      // Klikattu mainos on nähty: jos sekunnin näkyvyysraja ei ehtinyt täyttyä (nopea
      // klikki, raskas sivu), näyttö kirjataan klikin yhteydessä, ettei klikkejä ole
      // koskaan enemmän kuin näyttöjä.
      if (s.first === null) s.first = s.since !== null ? s.since : t;
      if (s.timer !== null) { window.clearTimeout(s.timer); s.timer = null; }
      send([{ e: 'click', k: s.k, h: s.h, pl: s.pl, pt: s.pt, tp: Math.round(t), tv: Math.round(t - s.first) }]);
      lastFlush = -Infinity;
      flush();
    };
    const onVisibility = () => {
      const t = now();
      if (document.visibilityState === 'hidden') {
        slots.forEach((s) => {
          if (s.since !== null) { s.vis += t - s.since; s.since = null; }
          if (s.timer !== null) { window.clearTimeout(s.timer); s.timer = null; }
        });
        flush();
      } else {
        // Palatessa IntersectionObserver ei kutsu itsestään jo näkyvillä olevista:
        // havainnoidaan uudelleen, niin näkyvyys jatkuu.
        slots.forEach((_s, a) => { io.unobserve(a); io.observe(a); });
      }
    };
    document.addEventListener('click', onClick, true);
    document.addEventListener('auxclick', onClick, true);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', flush);
    return () => {
      flush();
      io.disconnect();
      mo.disconnect();
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('auxclick', onClick, true);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', flush);
    };
  }, []);

  // data-fv: footer build version. Bump when a footer fix must bypass a stale
  // Cloudflare edge-cached chunk that rebuilt to the same hashed name.
  const repliikki = HAHMOT[lang] ?? HAHMOT.en;
  const kortti = (hahmo: 'kaamos' | 'tuisku' | 'utu', otsikko: string, teksti: string) => (
    <>
      <img src={`/lv-footer-${hahmo}.webp`} alt="" width={240} height={240} loading="lazy" decoding="async" />
      <span><b>{otsikko}</b><span>{teksti}</span></span>
    </>
  );
  // Alin linkkirivi (sääntö 68): puhelimella kaksi suoraa palstaa, 44 px rivit, täyttö palsta kerrallaan. Sivuston omat linkit ensin.
  // Yhteydenottonappi jää pois, jos sivustolla on jo samanniminen oma sivu (luxuryvillas /contact, auditti 4.8.).
  const omaYhteys = extraLegalLinks.some((l) => l.label.trim().toLowerCase() === d.legal.contact.trim().toLowerCase());
  const lakirivi: { label: string; to?: string }[] = [
    ...extraLegalLinks,
    ...(omaYhteys ? [] : [{ label: d.legal.contact }]),
    { to: `${localePrefix}${legalPaths?.privacy ?? '/privacy'}/`, label: d.legal.privacy },
    { to: `${localePrefix}${legalPaths?.cookie ?? '/cookie-policy'}/`, label: d.legal.cookie },
    { to: `${localePrefix}${legalPaths?.terms ?? '/terms'}/`, label: d.legal.terms },
  ];
  return (
    <footer className="lvf" data-fv="20261218">
      <style>{LVF_TYYLI}</style>
      <div className="lvf-sini">
        {/* Lumihanki sivun viimeisen osion päällä: ei saumaa, olipa osion väri mikä tahansa. Vaalea aalto loppuu ennen kuvan
            alareunaa ja hanki menee 3 px sinisen päälle, muuten osassa näytöistä näkyy vaalea viiva. */}
        <svg className="lvf-hanki" viewBox="0 0 1440 56" preserveAspectRatio="none" aria-hidden="true">
          <path fill="#7FA3CF" opacity=".55" d="M0 52V38C150 20 260 8 400 16s210 26 340 18S980 2 1120 8s210 26 320 20v24z" />
          <path fill={BLUE} d="M0 56V46c180-22 330-24 500-12s280 16 430 4 300-20 510 2v16z" />
        </svg>
        <div className="lvf-w lvf-yla">
          <div className="lvf-merkki">
            <img className="lvf-logo" src="/lv-footer-iso.webp" alt="#LaplandVibes" width={900} height={120} loading="lazy" decoding="async" />
            <p className="lvf-esittely">{d.tagline}</p>
            {/* App CTA: the network's only owned channel into the mobile app, and the footer's only pink button. */}
            <a className="lvf-app" href="https://app.laplandvibes.com" target="_blank" rel="noopener" data-umami-event="app_cta" data-umami-event-surface="footer">
              {d.getApp}
            </a>
            <div className="lvf-some">
              {socials.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}><SomeKuvake palvelu={s.palvelu} koko="100%" /></a>
              ))}
            </div>
          </div>

          {/* Palstat. 768 px:stä listat ovat aina auki; puhelimella otsikko on nappi, joka avaa listan. Linkit ovat HTML:ssä myös kiinni
              ollessa. 🔴 Verkoston omiin sivustoihin EI noreferreria (Vesa 2026-08-10): se piilottaisi sivustojen keskinäisen
              liikenteen analytiikasta. */}
          <nav className="lvf-palstat" aria-label={d.networkBadge}>
            {palstat.map((p, i) => {
              const listaId = `${perusId}-${i}`;
              return (
                <div key={p.title} className={`lvf-palsta${p.opas ? ' lvf-palsta--opas' : ''}`}>
                  <h3>
                    <span className="lvf-iso">{p.title}</span>
                    <button type="button" className="lvf-avaa" aria-expanded={!!auki[i]} aria-controls={listaId} onClick={() => setAuki((a) => ({ ...a, [i]: !a[i] }))}>
                      {p.title}<i aria-hidden="true" />
                    </button>
                  </h3>
                  <ul id={listaId} data-auki={!!auki[i]}>
                    {p.links.map((l) => (
                      <li key={l.url}>
                        {/^https?:\/\//.test(l.url)
                          ? <a href={localeHref(l.url, localePrefix)} target="_blank" rel="noopener" onClick={l.opas ? () => onPillarClick?.(l.name) : undefined}>{l.name}</a>
                          : <Link to={localeHref(l.url, localePrefix)} onClick={() => onPillarClick?.(l.name)}>{l.name}</Link>}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="lvf-val">
        <div className="lvf-w lvf-ala">
          <div className="lvf-kortit">
            <button type="button" className="lvf-kortti" onClick={() => setContactKind('error')}>{kortti('kaamos', d.spottedError.title, repliikki.error)}</button>
            <button type="button" className="lvf-kortti" onClick={() => setContactKind('partner')}>{kortti('tuisku', d.partner.title, repliikki.partner)}</button>
            {/* Lehdistökortti vie lehdistösivulle, ei lomakkeeseen (2026-08-11): toimittaja haluaa ensin tietää, keitä olemme. Osoite on
                absoluuttinen, koska /press on vain hubissa; kielietuliite ja kauttaviiva mitattu kaikilla kielillä (25.9.). */}
            <a className="lvf-kortti" href={localeHref('https://laplandvibes.com/press/', localePrefix)}>{kortti('utu', d.press.title, repliikki.press)}</a>
          </div>

          {photoCredits && <div className="lvf-krediitit">{photoCredits}</div>}

          <ul className="lvf-laki" style={{ '--lvf-rivit': Math.ceil(lakirivi.length / 2) } as CSSProperties}>
            {lakirivi.map((l) => (
              <li key={l.label}>
                {l.to
                  ? <Link to={localeHref(l.to, localePrefix)}>{l.label}</Link>
                  : <button type="button" onClick={() => setContactKind('general')}>{l.label}</button>}
              </li>
            ))}
          </ul>

          <div className="lvf-pieni">
            {/* Sivuston oma huomautus: jokainen " · "-osa omalle rivilleen (Vesa 5.9.2026, gifts). */}
            {editorialNote && <ul className="lvf-koko">{editorialNote.split(/\s+·\s+/).map((rivi) => <li key={rivi}>{rivi}</li>)}</ul>}
            {policyNotice && (
              <div className="lvf-koko lvf-ilmoitus">
                <p>{policyNotice}</p>
                <Erotinrivi
                  osat={[
                    <Link to={localeHref(`${localePrefix}${legalPaths?.privacy ?? '/privacy'}/`, localePrefix)}>{d.legal.privacy}</Link>,
                    <Link to={localeHref(`${localePrefix}${legalPaths?.cookie ?? '/cookie-policy'}/`, localePrefix)}>{d.legal.cookie}</Link>,
                  ]}
                />
              </div>
            )}
            {/* Kumppanuuslinkeistä kertova lause on lakisääteinen ja koko verkoston ainoa paikka, jossa se on joka sivulla (sääntö 63). */}
            <p>{d.affiliate}</p>
            <div className="lvf-tekija">
              {/* Osa sanakirjoista sisältää ©-merkin, osa ei: poistetaan ja kirjoitetaan kerran. */}
              <span>&copy; {d.copyright.replace('{{year}}', String(new Date().getFullYear())).replace(/^\s*©\s*/, '')}</span>
              {/* `sponsored`: vastavuoroinen krediitti. Ei noreferreria, jotta yrityspaketit.fi näkee liikenteen lähteen. */}
              <a href={websiteByHref} target="_blank" rel="noopener sponsored">{d.websiteBy}</a>
            </div>
          </div>
        </div>
      </div>

      {contactKind && (
        <ContactModal
          kind={contactKind}
          title={contactTitle[contactKind]}
          c={contactCopy}
          lang={lang}
          onClose={() => setContactKind(null)}
        />
      )}

    </footer>
  );
}
