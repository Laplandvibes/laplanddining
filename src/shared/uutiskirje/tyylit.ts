/**
 * Uutiskirjekortin tyylit. Sama ulkoasu kuin laplandvibes.comin etusivulla, eikä se tarvitse sivuston omia tyylejä:
 * jokainen sääntö alkaa tuplaluokalla `.lvuk.lvuk`, joten se voittaa sivuston otsikko-, kenttä- ja linkkityylit
 * Tailwindin versiosta riippumatta. Merkkijonoon ei kirjoiteta kommentteja, koska se näkyy sivun lähdekoodissa.
 */
export const KORTIN_FONTTI = "@font-face{font-family:'Schibsted Grotesk';font-weight:400 900;font-display:swap;src:url(/kirje/schibsted-grotesk-latin.woff2) format('woff2')}";

const FONTTI = "var(--font-body,'Schibsted Grotesk'),system-ui,sans-serif";

export const KORTIN_TYYLIT = `
.lvuk.lvuk { --lvuk-max: var(--ev-max, 1472px); --lvuk-reuna: 16px; --lvuk-vali: 64px; --lvuk-varjo: 0 2px 4px rgb(15 23 42 / .05), 0 18px 32px -20px rgb(0 47 108 / .5); position: relative; box-sizing: border-box; width: auto; max-width: none; margin: 0; padding: calc(var(--lvuk-vali) / 2) 0 calc(var(--lvuk-vali) * .8); border: 0; background: linear-gradient(180deg, var(--lvuk-alku, #DCE9F7) 0, #B7CDE6 22%, #5C81B4 48%, #14437F 74%, #002F6C 92%); color: #0F172A; font-family: ${FONTTI}; font-size: 16px; font-weight: 450; font-style: normal; line-height: 1.5; letter-spacing: normal; text-align: left; text-transform: none; text-shadow: none; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }
.lvuk.lvuk.lvuk-ylavari { background: linear-gradient(180deg, var(--lvuk-yla) 0, #002F6C 92%); }
@media (min-width: 640px) { .lvuk.lvuk { --lvuk-reuna: 32px; --lvuk-vali: 84px; } }
@media (min-width: 1024px) { .lvuk.lvuk { --lvuk-vali: 108px; --lvuk-varjo: 0 2px 4px rgb(15 23 42 / .05), 0 26px 50px -30px rgb(0 47 108 / .6); } }
@media (min-width: 2080px) { .lvuk.lvuk { --lvuk-vali: 124px; } }
.lvuk.lvuk *, .lvuk.lvuk *::before, .lvuk.lvuk *::after { box-sizing: border-box; letter-spacing: normal; text-transform: none; text-shadow: none; }
.lvuk.lvuk .lvuk-kortti { display: grid; width: min(100% - 2 * var(--lvuk-reuna), var(--lvuk-max)); margin: 0 auto; padding: 0; overflow: hidden; border: 1px solid #B4C7DD; border-radius: 24px; background: #fff; box-shadow: var(--lvuk-varjo); }
.lvuk.lvuk .lvuk-vasen { display: flex; flex-direction: column; align-items: center; gap: 18px; min-width: 0; margin: 0; padding: 30px 22px 26px; text-align: center; }
.lvuk.lvuk .lvuk-otsikko { width: auto; max-width: none; margin: 0; padding: 0; border: 0; background: none; color: #0F172A; font-family: ${FONTTI}; font-size: clamp(30px, 22.5px + 1.95vw, 60px); font-weight: 740; font-style: normal; line-height: 1.06; letter-spacing: -.032em; text-align: inherit; text-wrap: balance; hyphens: manual; overflow-wrap: anywhere; }
.lvuk.lvuk .lvuk-otsikko::after { content: ""; display: block; width: 56px; height: 4px; margin: 14px auto 0; border-radius: 4px; background: #DB2777; }
.lvuk.lvuk .lvuk-logo { display: flex; align-items: center; justify-content: center; width: auto; height: 26px; margin: 0 0 8px; padding: 0; }
.lvuk.lvuk .lvuk-logo img { display: block; width: 134.8px; height: 16.8px; max-width: 100%; margin: 4.6px 0 0; padding: 0; border: 0; border-radius: 0; box-shadow: none; }
.lvuk.lvuk .lvuk-johdanto { max-width: 50ch; margin: 0 auto; padding: 0; color: inherit; font-size: 16.5px; font-weight: 450; line-height: 1.6; text-align: center; text-wrap: balance; }
.lvuk.lvuk .lvuk-perustaja { display: flex; align-items: center; justify-content: center; gap: clamp(12px, 3.5vw, 18px); max-width: 100%; margin: 0; padding: 0; }
.lvuk.lvuk .lvuk-perustaja img { flex: none; display: block; width: 68px; height: 68px; max-width: none; margin: 0; padding: 0; border: 0; border-radius: 9999px; object-fit: cover; box-shadow: none; }
.lvuk.lvuk .lvuk-perustaja div { min-width: 0; text-align: left; }
.lvuk.lvuk .lvuk-perustaja p { max-width: none; margin: 0; padding: 0; color: #0F172A; font-size: 17px; font-weight: 700; line-height: 1.3; text-align: left; }
.lvuk.lvuk .lvuk-perustaja p + p { margin: 2px 0 0; color: rgba(15, 23, 42, .75); font-size: 14px; font-weight: 450; line-height: 1.35; }
.lvuk.lvuk .lvuk-oikea { display: flex; flex-direction: column; justify-content: center; gap: 16px; min-width: 0; max-width: none; margin: 0; padding: 26px 22px 30px; border: 0; border-top: 1px solid #D5E2F0; border-radius: 0; background: #EFF5FC; box-shadow: none; }
.lvuk.lvuk .lvuk-kentta { width: auto; margin: 0; padding: 0; }
.lvuk.lvuk .lvuk-kentta label { display: block; margin: 0 0 7px; padding: 0; color: #0F172A; font-size: 14px; font-weight: 700; line-height: 1.5; }
.lvuk.lvuk .lvuk-kieli { max-width: none; margin: -3px 0 8px; padding: 0; color: #334155; font-size: 14px; font-weight: 450; line-height: 1.5; }
.lvuk.lvuk .lvuk-kentta input { display: block; width: 100%; height: 54px; min-width: 0; margin: 0; padding: 0 16px; border: 1.5px solid #8CA3BD; border-radius: 14px; background: #fff; box-shadow: none; color: #0F172A; -webkit-text-fill-color: currentColor; font: 500 17px ${FONTTI}; appearance: none; }
.lvuk.lvuk .lvuk-kentta input::placeholder { color: #5D6B80; -webkit-text-fill-color: #5D6B80; opacity: 1; }
.lvuk.lvuk .lvuk-suostumus { display: grid; grid-template-columns: 22px 1fr; gap: 12px; margin: 0; padding: 0; color: #0F172A; font-size: 15px; font-weight: 450; line-height: 1.55; cursor: default; }
.lvuk.lvuk .lvuk-suostumus input { appearance: auto; width: 22px; height: 22px; margin: 0; padding: 0; background: none; accent-color: #002F6C; }
.lvuk.lvuk .lvuk-suostumus span { min-width: 0; color: inherit; font-size: inherit; }
.lvuk.lvuk .lvuk-suostumus a { color: #002F6C; font-size: inherit; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }
.lvuk.lvuk .lvuk-nappi { display: inline-flex; align-items: center; justify-content: center; gap: 10px; width: 100%; min-height: 50px; margin: 0; padding: 12px 26px; border: 1.5px solid transparent; border-radius: 999px; background: #DB2777; box-shadow: 0 14px 26px -16px rgb(190 24 93 / .85); color: #fff; font: 700 15.5px/1.2 ${FONTTI}; text-align: center; text-decoration: none; white-space: nowrap; cursor: pointer; transition: transform .18s ease, background-color .18s ease, box-shadow .18s ease; }
.lvuk.lvuk .lvuk-nappi:hover { background: #BE185D; color: #fff; transform: translateY(-1px); }
.lvuk.lvuk .lvuk-nappi svg { width: 16px; height: 16px; flex: none; animation: lvuk-pyorii 1s linear infinite; }
.lvuk.lvuk .lvuk-lupaus { max-width: none; margin: 0; padding: 0; color: #334155; font-size: 14px; font-weight: 450; line-height: 1.5; }
.lvuk.lvuk .lvuk-virhe { display: flex; align-items: center; gap: 8px; max-width: none; margin: 0; padding: 0; color: #B91C1C; font-size: 14px; font-weight: 700; line-height: 1.5; }
.lvuk.lvuk .lvuk-virhe svg { width: 18px; height: 18px; flex: none; }
.lvuk.lvuk .lvuk-valmis { align-items: center; text-align: center; }
.lvuk.lvuk .lvuk-valmis > svg { width: 44px; height: 44px; color: #047857; }
.lvuk.lvuk .lvuk-valmis p { max-width: none; margin: 0; padding: 0; color: #0F172A; font-size: 16.5px; font-weight: 450; line-height: 1.55; }
.lvuk.lvuk .lvuk-valmis strong { color: #0F172A; font-size: 20px; font-weight: 700; }
.lvuk.lvuk .lvuk-valmis .lvuk-nappi { width: auto; }
.lvuk.lvuk .lvuk-oppaat { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr)); gap: 12px; width: 100%; margin: 4px 0 0; padding: 0; }
.lvuk.lvuk .lvuk-oppaat .lvuk-nappi { width: 100%; padding: 12px 18px; white-space: normal; }
.lvuk.lvuk .lvuk-oppaat .lvuk-nappi svg { width: 18px; height: 18px; animation: none; }
.lvuk.lvuk .lvuk-ansa { position: absolute; left: -9999px; width: 1px; height: 1px; opacity: 0; }
.lvuk.lvuk :is(a, button, input):focus-visible { outline: 3px solid #DB2777; outline-offset: 3px; }
@media (max-width: 379.98px) { .lvuk.lvuk .lvuk-otsikko { font-size: 28px; } }
@media (min-width: 1024px) {
  .lvuk.lvuk .lvuk-kortti { grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); }
  .lvuk.lvuk .lvuk-vasen { align-items: flex-start; padding: 48px 56px; text-align: left; }
  .lvuk.lvuk .lvuk-otsikko::after { margin: 16px 0 0; }
  .lvuk.lvuk .lvuk-logo { justify-content: flex-start; }
  .lvuk.lvuk .lvuk-johdanto { margin: 0; font-size: 18px; text-align: left; text-wrap: pretty; }
  .lvuk.lvuk .lvuk-oikea { padding: 48px 56px; border-top: 0; border-left: 1px solid #D5E2F0; }
}
.lvuk.lvuk.lvuk-cjk .lvuk-otsikko { font-size: clamp(27px, 20px + 1.5vw, 48px); font-weight: 700; line-height: 1.22; letter-spacing: 0; word-break: keep-all; overflow-wrap: anywhere; }
.lvuk.lvuk.lvuk-cjk :is(p, strong) { word-break: keep-all; overflow-wrap: anywhere; }
.lvuk.lvuk.lvuk-ko { word-break: keep-all; overflow-wrap: break-word; }
.lvuk.lvuk:lang(ja) { word-break: auto-phrase; line-break: strict; }
@keyframes lvuk-pyorii { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .lvuk.lvuk * { transition: none; } }
`;
