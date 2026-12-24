import { useState, useEffect, useRef, useCallback } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Briefcase, Newspaper, X } from 'lucide-react';
import { Erotinrivi, erotinOsat } from './Erotin';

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
  en: { name:'Your name', email:'Your email', subject:'Subject', message:'Message', send:'Send message', sending:'Sending…', successTitle:'Message sent!', successBody:"Thank you. Your message has reached us, and we will reply personally.", errorMsg:'Something went wrong. Please try again.', close:'Close', required:'Please fill in all fields with a valid email.', subj:{ error:'Error report', partner:'Partnership inquiry', press:'Press inquiry', general:'General inquiry' } },
  fi: { name:'Nimesi', email:'Sähköpostisi', subject:'Aihe', message:'Viesti', send:'Lähetä viesti', sending:'Lähetetään…', successTitle:'Viesti lähetetty!', successBody:"Kiitos! Viestisi on tullut perille. Vastaamme sinulle henkilökohtaisesti.", errorMsg:'Jokin meni pieleen. Yritä uudelleen.', close:'Sulje', required:'Täytä kaikki kentät ja anna kelvollinen sähköposti.', subj:{ error:'Virheilmoitus', partner:'Yhteistyötiedustelu', press:'Lehdistötiedustelu', general:'Yleinen tiedustelu' } },
  de: { name:'Ihr Name', email:'Ihre E-Mail', subject:'Betreff', message:'Nachricht', send:'Nachricht senden', sending:'Senden…', successTitle:'Nachricht gesendet!', successBody:"Vielen Dank. Ihre Nachricht ist angekommen. Wir antworten Ihnen persönlich.", errorMsg:'Etwas ist schiefgelaufen. Bitte erneut versuchen.', close:'Schließen', required:'Bitte alle Felder mit gültiger E-Mail ausfüllen.', subj:{ error:'Fehlermeldung', partner:'Kooperationsanfrage', press:'Presseanfrage', general:'Allgemeine Anfrage' } },
  ja: { name:'お名前', email:'メールアドレス', subject:'件名', message:'メッセージ', send:'送信', sending:'送信中…', successTitle:'送信しました！', successBody:"メッセージを受け付けました。担当者から個別に返信いたします。", errorMsg:'問題が発生しました。もう一度お試しください。', close:'閉じる', required:'すべての項目と有効なメールアドレスをご入力ください。', subj:{ error:'エラー報告', partner:'提携のお問い合わせ', press:'プレスのお問い合わせ', general:'一般的なお問い合わせ' } },
  es: { name:'Su nombre', email:'Su correo', subject:'Asunto', message:'Mensaje', send:'Enviar mensaje', sending:'Enviando…', successTitle:'¡Mensaje enviado!', successBody:"Gracias. Hemos recibido su mensaje y le responderemos personalmente.", errorMsg:'Algo salió mal. Inténtelo de nuevo.', close:'Cerrar', required:'Complete todos los campos con un correo válido.', subj:{ error:'Reporte de error', partner:'Consulta de colaboración', press:'Consulta de prensa', general:'Consulta general' } },
  'pt-BR': { name:'Seu nome', email:'Seu e-mail', subject:'Assunto', message:'Mensagem', send:'Enviar mensagem', sending:'Enviando…', successTitle:'Mensagem enviada!', successBody:"Obrigado. Recebemos sua mensagem e responderemos pessoalmente.", errorMsg:'Algo deu errado. Tente novamente.', close:'Fechar', required:'Preencha todos os campos com um e-mail válido.', subj:{ error:'Relatar erro', partner:'Consulta de parceria', press:'Consulta de imprensa', general:'Consulta geral' } },
  'zh-CN': { name:'您的姓名', email:'您的邮箱', subject:'主题', message:'留言', send:'发送', sending:'发送中…', successTitle:'已发送!', successBody:"谢谢，您的留言已收到，我们会亲自回复。", errorMsg:'出错了，请重试。', close:'关闭', required:'请填写所有字段并提供有效邮箱。', subj:{ error:'错误报告', partner:'合作咨询', press:'媒体咨询', general:'一般咨询' } },
  ko: { name:'이름', email:'이메일', subject:'제목', message:'메시지', send:'보내기', sending:'전송 중…', successTitle:'전송되었습니다!', successBody:"메시지가 접수되었습니다. 담당자가 직접 답변드리겠습니다.", errorMsg:'문제가 발생했습니다. 다시 시도해 주세요.', close:'닫기', required:'모든 항목과 유효한 이메일을 입력해 주세요.', subj:{ error:'오류 신고', partner:'제휴 문의', press:'언론 문의', general:'일반 문의' } },
  fr: { name:'Votre nom', email:'Votre e-mail', subject:'Objet', message:'Message', send:'Envoyer', sending:'Envoi…', successTitle:'Message envoyé !', successBody:"Merci. Nous avons reçu votre message et vous répondrons personnellement.", errorMsg:'Une erreur est survenue. Réessayez.', close:'Fermer', required:'Veuillez remplir tous les champs avec un e-mail valide.', subj:{ error:'Signalement d\'erreur', partner:'Demande de partenariat', press:'Demande presse', general:'Demande générale' } },
  it: { name:'Il Suo nome', email:'La Sua email', subject:'Oggetto', message:'Messaggio', send:'Invia messaggio', sending:'Invio…', successTitle:'Messaggio inviato!', successBody:"Grazie. Abbiamo ricevuto il Suo messaggio e Le risponderemo personalmente.", errorMsg:'Qualcosa è andato storto. Riprovi.', close:'Chiudi', required:'Compili tutti i campi con un\'email valida.', subj:{ error:'Segnalazione di errore', partner:'Richiesta di collaborazione', press:'Richiesta stampa', general:'Richiesta generale' } },
  nl: { name:'Uw naam', email:'Uw e-mail', subject:'Onderwerp', message:'Bericht', send:'Bericht versturen', sending:'Versturen…', successTitle:'Bericht verzonden!', successBody:"Bedankt. Uw bericht is ontvangen. We antwoorden u persoonlijk.", errorMsg:'Er ging iets mis. Probeer opnieuw.', close:'Sluiten', required:'Vul alle velden in met een geldig e-mailadres.', subj:{ error:'Foutmelding', partner:'Samenwerkingsverzoek', press:'Persaanvraag', general:'Algemene vraag' } },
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
    body: 'The definitive guide to Finnish Lapland, from the revontulet to the midnight sun. Curated experiences, insider tips, and cited sources for planning your Arctic trip.',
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
    christmas: 'Christmas in Lapland: Santa Claus Village, Aurora',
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
  en: { hotelDeals:'Hand-picked hotel deals',staysCabins:'Stays & Cabins',whereToStay:'Glass igloos, cabins, lodges',familyFriendly:'Family resorts + Santa visits',localFood:'Sámi cuisine + foraging',fineDining:'Fine Dining',barsPubs:'Bars & Pubs',activities:'Tours & activities',huskySafaris:'Husky safaris, operators compared',skiResorts:'Ski resorts compared',snowmobileTours:'Snowmobile safaris & rentals',spaWellness:'Saunas, spas, aurora wellness',nightlife:'Nightlife',natureParks:'Nature & Parks',travelGuide:'Travel Guide',christmas:'Christmas in Lapland: Santa Claus Village, Aurora',giftsSouvenirs:'Gifts & Souvenirs',travelBlog:'Travel Blog',dealsOffers:'Deals & Offers',transport:'Transport',carRental:'Car Rental',workInLapland:'Work in Lapland' },
  fi: { hotelDeals:'Käsin valitut hotellitarjoukset',staysCabins:'Majoitus & mökit',whereToStay:'Lasi-iglut, mökit, erämaahotellit',familyFriendly:'Perhelomakohteet + Joulupukin tapaaminen',localFood:'Saamelaisruoka & marjastus',fineDining:'Fine dining',barsPubs:'Baarit & pubit',activities:'Retket ja aktiviteetit',huskySafaris:'Huskysafarit, järjestäjät vertailussa',skiResorts:'Hiihtokeskukset vertailussa',snowmobileTours:'Moottorikelkkasafarit & vuokraus',spaWellness:'Saunat, kylpylät, hyvinvointi revontulten alla',nightlife:'Yöelämä',natureParks:'Luonto & puistot',travelGuide:'Matkaopas',christmas:'Joulu Lapissa: Joulupukin pajakylä, revontulet',giftsSouvenirs:'Lahjat & matkamuistot',travelBlog:'Matkablogi',dealsOffers:'Tarjoukset',transport:'Liikenne',carRental:'Autovuokraus',workInLapland:'Työ Lapissa' },
  de: { hotelDeals:'Handverlesene Hotelangebote',staysCabins:'Unterkünfte & Hütten',whereToStay:'Glasiglus, Hütten, Lodges',familyFriendly:'Familienresorts + Weihnachtsmann-Besuche',localFood:'Samische Küche & Beerenpflücken',fineDining:'Fine Dining',barsPubs:'Bars & Pubs',activities:'Touren & Aktivitäten',huskySafaris:'Husky-Safaris, Anbieter im Vergleich',skiResorts:'Skigebiete im Vergleich',snowmobileTours:'Schneemobil-Safaris & Vermietung',spaWellness:'Saunen, Spas, Polarlicht-Wellness',nightlife:'Nachtleben',natureParks:'Natur & Parks',travelGuide:'Reiseführer',christmas:'Weihnachten in Lappland: Weihnachtsmanndorf, Polarlicht',giftsSouvenirs:'Geschenke & Souvenirs',travelBlog:'Reiseblog',dealsOffers:'Angebote',transport:'Transport',carRental:'Mietwagen',workInLapland:'Arbeiten in Lappland' },
  ja: { hotelDeals:'厳選ホテル特価',staysCabins:'宿泊・コテージ',whereToStay:'グラスイグルー、コテージ、ロッジ',familyFriendly:'ファミリーリゾート＋サンタクロースとの出会い',localFood:'サーミ料理＋ベリー摘み',fineDining:'ファインダイニング',barsPubs:'バー・パブ',activities:'ツアーとアクティビティ',huskySafaris:'ハスキーサファリ、事業者比較',skiResorts:'スキーリゾート比較',snowmobileTours:'スノーモービルサファリ・レンタル',spaWellness:'サウナ、スパ、オーロラ・ウェルネス',nightlife:'ナイトライフ',natureParks:'自然と公園',travelGuide:'旅行ガイド',christmas:'ラップランドのクリスマス：サンタクロース村、オーロラ',giftsSouvenirs:'ギフト・お土産',travelBlog:'旅行ブログ',dealsOffers:'お得な情報',transport:'交通',carRental:'レンタカー',workInLapland:'ラップランドで働く' },
  es: { hotelDeals:'Ofertas de hotel seleccionadas',staysCabins:'Alojamiento y cabañas',whereToStay:'Iglús de cristal, cabañas, lodges',familyFriendly:'Resorts familiares + visitas a Papá Noel',localFood:'Cocina sami + recolección',fineDining:'Alta cocina',barsPubs:'Bares y pubs',activities:'Excursiones y actividades',huskySafaris:'Safaris de huskies: comparativa de operadores',skiResorts:'Estaciones de esquí comparadas',snowmobileTours:'Safaris en moto de nieve y alquiler',spaWellness:'Saunas, spas y bienestar bajo las auroras',nightlife:'Vida nocturna',natureParks:'Naturaleza y parques',travelGuide:'Guía de viaje',christmas:'Navidad en Laponia: Pueblo de Papá Noel, auroras',giftsSouvenirs:'Regalos y recuerdos',travelBlog:'Blog de viajes',dealsOffers:'Ofertas',transport:'Transporte',carRental:'Alquiler de autos',workInLapland:'Trabajar en Laponia' },
  'pt-BR': { hotelDeals:'Ofertas de hotel selecionadas',staysCabins:'Hospedagens e cabanas',whereToStay:'Iglus de vidro, cabanas, lodges',familyFriendly:'Resorts familiares + visitas ao Papai Noel',localFood:'Culinária sámi + coleta silvestre',fineDining:'Alta gastronomia',barsPubs:'Bares e pubs',activities:'Passeios e atividades',huskySafaris:'Safáris de huskies, operadores comparados',skiResorts:'Comparativo de estações de esqui',snowmobileTours:'Safáris de moto de neve e aluguel',spaWellness:'Saunas, spas e bem-estar sob a aurora',nightlife:'Vida noturna',natureParks:'Natureza e parques',travelGuide:'Guia de viagem',christmas:'Natal na Lapônia: Vila do Papai Noel, auroras',giftsSouvenirs:'Presentes e lembranças',travelBlog:'Blog de viagem',dealsOffers:'Ofertas',transport:'Transporte',carRental:'Aluguel de carros',workInLapland:'Trabalhar na Lapônia' },
  'zh-CN': { hotelDeals:'精选酒店特惠',staysCabins:'住宿与小木屋',whereToStay:'玻璃冰屋、小木屋、荒野旅舍',familyFriendly:'家庭度假村与圣诞老人探访',localFood:'萨米料理与野外采集食材',fineDining:'高级餐饮',barsPubs:'酒吧',activities:'游览与活动',huskySafaris:'哈士奇雪橇之旅，运营商对比',skiResorts:'滑雪度假村对比',snowmobileTours:'雪地摩托之旅与租赁',spaWellness:'桑拿、水疗、极光养生',nightlife:'夜生活',natureParks:'自然与公园',travelGuide:'旅行指南',christmas:'拉普兰圣诞：圣诞老人村、极光',giftsSouvenirs:'礼品与纪念品',travelBlog:'旅行博客',dealsOffers:'优惠',transport:'交通',carRental:'租车',workInLapland:'在拉普兰工作' },
  ko: { hotelDeals:'엄선한 호텔 특가',staysCabins:'숙소 & 통나무집',whereToStay:'글래스 이글루, 통나무집, 로지',familyFriendly:'가족 리조트 + 산타클로스 만남',localFood:'사미 요리 + 채집',fineDining:'파인다이닝',barsPubs:'바 & 펍',activities:'투어와 액티비티',huskySafaris:'허스키 사파리, 업체 비교',skiResorts:'스키 리조트 비교',snowmobileTours:'스노우모빌 사파리 & 렌털',spaWellness:'사우나, 스파, 오로라 웰니스',nightlife:'나이트라이프',natureParks:'자연 & 공원',travelGuide:'여행 가이드',christmas:'라플란드 크리스마스, 산타클로스 마을, 오로라',giftsSouvenirs:'선물 & 기념품',travelBlog:'여행 블로그',dealsOffers:'특가 정보',transport:'교통',carRental:'렌터카',workInLapland:'라플란드에서 일하기' },
  fr: { hotelDeals:'Offres hôtelières sélectionnées',staysCabins:'Hébergements & chalets',whereToStay:'Igloos de verre, chalets, lodges',familyFriendly:'Resorts pour familles + visites au Père Noël',localFood:'Cuisine sami + cueillette',fineDining:'Gastronomie',barsPubs:'Bars & Pubs',activities:'Excursions et activités',huskySafaris:'Safaris en traîneau à chiens, opérateurs comparés',skiResorts:'Comparatif des stations de ski',snowmobileTours:'Safaris en motoneige & location',spaWellness:'Saunas, spas et bien-être sous les aurores',nightlife:'Vie nocturne',natureParks:'Nature & parcs',travelGuide:'Guide de voyage',christmas:'Noël en Laponie : Village du Père Noël, aurores',giftsSouvenirs:'Cadeaux & souvenirs',travelBlog:'Blog voyage',dealsOffers:'Offres',transport:'Transport',carRental:'Location de voiture',workInLapland:'Travailler en Laponie' },
  it: { hotelDeals:'Offerte hotel selezionate',staysCabins:'Alloggi e baite',whereToStay:'Igloo di vetro, baite, lodge',familyFriendly:'Resort per famiglie + visite a Babbo Natale',localFood:'Cucina sami + raccolta selvatica',fineDining:'Alta cucina',barsPubs:'Bar e pub',activities:'Escursioni e attività',huskySafaris:'Safari con gli husky, operatori a confronto',skiResorts:'Stazioni sciistiche a confronto',snowmobileTours:'Safari in motoslitta e noleggio',spaWellness:'Saune, spa e benessere sotto l’aurora',nightlife:'Vita notturna',natureParks:'Natura e parchi',travelGuide:'Guida di viaggio',christmas:'Natale in Lapponia: Villaggio di Babbo Natale, aurore',giftsSouvenirs:'Regali e souvenir',travelBlog:'Blog di viaggio',dealsOffers:'Offerte',transport:'Trasporti',carRental:'Noleggio auto',workInLapland:'Lavorare in Lapponia' },
  nl: { hotelDeals:'Zorgvuldig gekozen hotelaanbiedingen',staysCabins:'Verblijven & vakantiehuisjes',whereToStay:'Glazen iglo\'s, blokhutten, lodges',familyFriendly:'Gezinsresorts + bezoek aan de Kerstman',localFood:'Sámi-keuken + wildplukken',fineDining:'Fine dining',barsPubs:'Bars & Pubs',activities:'Tours & activiteiten',huskySafaris:"Husky-safari's, aanbieders vergeleken",skiResorts:'Skigebieden vergeleken',snowmobileTours:'Sneeuwscootersafari\'s & verhuur',spaWellness:'Sauna\'s, spa\'s, noorderlichtwellness',nightlife:'Nachtleven',natureParks:'Natuur & parken',travelGuide:'Reisgids',christmas:'Kerstmis in Lapland: Kerstmandorp, noorderlicht',giftsSouvenirs:'Cadeaus & souvenirs',travelBlog:'Reisblog',dealsOffers:'Aanbiedingen',transport:'Vervoer',carRental:'Autoverhuur',workInLapland:'Werken in Lapland' },
  sv: { hotelDeals:'Handplockade hotellerbjudanden',staysCabins:'Boende & stugor',whereToStay:'Glasigloor, stugor, vildmarkshotell',familyFriendly:'Familjeresorter + besök hos Jultomten',localFood:'Samisk mat & bärplockning',fineDining:'Fine dining',barsPubs:'Barer & pubar',activities:'Turer & aktiviteter',huskySafaris:'Hundspannssafarier, arrangörer jämförda',skiResorts:'Skidorter jämförda',snowmobileTours:'Snöskotersafarier & uthyrning',spaWellness:'Bastur, spa och norrskensavkoppling',nightlife:'Nattliv',natureParks:'Natur & parker',travelGuide:'Reseguide',christmas:'Jul i Lappland: Jultomtens by, norrsken',giftsSouvenirs:'Presenter & souvenirer',travelBlog:'Reseblogg',dealsOffers:'Erbjudanden',transport:'Transport',carRental:'Biluthyrning',workInLapland:'Jobba i Lappland' },
};

// ─── 4 ecosystem sites added to the footer grid (kept in a separate map so the
// typed BUILT_IN_SITE_LABELS above stays valid without touching all 11 lines) ──
type ExtLabelsKey = 'luxuryVillas' | 'tours' | 'weddings' | 'store' | 'flights';
const EXT_SITE_LABELS: Record<string, Record<ExtLabelsKey, string>> = {
  en: { luxuryVillas:'Private villas & luxury lodges', tours:'Guided tours & day trips', weddings:'Arctic weddings & elopements', store:'Lapland shops', flights:'Flights to Lapland' },
  fi: { luxuryVillas:'Yksityishuvilat & luksusmajat', tours:'Opastetut retket & päiväretket', weddings:'Arktiset häät & vihkimiset', store:'Lapin putiikit', flights:'Lennot Lappiin' },
  de: { luxuryVillas:'Private Villen & Luxus-Lodges', tours:'Geführte Touren & Tagesausflüge', weddings:'Arktische Hochzeiten', store:'Lappland-Boutiquen', flights:'Flüge nach Lappland' },
  ja: { luxuryVillas:'プライベートヴィラ・高級ロッジ', tours:'ガイドツアー・日帰り旅行', weddings:'北極圏ウェディング', store:'ラップランドのお店', flights:'ラップランドへの航空券' },
  es: { luxuryVillas:'Villas privadas y lodges de lujo', tours:'Tours guiados y excursiones', weddings:'Bodas árticas', store:'Tiendas de Laponia', flights:'Vuelos a Laponia' },
  'pt-BR': { luxuryVillas:'Vilas privativas e lodges de luxo', tours:'Tours guiados e excursões de um dia', weddings:'Casamentos no Ártico', store:'Lojas da Lapônia', flights:'Voos para a Lapônia' },
  'zh-CN': { luxuryVillas:'私人别墅与豪华小屋', tours:'导览游与一日游', weddings:'北极婚礼', store:'拉普兰精品店', flights:'飞往拉普兰的航班' },
  ko: { luxuryVillas:'프라이빗 빌라 & 럭셔리 로지', tours:'가이드 투어 & 당일 여행', weddings:'북극 웨딩', store:'라플란드 상점', flights:'라플란드행 항공편' },
  fr: { luxuryVillas:'Villas privées & lodges de luxe', tours:'Visites guidées & excursions', weddings:'Mariages arctiques', store:'Boutiques de Laponie', flights:'Vols vers la Laponie' },
  it: { luxuryVillas:'Ville private e lodge di lusso', tours:'Tour guidati ed escursioni', weddings:'Matrimoni artici', store:'Botteghe della Lapponia', flights:'Voli per la Lapponia' },
  nl: { luxuryVillas:"Privévilla's & luxe lodges", tours:'Begeleide tours & dagtochten', weddings:'Arctische bruiloften', store:'Lapland-winkels', flights:'Vluchten naar Lapland' },
  sv: { luxuryVillas:'Privata villor & lyxstugor', tours:'Guidade turer & dagsutflykter', weddings:'Arktiska bröllop & spontanbröllop', store:'Lapplandsbutiker', flights:'Flyg till Lappland' },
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
    groups: { stay: 'Majoitu', eatDrink: 'Syö & juo', do: 'Tee', explore: 'Tutustu', essentials: 'Käytännön asiat' },
    travelGuideKicker: 'Lapin matkaopas',
    pillars: { northernLights: 'Revontulet', huskySafaris: 'Huskysafarit', skiResorts: 'Hiihtokeskukset', whereToStay: 'Majoitus', thingsToDo: 'Tekemistä', natureParks: 'Luonto & puistot', destinations: 'Kohteet', categories: 'Kategoriat', snowmobileTours: 'Moottorikelkkasafarit', hotels: 'Hotellit', activities: 'Aktiviteetit', flights: 'Lennot', cars: 'Autot', packages: 'Matkapaketit', summer: 'Kesä', findJobs: 'Etsi töitä', seasonalWork: 'Sesonkityö', employers: 'Työnantajat', movingToFinland: 'Muutto Suomeen', workingConditions: 'Työehdot', livingInLapland: 'Elämä Lapissa' },
    about: { eyebrow: 'Tietoa LaplandVibes-verkostosta', body: 'Suomen Lapin matkaopas, revontulista keskiyön aurinkoon. Käsin valittuja kohteita, paikallista tietoa ja avoimet lähteet kaiken Arktis-matkasi suunnitteluun.', badge: 'Itsenäisesti ylläpidetty · lähteet näkyvillä' },
    spottedError: { title: 'Huomasitko virheen?', body: 'Näetkö jotain, joka pitäisi korjata? Kerro meille, korjaamme heti.', cta: 'Ilmoita virheestä →' },
    partner: { title: 'Tee yhteistyötä kanssamme', body: 'Mainosta tai tee yhteistyötä yli 25 Lappi-sivuston verkostossa.', cta: 'Ota yhteyttä →' },
    press: { title: 'Lehdistö & media', body: 'Toimitukselliset yhteistyöt ja mediapaketit.', cta: 'Lehdistökyselyt →' },
    affiliate: 'Tämä sivusto sisältää kumppanilinkkejä. Jos varaat näiden linkkien kautta, LaplandVibes voi saada provision sinulle ilman lisäkustannuksia.',
    legal: { privacy: 'Tietosuojaseloste', cookie: 'Evästekäytäntö', terms: 'Käyttöehdot', contact: 'Yhteystiedot' },
  },
  de: {
    copyright: '{{year}} #LaplandVibes, Teil des #LaplandVibes-Netzwerks',
    tagline: 'Der Reiseführer für Finnisch-Lappland, von den Polarlichtern bis zur Mitternachtssonne.',
    getApp: 'App holen',
    networkBadge: 'Netzwerk Finnisch-Lappland',
    websiteBy: 'Website von Yrityspaketit.fi',
    groups: { stay: 'Übernachten', eatDrink: 'Essen & Trinken', do: 'Erleben', explore: 'Entdecken', essentials: 'Praktisches' },
    travelGuideKicker: 'Lappland-Reiseführer',
    pillars: { northernLights: 'Nordlichter', huskySafaris: 'Husky-Safaris', skiResorts: 'Skigebiete', whereToStay: 'Unterkünfte', thingsToDo: 'Aktivitäten', natureParks: 'Natur & Parks', destinations: 'Reiseziele', categories: 'Kategorien', snowmobileTours: 'Schneemobiltouren', hotels: 'Hotels', activities: 'Aktivitäten', flights: 'Flüge', cars: 'Mietwagen', packages: 'Pakete', summer: 'Sommer', findJobs: 'Stellen finden', seasonalWork: 'Saisonarbeit', employers: 'Arbeitgeber', movingToFinland: 'Umzug nach Finnland', workingConditions: 'Arbeitsbedingungen', livingInLapland: 'Leben in Lappland' },
    about: { eyebrow: 'Über LaplandVibes', body: 'Der Reiseführer für Finnisch-Lappland, von den Polarlichtern bis zur Mitternachtssonne. Handverlesene Erlebnisse, lokales Wissen und Quellen für Ihre Arktis-Reise.', badge: 'Unabhängig betrieben · Quellen sichtbar' },
    spottedError: { title: 'Einen Fehler entdeckt?', body: 'Etwas, das korrigiert werden muss? Schreiben Sie uns, wir korrigieren es sofort.', cta: 'Fehler melden →' },
    partner: { title: 'Mit uns kooperieren', body: 'Werben oder kooperieren über 25+ Lappland-Sites.', cta: 'Kontakt aufnehmen →' },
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
    groups: { stay: '泊まる', eatDrink: '食べる・飲む', do: '体験する', explore: '見る', essentials: '知っておくこと' },
    travelGuideKicker: 'ラップランド旅行ガイド',
    pillars: { northernLights: 'オーロラ', huskySafaris: 'ハスキーサファリ', skiResorts: 'スキー場', whereToStay: '宿泊', thingsToDo: 'アクティビティ', natureParks: '自然と公園', destinations: '目的地', categories: 'カテゴリー', snowmobileTours: 'スノーモービルツアー', hotels: 'ホテル', activities: 'アクティビティ', flights: 'フライト', cars: 'レンタカー', packages: 'パッケージ', summer: '夏', findJobs: '求人を探す', seasonalWork: '季節雇用', employers: '雇用主向け', movingToFinland: 'フィンランドへの移住', workingConditions: '労働条件', livingInLapland: 'ラップランドでの暮らし' },
    about: { eyebrow: 'LaplandVibesについて', body: 'オーロラから白夜まで、フィンランド・ラップランドの決定版ガイド。厳選した体験と現地の知恵、出典を明記した情報で、北極圏の旅の計画を支えます。', badge: '独立運営 · 出典明記' },
    spottedError: { title: '間違いを見つけましたか？', body: '修正が必要な箇所がありましたら教えてください。すぐに修正します。', cta: '報告する →' },
    partner: { title: '提携のご相談', body: '25以上のラップランドサイトで広告・コラボレーション。', cta: 'お問い合わせ →' },
    press: { title: 'プレス・メディア', body: '編集パートナーシップとプレスキット。', cta: 'プレスお問い合わせ →' },
    affiliate: 'このサイトにはアフィリエイトリンクが含まれます。これらのリンクを通じて予約された場合、LaplandVibesに追加費用なしで手数料が支払われることがあります。',
    legal: { privacy: 'プライバシーポリシー', cookie: 'クッキーポリシー', terms: '利用規約', contact: 'お問い合わせ' },
  },
  es: {
    copyright: '{{year}} #LaplandVibes, parte de la red #LaplandVibes',
    tagline: 'La guía de viajes de la Laponia finlandesa, desde las auroras hasta el sol de medianoche.',
    getApp: 'Descargar la app',
    networkBadge: 'Red de la Laponia finlandesa',
    websiteBy: 'Sitio web creado por Yrityspaketit.fi',
    groups: { stay: 'Dónde dormir', eatDrink: 'Comer y beber', do: 'Hacer', explore: 'Explorar', essentials: 'Esenciales' },
    travelGuideKicker: 'Guía de viaje de Laponia',
    pillars: { northernLights: 'Auroras boreales', huskySafaris: 'Safaris con huskies', skiResorts: 'Estaciones de esquí', whereToStay: 'Alojamiento', thingsToDo: 'Qué hacer', natureParks: 'Naturaleza y parques', destinations: 'Destinos', categories: 'Categorías', snowmobileTours: 'Tours en moto de nieve', hotels: 'Hoteles', activities: 'Actividades', flights: 'Vuelos', cars: 'Coches', packages: 'Paquetes', summer: 'Verano', findJobs: 'Buscar empleo', seasonalWork: 'Trabajo estacional', employers: 'Empleadores', movingToFinland: 'Mudarse a Finlandia', workingConditions: 'Condiciones laborales', livingInLapland: 'Vivir en Laponia' },
    about: { eyebrow: 'Sobre LaplandVibes', body: 'La guía definitiva de la Laponia finlandesa, desde las auroras hasta el sol de medianoche. Experiencias seleccionadas, consejos locales y fuentes citadas para planear su aventura ártica.', badge: 'Mantenido de forma independiente · fuentes citadas' },
    spottedError: { title: '¿Ha visto un error?', body: '¿Algo que arreglar? Díganoslo y lo corregiremos enseguida.', cta: 'Reportar un error →' },
    partner: { title: 'Colabore con nosotros', body: 'Publicidad o colaboración en más de 25 sitios sobre Laponia.', cta: 'Contactar →' },
    press: { title: 'Prensa y medios', body: 'Colaboraciones editoriales y kits de prensa.', cta: 'Consultas de prensa →' },
    affiliate: 'Este sitio contiene enlaces de afiliación. Si reserva a través de estos enlaces, LaplandVibes puede recibir una comisión sin costo adicional para usted.',
    legal: { privacy: 'Política de privacidad', cookie: 'Política de cookies', terms: 'Términos de servicio', contact: 'Contacto' },
  },
  'pt-BR': {
    copyright: '{{year}} #LaplandVibes, parte da rede #LaplandVibes',
    tagline: 'O guia da Lapônia finlandesa, das auroras boreais ao sol da meia-noite.',
    getApp: 'Baixar o app',
    networkBadge: 'Rede da Lapônia finlandesa',
    websiteBy: 'Site criado por Yrityspaketit.fi',
    groups: { stay: 'Onde dormir', eatDrink: 'Comer e beber', do: 'Fazer', explore: 'Explorar', essentials: 'Essenciais' },
    travelGuideKicker: 'Guia de viagem da Lapônia',
    pillars: { northernLights: 'Auroras boreais', huskySafaris: 'Safáris de husky', skiResorts: 'Estações de esqui', whereToStay: 'Onde ficar', thingsToDo: 'O que fazer', natureParks: 'Natureza e parques', destinations: 'Destinos', categories: 'Categorias', snowmobileTours: 'Passeios de moto de neve', hotels: 'Hotéis', activities: 'Atividades', flights: 'Voos', cars: 'Carros', packages: 'Pacotes', summer: 'Verão', findJobs: 'Buscar vagas', seasonalWork: 'Trabalho sazonal', employers: 'Empregadores', movingToFinland: 'Mudar-se para a Finlândia', workingConditions: 'Condições de trabalho', livingInLapland: 'Viver na Lapônia' },
    about: { eyebrow: 'Sobre o LaplandVibes', body: 'O guia definitivo da Lapônia finlandesa, das auroras boreais ao sol da meia-noite. Experiências selecionadas, dicas locais e fontes citadas para planejar sua viagem ao Ártico.', badge: 'Mantido de forma independente · fontes à vista' },
    spottedError: { title: 'Encontrou um erro?', body: 'Viu algo que precisa de correção? Avise: corrigimos imediatamente.', cta: 'Relatar um erro →' },
    partner: { title: 'Faça parceria conosco', body: 'Anuncie ou colabore em mais de 25 sites da Lapônia.', cta: 'Entre em contato →' },
    press: { title: 'Imprensa e mídia', body: 'Parcerias editoriais e kits de imprensa.', cta: 'Consultas de imprensa →' },
    affiliate: 'Este site contém links de afiliados. Se você fizer uma reserva por meio destes links, o LaplandVibes pode receber comissão sem custo adicional para você.',
    legal: { privacy: 'Política de privacidade', cookie: 'Política de cookies', terms: 'Termos de serviço', contact: 'Contato' },
  },
  'zh-CN': {
    copyright: '{{year}} #LaplandVibes，#LaplandVibes 网络成员',
    tagline: '芬兰拉普兰旅游指南，从北极光到午夜阳光。',
    getApp: '获取应用',
    networkBadge: '芬兰拉普兰站点网络',
    websiteBy: '网站制作：Yrityspaketit.fi',
    groups: { stay: '住', eatDrink: '吃喝', do: '玩', explore: '探索', essentials: '实用信息' },
    travelGuideKicker: '拉普兰旅游指南',
    pillars: { northernLights: '北极光', huskySafaris: '哈士奇雪橇', skiResorts: '滑雪场', whereToStay: '住宿', thingsToDo: '玩乐', natureParks: '自然与公园', destinations: '目的地', categories: '分类', snowmobileTours: '雪地摩托之旅', hotels: '酒店', activities: '活动', flights: '航班', cars: '租车', packages: '套餐', summer: '夏季', findJobs: '查找工作', seasonalWork: '季节性工作', employers: '雇主', movingToFinland: '移居芬兰', workingConditions: '工作条件', livingInLapland: '拉普兰生活' },
    about: { eyebrow: '关于 LaplandVibes', body: '从北极光到午夜阳光，芬兰拉普兰的权威指南。精选体验、本地建议与注明来源的信息，助您规划北极之旅。', badge: '独立运营 · 来源公开' },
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
    groups: { stay: '숙박', eatDrink: '음식과 음료', do: '체험', explore: '둘러보기', essentials: '필수 정보' },
    travelGuideKicker: '라플란드 여행 가이드',
    pillars: { northernLights: '오로라', huskySafaris: '허스키 사파리', skiResorts: '스키장', whereToStay: '숙소', thingsToDo: '즐길 거리', natureParks: '자연과 공원', destinations: '목적지', categories: '카테고리', snowmobileTours: '스노우모빌 투어', hotels: '호텔', activities: '액티비티', flights: '항공', cars: '렌터카', packages: '패키지', summer: '여름', findJobs: '일자리 찾기', seasonalWork: '계절 노동', employers: '고용주', movingToFinland: '핀란드 이주', workingConditions: '근로 조건', livingInLapland: '라플란드 생활' },
    about: { eyebrow: 'LaplandVibes 소개', body: '오로라부터 백야까지, 핀란드 라플란드의 결정판 가이드. 엄선한 경험과 현지의 조언, 출처를 밝힌 정보로 북극 여행 계획을 돕습니다.', badge: '독립 운영 · 출처 명시' },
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
    groups: { stay: 'Où dormir', eatDrink: 'Manger & boire', do: 'À faire', explore: 'Explorer', essentials: 'L\'essentiel' },
    travelGuideKicker: 'Guide de voyage Laponie',
    pillars: { northernLights: 'Aurores boréales', huskySafaris: 'Safaris en traîneau à chiens', skiResorts: 'Stations de ski', whereToStay: 'Hébergement', thingsToDo: 'Activités', natureParks: 'Nature et parcs', destinations: 'Destinations', categories: 'Catégories', snowmobileTours: 'Excursions en motoneige', hotels: 'Hôtels', activities: 'Activités', flights: 'Vols', cars: 'Location de voitures', packages: 'Forfaits', summer: 'Été', findJobs: 'Trouver un emploi', seasonalWork: 'Travail saisonnier', employers: 'Employeurs', movingToFinland: 'S\'installer en Finlande', workingConditions: 'Conditions de travail', livingInLapland: 'Vivre en Laponie' },
    about: { eyebrow: 'À propos de LaplandVibes', body: 'Le guide de référence pour la Laponie finlandaise, des aurores boréales au soleil de minuit. Expériences sélectionnées, conseils locaux et tout pour préparer votre voyage en Arctique.', badge: 'Géré indépendamment · sources citées' },
    spottedError: { title: 'Repéré une erreur ?', body: 'Quelque chose à corriger ? Dites-le-nous : nous corrigeons immédiatement.', cta: 'Signaler une erreur →' },
    partner: { title: 'Devenir partenaire', body: 'Publicité ou collaboration sur 25+ sites Laponie.', cta: 'Nous contacter →' },
    press: { title: 'Presse & médias', body: 'Partenariats éditoriaux et kits de presse.', cta: 'Demandes presse →' },
    affiliate: 'Ce site contient des liens d\'affiliation. Si vous réservez via ces liens, LaplandVibes peut recevoir une commission sans coût supplémentaire pour vous.',
    legal: { privacy: 'Politique de confidentialité', cookie: 'Politique des cookies', terms: 'Conditions d\'utilisation', contact: 'Contact' },
  },
  it: {
    copyright: '{{year}} #LaplandVibes, parte della rete #LaplandVibes',
    tagline: 'La guida di viaggio della Lapponia finlandese, dalle aurore al sole di mezzanotte.',
    getApp: "Scarica l'app",
    networkBadge: 'Rete della Lapponia finlandese',
    websiteBy: 'Sito realizzato da Yrityspaketit.fi',
    groups: { stay: 'Dove dormire', eatDrink: 'Mangiare e bere', do: 'Da fare', explore: 'Esplorare', essentials: 'Informazioni utili' },
    travelGuideKicker: 'Guida di viaggio Lapponia',
    pillars: { northernLights: 'Aurora boreale', huskySafaris: 'Safari con husky', skiResorts: 'Stazioni sciistiche', whereToStay: 'Alloggi', thingsToDo: 'Cose da fare', natureParks: 'Natura e parchi', destinations: 'Destinazioni', categories: 'Categorie', snowmobileTours: 'Tour in motoslitta', hotels: 'Hotel', activities: 'Attività', flights: 'Voli', cars: 'Autonoleggio', packages: 'Pacchetti', summer: 'Estate', findJobs: 'Cerca lavoro', seasonalWork: 'Lavoro stagionale', employers: 'Datori di lavoro', movingToFinland: 'Trasferirsi in Finlandia', workingConditions: 'Condizioni di lavoro', livingInLapland: 'Vivere in Lapponia' },
    about: { eyebrow: 'Su LaplandVibes', body: 'La guida definitiva alla Lapponia finlandese, dalle aurore boreali al sole di mezzanotte. Esperienze selezionate, consigli locali e fonti citate per pianificare il Suo viaggio nell\'Artico.', badge: 'Gestita in modo indipendente · fonti citate' },
    spottedError: { title: 'Notato un errore?', body: 'C\'è qualcosa da correggere? Ce lo dica: correggeremo subito.', cta: 'Segnala un errore →' },
    partner: { title: 'Collabora con noi', body: 'Pubblicità o collaborazione su oltre 25 siti dedicati alla Lapponia.', cta: 'Mettersi in contatto →' },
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
    groups: { stay: 'Verblijf', eatDrink: 'Eten & drinken', do: 'Beleven', explore: 'Ontdekken', essentials: 'Praktisch' },
    travelGuideKicker: 'Lapland-reisgids',
    pillars: { northernLights: 'Noorderlicht', huskySafaris: "Huskysafari's", skiResorts: 'Skigebieden', whereToStay: 'Overnachten', thingsToDo: 'Activiteiten', natureParks: 'Natuur en parken', destinations: 'Bestemmingen', categories: 'Categorieën', snowmobileTours: 'Sneeuwscootertochten', hotels: 'Hotels', activities: 'Activiteiten', flights: 'Vluchten', cars: 'Autoverhuur', packages: 'Pakketten', summer: 'Zomer', findJobs: 'Vacatures', seasonalWork: 'Seizoenswerk', employers: 'Werkgevers', movingToFinland: 'Verhuizen naar Finland', workingConditions: 'Arbeidsvoorwaarden', livingInLapland: 'Wonen in Lapland' },
    about: { eyebrow: 'Over LaplandVibes', body: 'De definitieve gids voor Fins Lapland, van het noorderlicht tot de middernachtzon. Geselecteerde ervaringen, lokale tips en duidelijke bronnen om uw arctische reis te plannen.', badge: 'Onafhankelijk beheerd · bronnen zichtbaar' },
    spottedError: { title: 'Een fout gezien?', body: 'Iets dat aangepast moet worden? Laat het ons weten en we corrigeren het meteen.', cta: 'Fout melden →' },
    partner: { title: 'Word partner', body: 'Adverteer of werk samen op meer dan 25 Lapland-sites.', cta: 'Neem contact op →' },
    press: { title: 'Pers & media', body: 'Redactionele partnerschappen en perskits.', cta: 'Pers-aanvragen →' },
    affiliate: 'Deze site bevat affiliate-links. Als u via deze links boekt, kan LaplandVibes een commissie ontvangen zonder extra kosten voor u.',
    legal: { privacy: 'Privacybeleid', cookie: 'Cookiebeleid', terms: 'Gebruiksvoorwaarden', contact: 'Contact' },
  },
  sv: {
    copyright: '{{year}} #LaplandVibes, en del av #LaplandVibes-nätverket',
    tagline: 'Reseguiden till finska Lappland, från norrsken till midnattssol.',
    getApp: 'Hämta appen',
    networkBadge: 'Nätverket för finska Lappland',
    websiteBy: 'Webbplats av Yrityspaketit.fi',
    groups: { stay: 'Bo', eatDrink: 'Ät & drick', do: 'Gör', explore: 'Upptäck', essentials: 'Praktiskt' },
    travelGuideKicker: 'Lapplands reseguide',
    pillars: { northernLights: 'Norrsken', huskySafaris: 'Huskysafarier', skiResorts: 'Skidorter', whereToStay: 'Boende', thingsToDo: 'Att göra', natureParks: 'Natur och parker', destinations: 'Resmål', categories: 'Kategorier', snowmobileTours: 'Snöskotersafarier', hotels: 'Hotell', activities: 'Aktiviteter', flights: 'Flyg', cars: 'Bilar', packages: 'Paket', summer: 'Sommar', findJobs: 'Hitta jobb', seasonalWork: 'Säsongsarbete', employers: 'Arbetsgivare', movingToFinland: 'Flytta till Finland', workingConditions: 'Arbetsvillkor', livingInLapland: 'Bo i Lappland' },
    about: { eyebrow: 'Om LaplandVibes', body: 'Reseguiden till finska Lappland, från norrsken till midnattssol. Handplockade upplevelser, lokal kunskap och tydliga källor för att planera din arktiska resa.', badge: 'Oberoende drivet · källor redovisade' },
    spottedError: { title: 'Hittade du ett fel?', body: 'Ser du något som behöver rättas till? Berätta för oss, så korrigerar vi det direkt.', cta: 'Rapportera ett fel →' },
    partner: { title: 'Bli partner med oss', body: 'Annonsera eller samarbeta över 25+ Lappland-sajter.', cta: 'Kontakta oss →' },
    press: { title: 'Press & media', body: 'Redaktionella samarbeten och pressmaterial.', cta: 'Presskontakt →' },
    affiliate: 'Denna webbplats innehåller affiliate-länkar. Om du bokar via dessa länkar kan LaplandVibes få en provision utan extra kostnad för dig.',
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
        { name: s.nightlife, url: 'https://laplandnightlife.com' },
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

// Somenapit palvelujen omissa väreissä (Vesa 16.11.2026: "miksi ei ole värejä instagram ja muissa logoissa
// heidän sivuston mukaansa"). `bg` = napin pohja, `fg` = kuvakkeen väri. Mustat napit (TikTok, X) erottuvat
// Suomen-sinisestä pohjasta vaalean reunaviivan ansiosta. Pinterestin kuvake on koko napin kokoinen punainen
// kiekko, jossa P on valkoinen (valkoinen pohja näkyy P:n läpi) = palvelun oma merkki.
const socials: { label: string; href: string; bg: string; fg: string; icon: ReactNode }[] = [
  {
    label: 'YouTube',
    href: 'https://youtube.com/@laplandvibes',
    bg: '#FF0000',
    fg: '#FFFFFF',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 sm:w-5 sm:h-5">
        <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z" />
        <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="#FF0000" />
      </svg>
    ),
  },
  {
    label: 'Facebook',
    href: 'https://facebook.com/laplandvibes',
    bg: '#1877F2',
    fg: '#FFFFFF',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 sm:w-5 sm:h-5">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    ),
  },
  {
    label: 'Instagram',
    href: 'https://instagram.com/laplandvibesofficial',
    bg: 'radial-gradient(circle at 30% 107%, #FDF497 0%, #FDF497 5%, #FD5949 45%, #D6249F 60%, #285AEB 90%)',
    fg: '#FFFFFF',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 sm:w-5 sm:h-5">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    label: 'TikTok',
    href: 'https://tiktok.com/@laplandvibes',
    bg: '#010101',
    fg: '#FFFFFF',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 sm:w-5 sm:h-5" style={{ filter: 'drop-shadow(1px 1px 0 #FE2C55) drop-shadow(-1px -1px 0 #25F4EE)' }}>
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.19 8.19 0 0 0 4.84 1.56V6.79a4.85 4.85 0 0 1-1.07-.1z" />
      </svg>
    ),
  },
  {
    label: 'Pinterest',
    href: 'https://pinterest.com/laplandvibes',
    bg: '#FFFFFF',
    fg: '#E60023',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
        <path d="M12 0C5.373 0 0 5.373 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 0 1 .083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.632-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z" />
      </svg>
    ),
  },
  {
    label: 'X / Twitter',
    href: 'https://x.com/laplandvibes',
    bg: '#000000',
    fg: '#FFFFFF',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 sm:w-5 sm:h-5">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.26 5.632zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
];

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

  const inputStyle: React.CSSProperties = { width: '100%', padding: '10px 12px', borderRadius: 8, border: '1.5px solid rgba(0,47,108,0.25)', color: '#1f2937', background: '#fff', outline: 'none' };
  // 16 px puhelimella: iPhone suurentaa koko sivun, kun napautettavan kentän teksti on pienempi.
  const inputClass = 'text-[16px] sm:text-[14px]';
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
                <input id="cf-name" className={inputClass} type="text" value={name} onFocus={trackStart} onChange={(e) => setName(e.target.value)} style={inputStyle} autoComplete="name" required />
              </div>
              <div style={{ marginBottom: 12 }}>
                <label style={labelStyle} htmlFor="cf-email">{c.email}</label>
                <input id="cf-email" className={inputClass} type="email" value={email} onFocus={trackStart} onChange={(e) => setEmail(e.target.value)} style={inputStyle} autoComplete="email" required />
              </div>
              <div style={{ marginBottom: 12 }}>
                <label style={labelStyle} htmlFor="cf-subject">{c.subject}</label>
                <input id="cf-subject" className={inputClass} type="text" value={subject} onFocus={trackStart} onChange={(e) => setSubject(e.target.value)} style={inputStyle} required />
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle} htmlFor="cf-message">{c.message}</label>
                <textarea id="cf-message" className={inputClass} value={message} onFocus={trackStart} onChange={(e) => setMessage(e.target.value)} rows={4} style={{ ...inputStyle, resize: 'vertical', minHeight: 96 }} required />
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
  en: 'Updated {{date}}: our contact forms now use Cloudflare Turnstile to check that messages come from a person.',
  fi: 'Päivitetty {{date}}: yhteydenottolomakkeemme tarkistavat nyt Cloudflare Turnstilella, että viestin lähettää ihminen.',
  de: 'Aktualisiert am {{date}}: Unsere Kontaktformulare prüfen jetzt mit Cloudflare Turnstile, ob eine Nachricht von einem Menschen stammt.',
  ja: '{{date}}更新：お問い合わせフォームで、送信者が人であることを Cloudflare Turnstile で確認するようになりました。',
  es: 'Actualizado el {{date}}: nuestros formularios de contacto usan ahora Cloudflare Turnstile para comprobar que cada mensaje lo envía una persona.',
  'pt-BR': 'Atualizado em {{date}}: nossos formulários de contato agora verificam com o Cloudflare Turnstile se a mensagem é enviada por uma pessoa.',
  'zh-CN': '{{date}}更新：我们的联系表单现在会通过 Cloudflare Turnstile 确认留言由真人发送。',
  ko: '{{date}} 업데이트: 이제 문의 양식에서 Cloudflare Turnstile로 메시지를 사람이 보내는지 확인합니다.',
  fr: 'Mis à jour le {{date}} : nos formulaires de contact vérifient désormais, grâce à Cloudflare Turnstile, que les messages proviennent bien d’une personne.',
  it: 'Aggiornato il {{date}}: i nostri moduli di contatto ora verificano con Cloudflare Turnstile che il messaggio provenga da una persona.',
  nl: 'Bijgewerkt op {{date}}: onze contactformulieren controleren nu met Cloudflare Turnstile of een bericht door een persoon wordt verstuurd.',
  sv: 'Uppdaterad {{date}}: våra kontaktformulär kontrollerar nu med Cloudflare Turnstile att meddelandet skickas av en människa.',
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

export default function SharedFooter({ pillarLinks = defaultPillarLinks, onPillarClick, editorialNote, extraLegalLinks = [], legalPaths, dict, websiteByHref = 'https://yrityspaketit.fi' }: SharedFooterProps) {
  const d = mergeDict(dict);
  const siteGroups = buildSiteGroups(d);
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
  return (
    <footer data-fv="20260830">

      {/* Soft transition from page content above into the blue band below. It is lifted over the last 48 px of the section
          above, so it always starts from that section's own colour (24.12.2026: a white or dark stripe showed here when the
          page background differed from the last section, e.g. under the shared newsletter card, which ends in this blue). */}
      <div
        aria-hidden="true"
        style={{ position: 'relative', height: '48px', marginTop: '-48px', pointerEvents: 'none', background: `linear-gradient(to bottom, transparent, ${BLUE})` }}
      />

      {/* ═══ BAND A: BLUE, Network badge, Logo + socials, full site network ═══ */}
      <div style={{ background: BLUE }}>
        <div className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-12 py-8 sm:py-10">

          {/* Finnish Lapland Network badge */}
          <div className="flex items-center gap-3 mb-6 sm:mb-7">
            <div className="flex-1 h-px" style={{ background: 'rgba(248,250,252,0.25)' }} />
            <div
              /* text-[12px] not text-xs: text-xs also sets line-height, which
                 measurably changed this badge on DESKTOP (28px -> 26.3px tall).
                 An arbitrary size sets font-size only, so sm:text-xs still owns
                 desktop exactly as before. Same reason for every sm: pair below. */
              className="flex items-center gap-2 px-3 py-1.5 rounded-full text-[12px] sm:text-xs font-normal tracking-wide"
              style={{ background: 'rgba(248,250,252,0.08)', border: '1px solid rgba(248,250,252,0.3)', color: WHITE }}
            >
              <div
                className="relative flex-shrink-0 overflow-hidden"
                style={{ width: 20, height: 13, borderRadius: 2, background: WHITE, border: '1px solid rgba(0,47,108,0.5)' }}
              >
                <div className="absolute left-0 right-0" style={{ top: 4, height: 4, background: BLUE }} />
                <div className="absolute top-0 bottom-0" style={{ left: 5, width: 4, background: BLUE }} />
              </div>
              {d.networkBadge}
            </div>
            <div className="flex-1 h-px" style={{ background: 'rgba(248,250,252,0.25)' }} />
          </div>

          {/* Logo + somenapit SAMALLA rivillä, iskulause ja sovellusnappi niiden alla (Vesa 16.11.2026: "miksi
              footerin logo ja sosiaalisen median linkit ei ole samalla rivillä"). Ennen napit keskitettiin koko
              vasemman lohkon (logo + iskulause + nappi) korkeuteen, joten ne osuivat iskulauseen kohdalle.
              Ruudukko: tabletista ylöspäin rivi 1 = logo | napit, rivi 2 = iskulause, rivi 3 = sovellusnappi.
              Puhelimella järjestys on DOM-järjestys: logo, iskulause, sovellusnappi, napit. */}
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] md:items-center gap-x-8 mb-7 sm:mb-8">
              {/* Viimeistelty tunturilogo ja keskitys (Vesa 23.12.2026 klo 20.11: "miksi footer ei ole ihan keskellä ja vanha
                  logo"). Alle 768 px:n näytöllä logo, esittely, nappi ja somen merkit ovat keskellä, leveämmällä palsta on
                  vasemmalla ja napit logon rivillä. Logo on 300 px leveä kaikilla leveyksillä. Kuva on sama tiedosto kuin
                  uuden ilmeen alaosassa (brandi/iso/laplandvibes-iso-tummalle, reunat leikattu, 900 x 120 px). */}
              <img
                src="/lv-footer-iso.webp"
                alt="#LaplandVibes"
                width={900}
                height={120}
                className="w-[300px] h-auto max-w-full justify-self-center md:justify-self-start md:col-start-1 md:row-start-1"
                loading="lazy"
                decoding="async"
              />
              <p
                className="text-[13px] sm:text-sm font-normal mt-3 md:mt-2 tracking-wide text-center text-balance md:text-left md:col-span-2 md:row-start-2"
                style={{ color: 'rgba(248,250,252,0.75)' }}
              >
                {d.tagline}
              </p>
              {/* App CTA — the network's only owned channel into the mobile app.
                  Pink pill, phone glyph, deep-links to app.laplandvibes.com. */}
              <a
                href="https://app.laplandvibes.com"
                target="_blank"
                rel="noopener"
                data-umami-event="app_cta"
                data-umami-event-surface="footer"
                className="inline-flex items-center gap-1.5 mt-3 px-3.5 py-2 rounded-full text-[13px] font-semibold transition-colors duration-200 min-h-[44px] lg:min-h-0 justify-self-center md:justify-self-start md:col-start-1 md:row-start-3"
                // #FFFFFF, ei #F9FAFB: lumenvalkoinen jaa 4,40:1 -- juuri alle rajan.
                style={{ background: PINK_FILL, color: '#FFFFFF' }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = PINK_FILL_HOVER; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = PINK_FILL; }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12" y2="18"/></svg>
                {d.getApp}
              </a>

            {/* gap-2 puhelimella: kuusi 44 px:n nappia + 10 px välit = 314 px ei mahtunut 360 px:n
                puhelimen 312 px:iin ja X putosi yksin toiselle riville. md+ ei rivity koskaan. */}
            <div className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap md:flex-nowrap mt-6 md:mt-0 md:col-start-2 md:row-start-1 md:justify-self-end">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="w-11 h-11 lg:w-10 lg:h-10 flex items-center justify-center overflow-hidden rounded-full transition-transform duration-200 hover:scale-110 focus-visible:scale-110 motion-reduce:transition-none motion-reduce:hover:scale-100"
                  style={{ background: s.bg, border: '1px solid rgba(248,250,252,0.4)', color: s.fg }}
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Site network grid, 5 columns from tablet (md) up. 16.10.2026: below lg it was 3 columns, so the fifth
              group fell to a second row next to an empty slot and the footer was 2 409 px tall on a tablet
              (1 554 px at 1024 px). At 768 px five columns with a 20 px gap leave ~128 px each: long names wrap
              to two lines, nothing overflows (measured de, the longest). */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-x-6 gap-y-7 sm:gap-x-10 md:gap-x-5 lg:gap-x-10 sm:gap-y-8">
            {siteGroups.map((group) => (
              <div key={group.title}>
                <h3
                  className="text-[12px] sm:text-[10px] font-semibold mb-4 sm:mb-5 pb-2.5 sm:pb-3 uppercase tracking-[0.12em] sm:tracking-[0.2em] border-b"
                  style={{ color: WHITE, borderColor: 'rgba(248,250,252,0.25)' }}
                >
                  {group.title}
                </h3>
                <ul className="space-y-0 lg:space-y-3.5">
                  {group.links.map((link) => (
                    <li key={link.name}>
                      {/* 🔴 EI noreferreria (Vesa 2026-08-10). Nama ovat verkoston OMIA
                          sivustoja. noreferrer riisuu Referer-otsakkeen, jolloin 29
                          sivuston keskinainen liikenne nakyy jokaisen GA4:ssa "direct"ina
                          eika "referral"ina — emme nae oman verkostomme sisaista
                          virtausta lainkaan. noopener sailyy (turvahyoty); noreferrer ei
                          anna mitaan lisaa omille domaineille. */}
                      <a
                        href={localeHref(link.url, localePrefix)}
                        target="_blank"
                        rel="noopener"
                        /* min-w matters as much as min-h here: the link is
                           inline-flex, so its hit box is exactly as wide as the
                           label — and short locale labels ("Offres", "Erbjudanden")
                           came out 37px wide. lg: restores the plain inline box.

                           🔴🔴 lg:, EI sm: (mitattu 14.9.2026). Jokainen taman tiedoston
                           kosketuskohde oli 44 px puhelimessa ja kutistui `sm:`-kohdassa
                           — mutta sm: on 640 px, eli TABLETTI on yha sormikayttoinen.
                           768 px:lla nama rivit olivat 18 px, some-ikonit 40 px,
                           pillerit 38 px ja "Lataa sovellus" 36 px. Hiiri alkaa vasta
                           lg:sta (1024 px), joten kosketuskoon saa purkaa vasta siina.
                           Verkoston saanto: mittaa 360/390/412/768/1280, kosketus <1024. */
                        /* 16.11.2026: items-start + py-3, ei items-center. Keskitettynä yksirivinen linkki alkoi 13 px ja
                           kaksirivinen 4 px laatikkonsa yläreunasta: palstojen ensimmäiset rivit olivat tabletilla ja
                           puhelimella 9 px eri tasolla ja rivivälit vaihtelivat (mitattu 820 ja 375 px). Nyt teksti alkaa
                           aina 12 px laatikon yläreunasta ja tekstien väli on sama; kosketuskorkeus yhä vähintään 44 px. */
                        className="text-[13px] sm:text-sm font-normal leading-snug transition-colors duration-200 inline-flex items-start py-3 min-h-[44px] min-w-[44px] lg:inline lg:py-0 lg:min-h-0 lg:min-w-0"
                        style={{ color: 'rgba(248,250,252,0.85)' }}
                        onMouseEnter={e => ((e.currentTarget as HTMLElement).style.color = '#EC4899')}
                        onMouseLeave={e => ((e.currentTarget as HTMLElement).style.color = 'rgba(248,250,252,0.85)')}
                      >
                        {link.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ═══ BAND B: WHITE, Pillar pills, About, contact CTAs, copyright + legal ═══ */}
      <div style={{ background: WHITE }}>
        <div className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-12 py-10">

          {/* Travel Guide pillar pills */}
          <div className="mb-8">
            <p
              className="text-[12px] sm:text-[10px] font-normal uppercase tracking-[0.15em] sm:tracking-[0.25em] mb-4 sm:mb-5"
              style={{ color: BLUE }}
            >
              {d.travelGuideKicker}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:flex lg:flex-wrap gap-2 sm:gap-2.5">
              {pillarLinks.map((link) => {
                const isExternal = /^https?:\/\//.test(link.href);
                // Lokalisoitu label dictista; hubin propilla tulevat linkit (ei keytä)
                // kantavat oman valmiiksi lokalisoidun nimensä.
                const label = link.key ? (d.pillars[link.key] ?? link.name) : link.name;
                // Alle lg:n pillerit ovat 2/3-sarakkeinen ruudukko, joten pitkä nimi rivittyy
                // pillerin sisään. nowrap valutti sen naapuripillerin päälle: mitattu 23.9.2026
                // 163 kertaa 28 sivustolla (12 kieltä, 320–1023 px). Korea katkeaa vain
                // välilyönnistä (keep-all), ei kesken sanan. lg: palauttaa yhden rivin.
                const pillClassName = "text-[13px] sm:text-sm font-semibold px-3 sm:px-4 py-2.5 sm:py-2 rounded-full transition-all duration-200 hover:scale-105 whitespace-normal text-center [text-wrap:balance] [&:lang(ko)]:break-keep lg:whitespace-nowrap inline-flex items-center justify-center min-h-[44px] min-w-[44px] lg:min-h-0 lg:min-w-0 shadow-sm";
                // 13px white text = normal text, so the 4.5:1 bar applies and
                // brand pink #EC4899 (3.53:1) fails — same measurement as the
                // 2026-08-02 batch, which missed this one row. Rest on
                // PINK_FILL, hover darkens one more step.
                const pillStyle = { background: PINK_FILL, border: `1.5px solid ${PINK_FILL}`, color: '#FFFFFF' };
                const onEnter = (e: React.MouseEvent<HTMLElement>) => {
                  (e.currentTarget as HTMLElement).style.background = PINK_FILL_HOVER;
                  (e.currentTarget as HTMLElement).style.borderColor = PINK_FILL_HOVER;
                };
                const onLeave = (e: React.MouseEvent<HTMLElement>) => {
                  (e.currentTarget as HTMLElement).style.background = PINK_FILL;
                  (e.currentTarget as HTMLElement).style.borderColor = PINK_FILL;
                };
                if (isExternal) {
                  return (
                    <a
                      key={link.href}
                      href={localeHref(link.href, localePrefix)}
                      target="_blank"
                      rel="noopener"
                      onClick={() => onPillarClick?.(link.name)}
                      className={pillClassName}
                      style={pillStyle}
                      onMouseEnter={onEnter}
                      onMouseLeave={onLeave}
                    >
                      {label}
                    </a>
                  );
                }
                return (
                  <Link
                    key={link.href}
                    to={localeHref(link.href, localePrefix)}
                    onClick={() => onPillarClick?.(link.name)}
                    className={pillClassName}
                    style={pillStyle}
                    onMouseEnter={onEnter}
                    onMouseLeave={onLeave}
                  >
                    {label}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* About the network */}
          <div className="mb-8 max-w-[65ch]">
            <p
              className="text-[12px] sm:text-[10px] font-normal uppercase tracking-[0.15em] sm:tracking-[0.25em] mb-5 pb-3 border-b"
              style={{ color: BLUE, borderColor: 'rgba(0,47,108,0.2)' }}
            >
              {d.about.eyebrow}
            </p>
            <p className="text-sm font-normal leading-relaxed mb-5" style={{ color: '#374151' }}>
              {d.about.body}
            </p>
            <div
              className="inline-flex items-center gap-2 text-xs font-normal px-3 py-1.5 rounded-full"
              style={{ background: 'rgba(16,185,129,0.10)', border: '1px solid rgba(16,185,129,0.25)', color: '#047857' }}
            >
              <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: '#10b981' }} />
              <Erotinrivi as="span" className="min-w-0" osat={erotinOsat(d.about.badge)} />
            </div>
          </div>

          {/* 🔴 Kortit KOKO KONTIN levyisenä 3-sarakerivinä lg+:ssa (2026-08-30,
              korvaa 13.8. pinoamispäätöksen). 13.8. kielsi `sm:grid-cols-3`:n
              koska kortit asuivat silloin 5-sarakkeisen ruudukon
              `lg:col-span-3`-palstassa (618 px @ 1440 px) ja leipäteksti kutistui
              151 px:iin. Pinoaminen korjasi luettavuuden mutta kasvatti
              alatunnisteen 1874 px:iin 1080p:llä ja jätti about-palstan viereen
              ~400 px tyhjää (Vesa 30.8.: "venyttää aivan turhaan"). Nyt rivi vie
              koko max-w-6xl-kontin (928 px @ lg, 1056 px @ ≥1280): kortin
              leipäteksti ~250–300 px ≈ 45–55 merkkiä rivillä — luettava. Mitattu
              30.8.: footer 1874 → ~1460 px. Älä siirrä tätä riviä takaisin
              kapeampaan palstaan äläkä pinoa lg+:ssa. `@container` on painikkeen
              leveyttä varten: Tailwind v3:lla (laplandvisit) `@md` ei käänny →
              nappi jää `w-full` — turvallinen fallback; `lg:grid-cols-3` kääntyy
              myös v3:lla. */}
          {/* 16.10.2026: three across from md (768 px), not lg. Stacked full-width on a tablet each card was
              ~200 px tall with three lines of text in a 720 px box (Vesa flagged the tablet footer 16.10.2026).
              At 768 px a card is ~229 px wide, ~28 characters a line: readable. */}
          <div className="@container grid grid-cols-1 md:grid-cols-3 gap-4 mb-9">

              {/* Spotted an Error */}
              <div
                className="rounded-xl flex flex-col transition-all duration-200 overflow-hidden"
                style={{ background: WHITE, border: `2px solid ${BLUE}` }}
                onMouseEnter={e => ((e.currentTarget as HTMLElement).style.borderColor = '#EC4899')}
                onMouseLeave={e => ((e.currentTarget as HTMLElement).style.borderColor = BLUE)}
              >
                <div className="h-1 w-full" style={{ background: 'linear-gradient(90deg, #EC4899, #f472b6)' }} />
                <div className="p-5 flex flex-col flex-1">
                  <AlertCircle className="w-5 h-5 mb-3 shrink-0" style={{ color: '#EC4899' }} />
                  <p className="font-heading text-lg mb-2 tracking-wide" style={{ color: BLUE }}>{d.spottedError.title}</p>
                  <p className="text-sm font-normal leading-relaxed mb-5 flex-1" style={{ color: '#374151' }}>
                    {d.spottedError.body}
                  </p>
                  <button
                    type="button"
                    onClick={() => setContactKind('error')}
                    className="inline-flex items-center justify-center w-full @md:w-auto @md:self-start px-3 @md:px-6 py-2.5 rounded-full text-xs font-semibold transition-all duration-200 min-h-[44px] shadow-sm cursor-pointer whitespace-nowrap"
                    style={{ background: PINK_FILL, border: `2px solid ${PINK_FILL}`, color: '#FFFFFF' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = PINK_FILL_HOVER; (e.currentTarget as HTMLElement).style.borderColor = PINK_FILL_HOVER; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = PINK_FILL; (e.currentTarget as HTMLElement).style.borderColor = PINK_FILL; }}
                  >
                    {d.spottedError.cta.replace(/\s*[→›»➔]\s*$/, '')}
                  </button>
                </div>
              </div>

              {/* Partner With Us */}
              <div
                className="rounded-xl flex flex-col transition-all duration-200 overflow-hidden"
                style={{ background: WHITE, border: `2px solid ${BLUE}` }}
                onMouseEnter={e => ((e.currentTarget as HTMLElement).style.borderColor = '#EC4899')}
                onMouseLeave={e => ((e.currentTarget as HTMLElement).style.borderColor = BLUE)}
              >
                <div className="h-1 w-full" style={{ background: 'linear-gradient(90deg, #EC4899, #f472b6)' }} />
                <div className="p-5 flex flex-col flex-1">
                  <Briefcase className="w-5 h-5 mb-3 shrink-0" style={{ color: '#EC4899' }} />
                  <p className="font-heading text-lg mb-2 tracking-wide" style={{ color: BLUE }}>{d.partner.title}</p>
                  <p className="text-sm font-normal leading-relaxed mb-5 flex-1" style={{ color: '#374151' }}>
                    {d.partner.body}
                  </p>
                  <button
                    type="button"
                    onClick={() => setContactKind('partner')}
                    className="inline-flex items-center justify-center w-full @md:w-auto @md:self-start px-3 @md:px-6 py-2.5 rounded-full text-xs font-semibold transition-all duration-200 min-h-[44px] shadow-sm cursor-pointer whitespace-nowrap"
                    style={{ background: PINK_FILL, border: `2px solid ${PINK_FILL}`, color: '#FFFFFF' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = PINK_FILL_HOVER; (e.currentTarget as HTMLElement).style.borderColor = PINK_FILL_HOVER; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = PINK_FILL; (e.currentTarget as HTMLElement).style.borderColor = PINK_FILL; }}
                  >
                    {d.partner.cta.replace(/\s*[→›»➔]\s*$/, '')}
                  </button>
                </div>
              </div>

              {/* Press & Media */}
              <div
                className="rounded-xl flex flex-col transition-all duration-200 overflow-hidden"
                style={{ background: WHITE, border: `2px solid ${BLUE}` }}
                onMouseEnter={e => ((e.currentTarget as HTMLElement).style.borderColor = '#EC4899')}
                onMouseLeave={e => ((e.currentTarget as HTMLElement).style.borderColor = BLUE)}
              >
                <div className="h-1 w-full" style={{ background: 'linear-gradient(90deg, #EC4899, #f472b6)' }} />
                <div className="p-5 flex flex-col flex-1">
                  <Newspaper className="w-5 h-5 mb-3 shrink-0" style={{ color: '#EC4899' }} />
                  <p className="font-heading text-lg mb-2 tracking-wide" style={{ color: BLUE }}>{d.press.title}</p>
                  <p className="text-sm font-normal leading-relaxed mb-5 flex-1" style={{ color: '#374151' }}>
                    {d.press.body}
                  </p>
                  {/* 🔴 Lehdistökortti vie lehdistösivulle, ei yhteydenottolomakkeeseen
                      (2026-08-11). Toimittaja haluaa ensin tietää keitä olemme; lomake on
                      väärä ensimmäinen askel ja mediapaketti oli sen takana näkymättömissä.
                      URL on ABSOLUUTTINEN, koska /press on vain hubissa ja tämä alatunniste
                      on byte-identtinen verkoston jokaisella sivustolla.
                      🔴 Kauttaviiva (24.9.) ja kielietuliite (25.9.): hubin `/xx/press/`
                      on olemassa kaikilla 11 kielellä — mitattu 11/11 ennen lokalisointia. */}
                  <a
                    href={localeHref('https://laplandvibes.com/press/', localePrefix)}
                    className="inline-flex items-center justify-center w-full @md:w-auto @md:self-start px-3 @md:px-6 py-2.5 rounded-full text-xs font-semibold transition-all duration-200 min-h-[44px] shadow-sm cursor-pointer whitespace-nowrap no-underline"
                    style={{ background: PINK_FILL, border: `2px solid ${PINK_FILL}`, color: '#FFFFFF' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = PINK_FILL_HOVER; (e.currentTarget as HTMLElement).style.borderColor = PINK_FILL_HOVER; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = PINK_FILL; (e.currentTarget as HTMLElement).style.borderColor = PINK_FILL; }}
                  >
                    {d.press.cta.replace(/\s*[→›»➔]\s*$/, '')}
                  </a>
                </div>
              </div>

          </div>

          {/* Bottom strip, affiliate disclosure + copyright + legal links */}
          <div
            className="pt-6 sm:pt-8 border-t flex flex-col gap-3"
            style={{ borderColor: 'rgba(0,47,108,0.18)' }}
          >
            {/* 🔴 Vesa 5.9.2026 (gifts, mobiili): "footerin tekstit alhaalla on
                ihan miten sattuu." editorialNote oli yksi keskitetty kappale,
                jossa neljä eri asiaa oli ketjutettu " · "-erottimilla — 390 px
                leveydellä kahdeksan riviä keskitettyä pientä tekstiä. Nyt
                jokainen " · "-osa on oma rivinsä ja koko alaosa on tasattu
                vasemmalle kuten muu footer. Sivuston oma teksti ei muutu. */}
            {editorialNote && (
              <ul className="max-w-3xl space-y-1 text-[12px] sm:text-[11px] leading-relaxed text-left font-medium" style={{ color: BLUE }}>
                {editorialNote.split(/\s+·\s+/).map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            )}
            {/* 🔴 Kumppanuusmerkintä on lakisääteinen, ja tämä on koko verkoston
                ainoa paikka jossa se näkyy joka sivulla — footer on kopioitu
                sellaisenaan jokaiselle sivustolle, joten yksi väri ratkaisee
                kaikki. Alpha 0,65 antoi 4,47:1 (mitattu 17.8.), ja 11–12 px
                teksti vaatii 4,5:1 — se jäi rikki hiuksenhienosti joka
                sivustolla yhtä aikaa. 0,75 = 5,98:1 ja pysyy yhä selvästi
                vaimeampana kuin yläpuolinen editorialNote. */}
            <p className="max-w-3xl text-[12px] sm:text-[11px] leading-relaxed text-left" style={{ color: 'rgba(0,47,108,0.75)' }}>
              <span aria-hidden="true">ⓘ </span>
              {d.affiliate}
            </p>
            {/* Ilmoitus omalla rivillään, linkit Erotinrivinä: kirjoitettu " · " jäi rivin alkuun tai loppuun
                (gate:valipiste, 12 löydöstä / 30 näkymää laplandvisit.comissa). Piste piirtyy vain linkkien ollessa samalla rivillä. */}
            {policyNotice && (
              <div className="max-w-3xl text-[12px] sm:text-[11px] leading-relaxed text-left font-medium" style={{ color: BLUE }}>
                <p>{policyNotice}</p>
                <Erotinrivi
                  osat={[
                    <Link to={localeHref(`${localePrefix}${legalPaths?.privacy ?? '/privacy'}/`, localePrefix)} className="underline underline-offset-2" style={{ color: BLUE }}>{d.legal.privacy}</Link>,
                    <Link to={localeHref(`${localePrefix}${legalPaths?.cookie ?? '/cookie-policy'}/`, localePrefix)} className="underline underline-offset-2" style={{ color: BLUE }}>{d.legal.cookie}</Link>,
                  ]}
                />
              </div>
            )}

            {/* Bottom strip: ALL legal links on one full-width centred row so
                nothing orphans onto its own line, with © + credit centred below.
                The earlier two-column (©-left / links-right) layout still
                dropped the 6th link to a lonely second line on wide screens
                (Vesa 2026-07-03); full width + centre fits all six cleanly and
                wraps evenly if it ever needs to. */}
            <div className="flex flex-col items-start gap-3 text-xs font-normal sm:items-center">
              <div className="grid w-full grid-cols-2 gap-x-4 gap-y-0 sm:flex sm:w-auto sm:flex-wrap sm:justify-center sm:items-center sm:gap-x-5 sm:gap-y-1">
                {[
                  { to: `${localePrefix}${legalPaths?.privacy ?? '/privacy'}/`, label: d.legal.privacy },
                  { to: `${localePrefix}${legalPaths?.cookie ?? '/cookie-policy'}/`, label: d.legal.cookie },
                  { to: `${localePrefix}${legalPaths?.terms ?? '/terms'}/`, label: d.legal.terms },
                  // 🔴 extraLegalLinks tulee sivustolta raakana polkuna (luxuryvillas /contact,
                  // work /jobs/post). Sekin kuuluu lukijan kieleen; localeHref on idempotentti,
                  // joten yllä jo etuliitetyt kolme riviä palautuvat tavulleen ennallaan.
                  ...extraLegalLinks,
                ].map(({ to, label }) => (
                  <Link
                    key={to}
                    to={localeHref(to, localePrefix)}
                    /* min-w as well as min-h: these are inline-flex, so a short
                       locale label ("Tietoa") gave a 42px-wide hit box even
                       though the height was already 44. Same trap as the
                       ecosystem links above. */
                    className="transition-colors duration-200 inline-flex items-center min-h-[44px] min-w-[44px] lg:min-w-0 justify-start sm:justify-center px-1"
                    style={{ color: BLUE }}
                    onMouseEnter={e => ((e.currentTarget as HTMLElement).style.color = '#EC4899')}
                    onMouseLeave={e => ((e.currentTarget as HTMLElement).style.color = BLUE)}
                  >
                    {label}
                  </Link>
                ))}
                {/* Yhteydenottonappi jätetään pois, jos sivusto tarjoaa jo saman
                    nimisen linkin `extraLegalLinks`issä. Luxuryvillas lisää oman
                    /contact-sivunsa ("Yhteystiedot") ja rivillä luki sen jälkeen
                    sama sana kahdesti (auditti 4.8.) — eri kohteet, sama nimi.
                    Sivu on lomakemodaalin superjoukko, joten se voittaa. */}
                {!extraLegalLinks.some(
                  (l) => l.label.trim().toLowerCase() === d.legal.contact.trim().toLowerCase(),
                ) && (
                  <button
                    type="button"
                    onClick={() => setContactKind('general')}
                    className="transition-colors duration-200 inline-flex items-center min-h-[44px] min-w-[44px] lg:min-w-0 justify-start sm:justify-center px-1 bg-transparent border-0 cursor-pointer text-xs font-normal"
                    style={{ color: BLUE }}
                    onMouseEnter={e => ((e.currentTarget as HTMLElement).style.color = '#EC4899')}
                    onMouseLeave={e => ((e.currentTarget as HTMLElement).style.color = BLUE)}
                  >
                    {d.legal.contact}
                  </button>
                )}
              </div>
              <div className="flex flex-col sm:flex-row items-center gap-0.5 sm:gap-3">
                <p style={{ color: BLUE }}>
                  {/* Some dicts ship the symbol in the string (spoke copy.ts, footerDict.ts),
                      others don't (hub i18n JSON, hoteldeals, visit). Strip it, then emit one. */}
                  &copy; {d.copyright.replace('{{year}}', String(new Date().getFullYear())).replace(/^\s*©\s*/, '')}
                </p>
                <span aria-hidden="true" className="hidden sm:inline" style={{ color: 'rgba(0,47,108,0.35)' }}>·</span>
                {/* Sama peruste kuin ekosysteemiruudukossa: yrityspaketit.fi on Vesan
                    oma toinen yritys, ja noreferrer estaa sita nakemasta etta liikenne
                    tulee LV-verkostosta. `sponsored` sailyy — se on maksettu/vastavuoroinen
                    krediitti, ei toimituksellinen linkki. */}
                <a
                  href={websiteByHref}
                  target="_blank"
                  rel="noopener sponsored"
                  className="transition-colors duration-200 inline-flex items-center min-h-[44px] min-w-[44px] lg:min-w-0 justify-center"
                  style={{ color: BLUE }}
                  onMouseEnter={e => ((e.currentTarget as HTMLElement).style.color = '#EC4899')}
                  onMouseLeave={e => ((e.currentTarget as HTMLElement).style.color = BLUE)}
                >
                  {d.websiteBy}
                </a>
              </div>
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
